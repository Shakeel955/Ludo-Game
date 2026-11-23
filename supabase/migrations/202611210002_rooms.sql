create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check(code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null references auth.users(id),
  player_count integer not null check(player_count between 2 and 4),
  mode text not null check(mode in ('individual','sathi')),
  status text not null default 'waiting' check(status in ('waiting','playing','finished','closed')),
  teams_confirmed boolean not null default false,
  version integer not null default 0,
  created_at timestamptz not null default now(),
  check(mode <> 'sathi' or player_count = 4)
);
create table public.room_members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  join_order bigint generated always as identity,
  color text not null check(color in ('red','green','yellow','blue')),
  connected boolean not null default true,
  last_seen timestamptz not null default now(),
  disconnected_at timestamptz,
  left_at timestamptz,
  primary key(room_id,user_id)
);
create unique index room_occupied_color on public.room_members(room_id,color) where left_at is null;
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null unique references public.rooms(id),
  state jsonb not null,
  version integer not null default 0,
  action_deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.match_actions (
  match_id uuid not null references public.matches(id) on delete cascade,
  action_id uuid not null,
  user_id uuid references auth.users(id),
  request_hash text not null,
  state jsonb not null,
  created_at timestamptz not null default now(),
  primary key(match_id, action_id)
);
create function public.is_room_member(p_room uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.room_members where room_id=p_room and user_id=auth.uid() and left_at is null)
$$;
grant execute on function public.is_room_member(uuid) to authenticated;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.matches enable row level security;
alter table public.match_actions enable row level security;
create policy own_rooms on public.rooms for select to authenticated using(public.is_room_member(id));
create policy own_room_members on public.room_members for select to authenticated using(public.is_room_member(room_id));
create policy own_matches on public.matches for select to authenticated using(public.is_room_member(room_id));
revoke all on public.rooms,public.room_members,public.matches,public.match_actions from anon,authenticated;
grant select on public.rooms,public.room_members,public.matches to authenticated;
grant all on public.rooms,public.room_members,public.matches,public.match_actions to service_role;
grant usage,select on sequence public.room_members_join_order_seq to service_role;
-- No direct client INSERT/UPDATE/DELETE and no client view of idempotency history.
create policy room_profile_read on public.profiles for select to authenticated using (
  exists(select 1 from public.room_members subject
    where subject.user_id=profiles.user_id and subject.left_at is null
    and public.is_room_member(subject.room_id))
);

create function public.create_private_room(p_user uuid,p_code text,p_count integer,p_mode text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare room_id uuid;
begin
  -- Serialize a user's room membership changes and prevent multiple active rooms.
  perform 1 from public.profiles where user_id=p_user for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if exists(select 1 from public.room_members m join public.rooms r on r.id=m.room_id
    where m.user_id=p_user and m.left_at is null and r.status in ('waiting','playing')) then
    raise exception 'ALREADY_IN_ROOM';
  end if;
  insert into public.rooms(code,host_id,player_count,mode)
    values(p_code,p_user,p_count,p_mode) returning id into room_id;
  insert into public.room_members(room_id,user_id,color) values(room_id,p_user,'red');
  return room_id;
end;
$$;
create function public.join_private_room(p_user uuid,p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare room public.rooms; assigned text; colors text[];
begin
  perform 1 from public.profiles where user_id=p_user for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  select * into room from public.rooms where code=p_code for update;
  if not found or room.status in ('finished','closed') then raise exception 'ROOM_UNAVAILABLE'; end if;
  if exists(select 1 from public.room_members where room_id=room.id and user_id=p_user and left_at is null) then
    if exists(select 1 from public.room_members where room_id=room.id and user_id=p_user
      and disconnected_at<=now()-interval '90 seconds') then raise exception 'RECONNECT_EXPIRED'; end if;
    return room.id; -- reconnect to the existing seat; never add a duplicate
  end if;
  if room.status <> 'waiting' then raise exception 'MATCH_ALREADY_STARTED'; end if;
  if exists(select 1 from public.room_members m join public.rooms r on r.id=m.room_id
    where m.user_id=p_user and m.left_at is null and r.status in ('waiting','playing')) then
    raise exception 'ALREADY_IN_ROOM';
  end if;
  if (select count(*) from public.room_members where room_id=room.id and left_at is null) >= room.player_count then
    raise exception 'ROOM_FULL';
  end if;
  colors := case room.player_count when 2 then array['red','yellow']
    when 3 then array['red','green','yellow'] else array['red','green','yellow','blue'] end;
  select c into assigned from unnest(colors) with ordinality as t(c,n)
    where not exists(select 1 from public.room_members m where m.room_id=room.id and m.left_at is null and m.color=c)
    order by n limit 1;
  insert into public.room_members(room_id,user_id,color) values(room.id,p_user,assigned)
    on conflict(room_id,user_id) do update set color=excluded.color,connected=true,
      disconnected_at=null,left_at=null,last_seen=now(),join_order=default;
  update public.rooms set version=version+1 where id=room.id;
  return room.id;
end;
$$;

create function public.commit_match_action(p_match uuid,p_action uuid,p_user uuid,
  p_hash text,p_expected integer,p_state jsonb,p_timeout boolean default false) returns jsonb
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
revoke execute on function public.create_private_room(uuid,text,integer,text) from public,anon,authenticated;
revoke execute on function public.join_private_room(uuid,text) from public,anon,authenticated;
revoke execute on function public.commit_match_action(uuid,uuid,uuid,text,integer,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.create_private_room(uuid,text,integer,text) to service_role;
grant execute on function public.join_private_room(uuid,text) to service_role;
grant execute on function public.commit_match_action(uuid,uuid,uuid,text,integer,jsonb,boolean) to service_role;

create function public.start_private_match(p_room uuid,p_user uuid,p_expected integer,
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

create function public.room_presence(p_room uuid,p_user uuid,p_operation text) returns void
language plpgsql security definer set search_path = '' as $$
declare room public.rooms; member public.room_members; new_host uuid;
begin
  select * into room from public.rooms where id=p_room for update;
  if not found or room.status='closed' then raise exception 'ROOM_UNAVAILABLE'; end if;
  -- Silence beyond two heartbeat opportunities marks a transport disconnect.
  update public.room_members set connected=false,disconnected_at=last_seen+interval '30 seconds'
    where room_id=p_room and left_at is null and connected and last_seen<now()-interval '30 seconds';
  if room.status='waiting' then
    update public.room_members set left_at=now() where room_id=p_room and left_at is null
      and disconnected_at<=now()-interval '90 seconds';
  end if;
  if p_user is not null then
    select * into member from public.room_members where room_id=p_room and user_id=p_user and left_at is null;
    if not found then raise exception 'NOT_A_MEMBER'; end if;
    if p_operation='heartbeat' then
      if member.disconnected_at<=now()-interval '90 seconds' then raise exception 'RECONNECT_EXPIRED'; end if;
      update public.room_members set connected=true,last_seen=now(),disconnected_at=null
        where room_id=p_room and user_id=p_user;
    elsif p_operation='disconnect' then
      update public.room_members set connected=false,disconnected_at=coalesce(disconnected_at,now())
        where room_id=p_room and user_id=p_user;
    elsif p_operation='leave' then
      if room.status='playing' and not exists(select 1 from public.matches
        where room_id=p_room and (state->'forfeitRanks') ? member.color) then raise exception 'FORFEIT_REQUIRED'; end if;
      update public.room_members set connected=false,left_at=now(),disconnected_at=null
        where room_id=p_room and user_id=p_user;
      update public.rooms set version=version+1 where id=p_room;
    else raise exception 'INVALID_OPERATION'; end if;
  end if;
  if room.status='waiting' and not exists(select 1 from public.room_members
    where room_id=p_room and left_at is null) then
    update public.rooms set status='closed',version=version+1 where id=p_room;
  elsif not exists(select 1 from public.room_members where room_id=p_room and user_id=room.host_id
    and left_at is null and (connected or disconnected_at>now()-interval '90 seconds')) then
    select user_id into new_host from public.room_members where room_id=p_room and left_at is null
      and (connected or disconnected_at>now()-interval '90 seconds') order by join_order limit 1;
    if new_host is not null then update public.rooms set host_id=new_host,version=version+1 where id=p_room; end if;
  end if;
end;
$$;
revoke execute on function public.room_presence(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.room_presence(uuid,uuid,text) to service_role;

do $$
declare table_name text;
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    foreach table_name in array array['rooms','room_members','matches','profiles'] loop
      if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime'
        and schemaname='public' and tablename=table_name) then
        execute format('alter publication supabase_realtime add table public.%I',table_name);
      end if;
    end loop;
  end if;
end;
$$;
