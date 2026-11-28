-- Matchmaking bridge: turn a formed matchmaking match into a playable
-- online room + match (FR-010/017/018), and let the scheduler commit
-- server-bot (AI seat) actions.
-- SOURCE ONLY — NOT APPLIED. Do not apply or deploy without owner signoff
-- on the live backend (G-TECH/G-BACKEND) and the production Supabase
-- project. Requires 202611210002_rooms.sql and
-- 202611240001_matchmaking.sql. No keys in source; the edge functions
-- use the service role from the Edge runtime only.
--
-- How the bridge works: the `matchmaking` edge function forms a match
-- exactly as before (matchmaking_matches + tickets marked matched), then
-- calls start_matchmaking_match with an engine-built start state. The
-- RPC creates the rooms row (status 'playing'), room_members rows for
-- the HUMAN seats only (AI seats have no auth user, so they can never
-- be room members — they exist only as seats in the match state, where
-- seatType='ai' marks them for the timers AI driver), and the matches
-- row. It is idempotent: a matchmaking match that already has a room
-- returns the same room/match ids, so retries never duplicate a room.
alter table public.matchmaking_matches
  add column room_id uuid references public.rooms(id),
  add column play_match_id uuid references public.matches(id);
create unique index matchmaking_matches_room on public.matchmaking_matches(room_id)
  where room_id is not null;

create function public.start_matchmaking_match(p_matchmaking_match uuid,p_code text,
  p_state jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare mm public.matchmaking_matches; new_room uuid; new_match uuid;
  seat jsonb; host uuid; state_colors text[]; seat_colors text[];
begin
  select * into mm from public.matchmaking_matches where id=p_matchmaking_match for update;
  if not found then raise exception 'ROOM_UNAVAILABLE'; end if;
  -- Idempotent: the bridge already ran for this matchmaking match.
  if mm.room_id is not null then
    return jsonb_build_object('room_id',mm.room_id,'match_id',mm.play_match_id);
  end if;
  if jsonb_array_length(p_state->'players')<>mm.seat_count
    or p_state->>'mode'<>mm.mode or (p_state->>'version')::integer<>0
    or p_state->>'requiresHandoff'<>'false' then raise exception 'INVALID_START'; end if;
  -- The start state's seats must be exactly the matched seats, and an
  -- AI seat in the match must be an AI seat in the state (the timers
  -- driver keys off state seatType, so a mismatch would strand or
  -- double-drive a seat).
  select array_agg(x->>'color' order by x->>'color') into seat_colors
    from jsonb_array_elements(mm.seats) x;
  select array_agg(x->>'color' order by x->>'color') into state_colors
    from jsonb_array_elements(p_state->'players') x;
  if seat_colors is distinct from state_colors then raise exception 'INVALID_START'; end if;
  for seat in select * from jsonb_array_elements(mm.seats) loop
    if not exists(select 1 from jsonb_array_elements(p_state->'players') p
      where p->>'color'=seat->>'color'
        and (p->>'seatType'='ai')=(seat->>'is_ai')::boolean) then
      raise exception 'INVALID_START';
    end if;
    if not (seat->>'is_ai')::boolean then
      -- Same one-active-room guard as create_private_room.
      if exists(select 1 from public.room_members m join public.rooms r on r.id=m.room_id
        where m.user_id=(seat->>'user_id')::uuid and m.left_at is null
          and r.status in ('waiting','playing')) then raise exception 'ALREADY_IN_ROOM'; end if;
      if host is null then host:=(seat->>'user_id')::uuid; end if;
    end if;
  end loop;
  if host is null then raise exception 'INVALID_START'; end if;
  insert into public.rooms(code,host_id,player_count,mode,status,teams_confirmed)
    values(p_code,host,mm.seat_count,mm.mode,'playing',mm.mode='sathi')
    returning id into new_room;
  for seat in select * from jsonb_array_elements(mm.seats) loop
    if not (seat->>'is_ai')::boolean then
      insert into public.room_members(room_id,user_id,color)
        values(new_room,(seat->>'user_id')::uuid,seat->>'color');
    end if;
  end loop;
  insert into public.matches(room_id,state,action_deadline)
    values(new_room,p_state,now()+interval '30 seconds') returning id into new_match;
  update public.matchmaking_matches set room_id=new_room,play_match_id=new_match
    where id=mm.id;
  return jsonb_build_object('room_id',new_room,'match_id',new_match);
end;
$$;
revoke execute on function public.start_matchmaking_match(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.start_matchmaking_match(uuid,text,jsonb) to service_role;

-- commit_match_action gains p_bot: the timers AI driver commits server-bot
-- moves with p_user null. Like p_timeout it skips the room-membership
-- check, but unlike p_timeout it does not require an expired deadline —
-- a bot must move promptly, not only after 30 seconds. Version and
-- idempotency checks are unchanged, so a bot commit can never overwrite
-- a human action that landed first. The old 7-argument signature is
-- dropped so PostgREST named-argument calls stay unambiguous; existing
-- callers pass named arguments and keep working (p_bot defaults false).
drop function public.commit_match_action(uuid,uuid,uuid,text,integer,jsonb,boolean);
create function public.commit_match_action(p_match uuid,p_action uuid,p_user uuid,
  p_hash text,p_expected integer,p_state jsonb,p_timeout boolean default false,
  p_bot boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare game public.matches; previous public.match_actions;
begin
  select * into game from public.matches where id=p_match for update;
  if not found then raise exception 'MATCH_NOT_FOUND'; end if;
  select * into previous from public.match_actions where match_id=p_match and action_id=p_action;
  if found then
    if previous.user_id is distinct from p_user or previous.request_hash <> p_hash then
      raise exception 'ACTION_ID_REUSED';
    end if;
    return previous.state;
  end if;
  if game.version <> p_expected then raise exception 'STALE_VERSION'; end if;
  if p_timeout then
    if game.action_deadline is null or game.action_deadline > now() then raise exception 'NOT_EXPIRED'; end if;
  elsif p_bot then
    -- Server bot (AI seat): no membership, no deadline gate. The caller
    -- is the service-role scheduler; the state transition itself was
    -- produced by the same compiled rules engine as human actions.
    null;
  elsif not exists(select 1 from public.room_members where room_id=game.room_id
    and user_id=p_user and left_at is null and (disconnected_at is null or disconnected_at>now()-interval '90 seconds')) then raise exception 'NOT_A_MEMBER';
  elsif game.action_deadline <= now() then raise exception 'ACTION_EXPIRED';
  end if;
  if (p_state->>'version')::integer <> p_expected+1 then raise exception 'INVALID_TRANSITION'; end if;
  update public.matches set state=p_state,version=p_expected+1,updated_at=now(),
    action_deadline=case when p_state->>'phase'='finished' then null else now()+interval '30 seconds' end
    where id=p_match;
  if p_state->>'phase'='finished' then update public.rooms set status='finished' where id=game.room_id; end if;
  insert into public.match_actions(match_id,action_id,user_id,request_hash,state)
    values(p_match,p_action,p_user,p_hash,p_state);
  return p_state;
end;
$$;
revoke execute on function public.commit_match_action(uuid,uuid,uuid,text,integer,jsonb,boolean,boolean) from public,anon,authenticated;
grant execute on function public.commit_match_action(uuid,uuid,uuid,text,integer,jsonb,boolean,boolean) to service_role;
