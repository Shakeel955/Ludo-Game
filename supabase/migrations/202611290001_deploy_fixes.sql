-- Deploy-safety fixes: match_chat RLS grant, guarded realtime add,
-- frozen ruleset_version on matches (FR-046), Sathi friend-consent
-- check in the matchmaking bridge.
-- SOURCE ONLY — NOT APPLIED. Do not apply or deploy without owner
-- signoff on the live backend (G-TECH/G-BACKEND) and the production
-- Supabase project. Requires 202611210002_rooms.sql,
-- 202611210004_communication.sql, 202611240001_matchmaking.sql and
-- 202611280001_matchmaking_bridge.sql. No keys in source.
--
-- This is a NEW migration rather than an edit of
-- 202611210004_communication.sql: 004 may already be applied in some
-- environments, and re-running an edited 004 would fail on its
-- unguarded realtime block. Everything below is safe to apply after
-- 004 whether or not 004's realtime block already ran.

-- 1. match_chat: 004 created the permitted_chat SELECT policy for
--    authenticated but revoked all table privileges and granted SELECT
--    only to service_role, so the policy could never be used (dead
--    RLS). Chat fetch normally goes through the communication edge
--    function, but the policy should work for direct reads too.
grant select on public.match_chat to authenticated;

-- 2. Realtime: same guarded add as 202611210002_rooms.sql — skip
--    tables already in the publication instead of erroring, and do
--    nothing when the publication does not exist (plain Postgres).
do $$
declare table_name text;
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    foreach table_name in array array['match_chat','player_blocks'] loop
      if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime'
        and schemaname='public' and tablename=table_name) then
        execute format('alter publication supabase_realtime add table public.%I',table_name);
      end if;
    end loop;
  end if;
end;
$$;

-- 3. FR-046 / NFR-22: every match record stores its frozen ruleset
--    version. The engine start state already carries the same string
--    in state->>'ruleset' (MatchState.ruleset); the column makes it
--    queryable without parsing state, and the trigger below stamps it
--    at insert and rejects any later change, so a deployment cannot
--    silently change a running match's rules.
alter table public.matches add column ruleset_version text;
update public.matches set ruleset_version = state->>'ruleset'
  where ruleset_version is null and state ? 'ruleset';
update public.matches set ruleset_version = 'owner-2026-11-21-offline-v4'
  where ruleset_version is null;
alter table public.matches
  alter column ruleset_version set default 'owner-2026-11-21-offline-v4',
  alter column ruleset_version set not null;

create function public.stamp_match_ruleset() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    -- Stamp from the start state; the state is engine-built and its
    -- ruleset key is the frozen version for the whole match.
    if new.state ? 'ruleset' then
      new.ruleset_version := new.state->>'ruleset';
    end if;
    return new;
  end if;
  -- UPDATE: the frozen ruleset can never change (FR-046). The Dart
  -- codec rejects foreign rulesets client-side; this rejects them at
  -- the database boundary too.
  if new.ruleset_version is distinct from old.ruleset_version
     or (new.state ? 'ruleset'
         and new.state->>'ruleset' is distinct from old.ruleset_version) then
    raise exception 'RULESET_MISMATCH';
  end if;
  return new;
end;
$$;
create trigger matches_ruleset_freeze
  before insert or update on public.matches
  for each row execute function public.stamp_match_ruleset();

-- 4. Sathi friend consent (mutual-enqueue): the bridge must never
--    create a room_members row for a player who did not consent by
--    enqueueing. Under the mutual-enqueue rule the matchmaking edge
--    function only forms a Sathi party when BOTH players hold active
--    searching tickets naming each other, and every human seat is a
--    ticket owner whose ticket carries this match id. This check is
--    the database-level backstop: a seat without a matched ticket
--    aborts the bridge with FRIEND_CONSENT_REQUIRED and the match
--    stays pending (the edge function retries on status polls).
--    Replaces the 202611280001 version; logic is otherwise unchanged,
--    plus ruleset_version is stamped explicitly at match start.
create or replace function public.start_matchmaking_match(p_matchmaking_match uuid,p_code text,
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
      -- Friend consent: every human seat must own a ticket matched to
      -- this match. An invited friend who never enqueued (no ticket)
      -- can never be seated by the bridge.
      if not exists(select 1 from public.matchmaking_tickets t
        where t.match_id=mm.id and t.user_id=(seat->>'user_id')::uuid) then
        raise exception 'FRIEND_CONSENT_REQUIRED';
      end if;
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
  insert into public.matches(room_id,state,action_deadline,ruleset_version)
    values(new_room,p_state,now()+interval '30 seconds',p_state->>'ruleset') returning id into new_match;
  update public.matchmaking_matches set room_id=new_room,play_match_id=new_match
    where id=mm.id;
  return jsonb_build_object('room_id',new_room,'match_id',new_match);
end;
$$;
revoke execute on function public.start_matchmaking_match(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.start_matchmaking_match(uuid,text,jsonb) to service_role;
