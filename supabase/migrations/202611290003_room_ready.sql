-- FR-015/016/057 + SRS set_ready/start_match: human Ready state in
-- private rooms. Until now a private room auto-started the moment it
-- filled; the SRS flow is: joined humans Ready > host Start. This
-- migration adds the per-member Ready flag, a version-checked
-- set_room_ready RPC, and a readiness guard inside start_private_match
-- (recreated verbatim from 202611210002 with the NOT_READY check added
-- after the ROOM_NOT_FULL check). Deploy together with the matching
-- `room` edge function. Matchmaking-bridge rooms are unaffected: the
-- bridge inserts its match directly (queue acceptance is the ready
-- signal there) and never calls start_private_match.

alter table public.room_members
  add column if not exists is_ready boolean not null default false;

create function public.set_room_ready(p_room uuid,p_user uuid,p_ready boolean,p_expected integer)
returns integer language plpgsql security definer set search_path = '' as $$
declare room public.rooms;
begin
  select * into room from public.rooms where id=p_room for update;
  if not found or room.status='closed' then raise exception 'ROOM_UNAVAILABLE'; end if;
  if room.status<>'waiting' then raise exception 'MATCH_ALREADY_STARTED'; end if;
  if room.version<>p_expected then raise exception 'STALE_ROOM'; end if;
  if not exists(select 1 from public.room_members where room_id=p_room and user_id=p_user and left_at is null) then
    raise exception 'NOT_A_MEMBER';
  end if;
  update public.room_members set is_ready=p_ready
    where room_id=p_room and user_id=p_user and left_at is null;
  update public.rooms set version=version+1 where id=p_room returning version into room.version;
  return room.version;
end;
$$;
revoke execute on function public.set_room_ready(uuid,uuid,boolean,integer) from public,anon,authenticated;
grant execute on function public.set_room_ready(uuid,uuid,boolean,integer) to service_role;

create or replace function public.start_private_match(p_room uuid,p_user uuid,p_expected integer,
  p_state jsonb,p_seats jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare room public.rooms; game_id uuid; seat jsonb;
begin
  select * into room from public.rooms where id=p_room for update;
  if not found then raise exception 'ROOM_UNAVAILABLE'; end if;
  if room.status='playing' then select id into game_id from public.matches where room_id=p_room; return game_id; end if;
  if room.status<>'waiting' or room.version<>p_expected then raise exception 'STALE_ROOM'; end if;
  if not exists(select 1 from public.room_members where room_id=p_room and user_id=p_user and left_at is null) then
    raise exception 'NOT_A_MEMBER';
  end if;
  if room.mode='sathi' and room.host_id<>p_user then raise exception 'HOST_REQUIRED'; end if;
  if (select count(*) from public.room_members where room_id=p_room and left_at is null)<>room.player_count then
    raise exception 'ROOM_NOT_FULL';
  end if;
  -- FR-016: the host cannot start until every human is Ready.
  if exists(select 1 from public.room_members where room_id=p_room and left_at is null and not is_ready) then
    raise exception 'NOT_READY';
  end if;
  if jsonb_array_length(p_seats)<>room.player_count or jsonb_array_length(p_state->'players')<>room.player_count
    or p_state->>'mode'<>room.mode or (p_state->>'version')::integer<>0 or p_state->>'requiresHandoff'<>'false' then
    raise exception 'INVALID_START';
  end if;
  if (select count(distinct x->>'user_id') from jsonb_array_elements(p_seats) x)<>room.player_count
    or (select count(distinct x->>'color') from jsonb_array_elements(p_seats) x)<>room.player_count then
    raise exception 'INVALID_SEATS';
  end if;
  for seat in select * from jsonb_array_elements(p_seats) loop
    if not exists(select 1 from public.room_members where room_id=p_room and user_id=(seat->>'user_id')::uuid and left_at is null) then
      raise exception 'INVALID_SEATS';
    end if;
    if room.mode='individual' and not exists(select 1 from public.room_members where room_id=p_room
      and user_id=(seat->>'user_id')::uuid and color=seat->>'color') then raise exception 'COLORS_FIXED'; end if;
  end loop;
  -- Defer the occupied-color index while reassigning the four Sathi seats.
  update public.room_members set left_at=now() where room_id=p_room and left_at is null;
  for seat in select * from jsonb_array_elements(p_seats) loop
    update public.room_members set color=seat->>'color',left_at=null
      where room_id=p_room and user_id=(seat->>'user_id')::uuid;
  end loop;
  insert into public.matches(room_id,state,action_deadline)
    values(p_room,p_state,now()+interval '30 seconds') returning id into game_id;
  update public.rooms set status='playing',teams_confirmed=(mode='sathi'),version=version+1 where id=p_room;
  return game_id;
end;
$$;
revoke execute on function public.start_private_match(uuid,uuid,integer,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.start_private_match(uuid,uuid,integer,jsonb,jsonb) to service_role;
