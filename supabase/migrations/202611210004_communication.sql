alter table public.room_members add column mic_on boolean not null default false;
create table public.player_blocks (
  blocker_id uuid not null references auth.users(id),
  blocked_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key(blocker_id,blocked_id),check(blocker_id<>blocked_id)
);
create table public.match_chat (
  id uuid primary key,
  match_id uuid not null references public.matches(id),
  sender_id uuid not null references auth.users(id),
  body text not null check(char_length(body) between 1 and 280),
  created_at timestamptz not null default now()
);
create table public.chat_rate (
  user_id uuid primary key references auth.users(id),last_sent timestamptz not null
);
alter table public.reports add column chat_message_id uuid references public.match_chat(id);
alter table public.player_blocks enable row level security;
alter table public.match_chat enable row level security;
alter table public.chat_rate enable row level security;
revoke all on public.player_blocks,public.match_chat,public.chat_rate from anon,authenticated,service_role;
grant select on public.player_blocks,public.match_chat to service_role;
grant select on public.player_blocks to authenticated;
create policy participant_blocks on public.player_blocks for select to authenticated using(
  blocker_id=auth.uid() or blocked_id=auth.uid()
);
create policy permitted_chat on public.match_chat for select to authenticated using(
  exists(select 1 from public.matches m where m.id=match_id and public.is_room_member(m.room_id))
  and not exists(select 1 from public.player_blocks b
    where (b.blocker_id=auth.uid() and b.blocked_id=sender_id) or
      (b.blocked_id=auth.uid() and b.blocker_id=sender_id))
);
-- No direct player table access is needed; communication goes through the endpoint.

create function public.send_match_chat(p_user uuid,p_match uuid,p_body text,p_action uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare game public.matches; previous public.match_chat; last_send timestamptz; message public.match_chat;
begin
  select * into game from public.matches where id=p_match;
  if not found or game.state->>'phase'='finished' or not exists(select 1 from public.room_members
    where room_id=game.room_id and user_id=p_user and left_at is null) then raise exception 'NOT_A_MEMBER'; end if;
  select * into previous from public.match_chat where id=p_action;
  if found then
    if previous.sender_id<>p_user or previous.match_id<>p_match or previous.body<>btrim(p_body) then raise exception 'ACTION_ID_REUSED'; end if;
    return to_jsonb(previous);
  end if;
  if char_length(btrim(p_body)) not between 1 and 280 or p_body ~* '([a-z][a-z0-9+.-]*://|www\.|[a-z0-9-]+\.[a-z]{2,}([/ :?#]|$))' then
    raise exception 'INVALID_MESSAGE';
  end if;
  insert into public.chat_rate(user_id,last_sent) values(p_user,'-infinity') on conflict do nothing;
  select last_sent into last_send from public.chat_rate where user_id=p_user for update;
  if last_send>now()-interval '2 seconds' then raise exception 'CHAT_RATE_LIMIT'; end if;
  insert into public.match_chat(id,match_id,sender_id,body) values(p_action,p_match,p_user,btrim(p_body)) returning * into message;
  update public.chat_rate set last_sent=now() where user_id=p_user;
  return to_jsonb(message);
end;
$$;
create function public.block_match_player(p_user uuid,p_target uuid,p_match uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare room uuid;
begin
  select room_id into room from public.matches where id=p_match;
  if not found or not exists(select 1 from public.room_members where room_id=room and user_id=p_user and left_at is null)
    or not exists(select 1 from public.room_members where room_id=room and user_id=p_target) then raise exception 'NOT_A_MEMBER'; end if;
  insert into public.player_blocks(blocker_id,blocked_id) values(p_user,p_target) on conflict do nothing;
end;
$$;
create function public.report_match_message(p_user uuid,p_message uuid,p_category text,p_action uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare message public.match_chat; game public.matches; previous public.reports;
begin
  select * into message from public.match_chat where id=p_message;
  if not found or message.sender_id=p_user then raise exception 'INVALID_REPORT'; end if;
  select * into game from public.matches where id=message.match_id;
  if not exists(select 1 from public.room_members where room_id=game.room_id and user_id=p_user and left_at is null) then
    raise exception 'NOT_A_MEMBER';
  end if;
  select * into previous from public.reports where id=p_action;
  if found then
    if previous.reporter_id<>p_user or previous.chat_message_id<>p_message or previous.category<>p_category then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.id;
  end if;
  insert into public.reports(id,match_id,reporter_id,target_id,category,evidence_excerpt,chat_message_id)
    values(p_action,message.match_id,p_user,message.sender_id,p_category,message.body,p_message);
  return p_action;
end;
$$;
revoke execute on function public.send_match_chat(uuid,uuid,text,uuid) from public,anon,authenticated;
revoke execute on function public.block_match_player(uuid,uuid,uuid) from public,anon,authenticated;
revoke execute on function public.report_match_message(uuid,uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.send_match_chat(uuid,uuid,text,uuid) to service_role;
grant execute on function public.block_match_player(uuid,uuid,uuid) to service_role;
grant execute on function public.report_match_message(uuid,uuid,text,uuid) to service_role;
do $$ begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    alter publication supabase_realtime add table public.match_chat;
    alter publication supabase_realtime add table public.player_blocks;
  end if;
end; $$;
