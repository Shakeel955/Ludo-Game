-- Admin enforcement + workflow completion (ADM-FR-003/006/007/011/012/
-- 014/015/021/022/023/028).
-- SOURCE ONLY — NOT APPLIED. Do not apply or deploy without owner
-- signoff on the live backend (G-TECH/G-BACKEND) and the production
-- Supabase project. Requires 202611210003_admin.sql,
-- 202611210004_communication.sql and 202611240002_admin_sanctions.sql.
-- No keys in source.
--
-- What this adds:
-- 1. admin_audit.outcome ('allowed'/'denied') so denied admin calls
--    are attributable (ADM-FR-022, AT-ADM-10/20).
-- 2. Sanction ENFORCEMENT (ADM-FR-014/028): an active, unexpired
--    chat_restriction or suspension blocks send_match_chat; an active
--    suspension blocks private-room create/join. Expiry is evaluated
--    at check time (expires_at > now()), so an expired sanction never
--    blocks. The edge functions check the same rule first for a fast
--    403 SANCTIONED; these RPC checks are the database backstop.
-- 3. Report assignment (ADM-FR-011/012): reports are inserted with
--    assigned_staff NULL; admin_assign_report lets the Owner assign or
--    unassign a case so moderators actually see a queue.
-- 4. Staff deactivation/reactivation (ADM-FR-003): admin_set_staff_active
--    (Owner-only, version-checked, final-Owner protected).
-- 5. Sanction expected-version (ADM-FR-023): admin_sanction_player now
--    requires p_expected = the target's current sanction count and
--    raises STALE_SANCTION on a mismatch (no double action on retry).
-- 6. Internal case notes (ADM-FR-012): report_notes + admin_add_report_note
--    (staff-only, moderator-scoped, audited without the note body).
-- 7. admin_log_denied: best-effort denied-attempt audit writer used by
--    the admin edge function.
-- 8. admin_list_profiles gains an ID search + account-status filter and
--    returns the computed sanction_state (ADM-FR-006).

-- 1. Audit outcome -------------------------------------------------
alter table public.admin_audit
  add column outcome text not null default 'allowed'
  check (outcome in ('allowed','denied'));

-- 2. Sanction enforcement ------------------------------------------
create function public.has_active_sanction(p_user uuid,p_actions text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.player_sanctions
    where user_id=p_user and active and action=any(p_actions)
      and (expires_at is null or expires_at>now()))
$$;
revoke execute on function public.has_active_sanction(uuid,text[]) from public,anon,authenticated;
grant execute on function public.has_active_sanction(uuid,text[]) to service_role;

-- send_match_chat: identical to 202611210004 plus the sanction check.
create or replace function public.send_match_chat(p_user uuid,p_match uuid,p_body text,p_action uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare game public.matches; previous public.match_chat; last_send timestamptz; message public.match_chat;
begin
  select * into game from public.matches where id=p_match;
  if not found or game.state->>'phase'='finished' or not exists(select 1 from public.room_members
    where room_id=game.room_id and user_id=p_user and left_at is null) then raise exception 'NOT_A_MEMBER'; end if;
  -- ADM-FR-014: chat restriction and suspension both block sending.
  if public.has_active_sanction(p_user,array['chat_restriction','suspension']) then
    raise exception 'SANCTIONED';
  end if;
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

-- create_private_room / join_private_room: identical to 202611210002
-- plus the suspension check (ADM-FR-014/028).
create or replace function public.create_private_room(p_user uuid,p_code text,p_count integer,p_mode text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare room_id uuid;
begin
  perform 1 from public.profiles where user_id=p_user for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if public.has_active_sanction(p_user,array['suspension']) then raise exception 'SANCTIONED'; end if;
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

create or replace function public.join_private_room(p_user uuid,p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare room public.rooms; assigned text; colors text[];
begin
  perform 1 from public.profiles where user_id=p_user for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if public.has_active_sanction(p_user,array['suspension']) then raise exception 'SANCTIONED'; end if;
  select * into room from public.rooms where code=p_code for update;
  if not found or room.status in ('finished','closed') then raise exception 'ROOM_UNAVAILABLE'; end if;
  if exists(select 1 from public.room_members where room_id=room.id and user_id=p_user and left_at is null) then
    if exists(select 1 from public.room_members where room_id=room.id and user_id=p_user
      and disconnected_at<=now()-interval '90 seconds') then raise exception 'RECONNECT_EXPIRED'; end if;
    return room.id;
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

-- 3. Sanction expected-version (ADM-FR-023) -------------------------
-- The target's sanction "version" is the count of sanctions recorded
-- for them; the console reads it from the sanctions list and sends it
-- back as p_expected. A stale value raises STALE_SANCTION (409).
drop function public.admin_sanction_player(uuid,uuid,text,text,uuid,integer);
create function public.admin_sanction_player(p_staff uuid,p_target uuid,
  p_action text,p_reason text,p_action_id uuid,p_duration_days integer,
  p_expected integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; previous public.admin_audit; receipt jsonb;
  expires timestamptz; current_version integer;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  if staff.role='moderator' and not exists(select 1 from public.reports
    where target_id=p_target and assigned_staff=p_staff) then raise exception 'ACCESS_DENIED'; end if;
  if p_action not in ('warning','chat_restriction','suspension') then raise exception 'INVALID_ACTION'; end if;
  if p_action='warning' then
    if p_duration_days is not null then raise exception 'INVALID_DURATION'; end if;
    expires:=null;
  else
    if p_duration_days is null or p_duration_days<1 or p_duration_days>365 then raise exception 'INVALID_DURATION'; end if;
    expires:=now()+make_interval(days=>p_duration_days);
  end if;
  if not exists(select 1 from public.profiles where user_id=p_target) then raise exception 'PLAYER_NOT_FOUND'; end if;
  select * into previous from public.admin_audit where action_id=p_action_id;
  if found then
    if previous.actor_id<>p_staff or previous.action<>'sanction_player' or previous.target<>p_target::text
      or previous.details->>'sanction'<>p_action or previous.reason<>btrim(p_reason) then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.details;
  end if;
  select count(*) into current_version from public.player_sanctions where user_id=p_target;
  if current_version<>p_expected then raise exception 'STALE_SANCTION'; end if;
  insert into public.player_sanctions(user_id,action,reason,expires_at,created_by,action_id)
    values(p_target,p_action,btrim(p_reason),expires,p_staff,p_action_id);
  receipt:=jsonb_build_object('sanction',p_action,'target',p_target::text,
    'expires_at',expires,'active',true,'version',p_expected+1);
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action_id,p_staff,'sanction_player',p_target::text,btrim(p_reason),receipt);
  return receipt;
end;
$$;
revoke execute on function public.admin_sanction_player(uuid,uuid,text,text,uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.admin_sanction_player(uuid,uuid,text,text,uuid,integer,integer) to service_role;

-- 4. Report assignment (ADM-FR-011/012) -----------------------------
create function public.admin_assign_report(p_staff uuid,p_report uuid,
  p_assignee uuid,p_reason text,p_action_id uuid,p_expected integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; previous public.admin_audit;
  report public.reports; receipt jsonb;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found or staff.role<>'owner_admin' then raise exception 'ACCESS_DENIED'; end if;
  if p_assignee is not null and not exists(select 1 from public.admin_accounts
    where user_id=p_assignee and active) then raise exception 'STAFF_NOT_FOUND'; end if;
  select * into report from public.reports where id=p_report for update;
  if not found then raise exception 'CASE_UNAVAILABLE'; end if;
  select * into previous from public.admin_audit where action_id=p_action_id;
  if found then
    if previous.actor_id<>p_staff or previous.action<>'assign_report' or previous.target<>p_report::text
      or previous.details->>'assigned_staff' is distinct from p_assignee::text
      or previous.reason<>btrim(p_reason) then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.details;
  end if;
  if report.version<>p_expected then raise exception 'STALE_REPORT'; end if;
  update public.reports set assigned_staff=p_assignee,version=version+1,updated_at=now()
    where id=p_report;
  receipt:=jsonb_build_object('assigned_staff',p_assignee::text,'version',p_expected+1);
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action_id,p_staff,'assign_report',p_report::text,btrim(p_reason),receipt);
  return receipt;
end;
$$;
revoke execute on function public.admin_assign_report(uuid,uuid,uuid,text,uuid,integer) from public,anon,authenticated;
grant execute on function public.admin_assign_report(uuid,uuid,uuid,text,uuid,integer) to service_role;

-- 5. Staff deactivation / reactivation (ADM-FR-003) -----------------
create function public.admin_set_staff_active(p_staff uuid,p_target uuid,
  p_active boolean,p_reason text,p_action_id uuid,p_expected integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; target public.admin_accounts;
  previous public.admin_audit; owners integer; receipt jsonb;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found or staff.role<>'owner_admin' then raise exception 'ACCESS_DENIED'; end if;
  select * into target from public.admin_accounts where user_id=p_target for update;
  if not found then raise exception 'STAFF_NOT_FOUND'; end if;
  select * into previous from public.admin_audit where action_id=p_action_id;
  if found then
    if previous.actor_id<>p_staff or previous.action<>'set_staff_active' or previous.target<>p_target::text
      or (previous.details->>'active')::boolean<>p_active
      or previous.reason<>btrim(p_reason) then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.details;
  end if;
  if target.version<>p_expected then raise exception 'STALE_ROLE'; end if;
  -- The final active Owner can never be deactivated (ADM-FR-021).
  if not p_active and target.role='owner_admin' then
    select count(*) into owners from public.admin_accounts
      where role='owner_admin' and active and user_id<>p_target;
    if owners=0 then raise exception 'LAST_OWNER'; end if;
  end if;
  update public.admin_accounts
    set active=p_active,version=version+1,
        revoked_at=case when p_active then null else now() end
    where user_id=p_target;
  receipt:=jsonb_build_object('active',p_active,'target',p_target::text,'version',p_expected+1);
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action_id,p_staff,'set_staff_active',p_target::text,btrim(p_reason),receipt);
  return receipt;
end;
$$;
revoke execute on function public.admin_set_staff_active(uuid,uuid,boolean,text,uuid,integer) from public,anon,authenticated;
grant execute on function public.admin_set_staff_active(uuid,uuid,boolean,text,uuid,integer) to service_role;

-- 6. Internal case notes (ADM-FR-012) -------------------------------
create table public.report_notes (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id),
  author_id uuid not null references auth.users(id),
  body text not null check(char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table public.report_notes enable row level security;
revoke all on public.report_notes from anon,authenticated,service_role;
grant select,insert on public.report_notes to service_role;

create function public.admin_add_report_note(p_staff uuid,p_report uuid,
  p_body text,p_action_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; previous public.admin_audit;
  report public.reports; note_id uuid; receipt jsonb;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  if char_length(btrim(coalesce(p_body,'')))<1 or char_length(p_body)>1000 then
    raise exception 'INVALID_NOTE';
  end if;
  select * into report from public.reports where id=p_report;
  if not found or (staff.role='moderator' and report.assigned_staff is distinct from p_staff) then
    raise exception 'ACCESS_DENIED';
  end if;
  select * into previous from public.admin_audit where action_id=p_action_id;
  if found then
    if previous.actor_id<>p_staff or previous.action<>'add_note' or previous.target<>p_report::text
      then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.details;
  end if;
  insert into public.report_notes(report_id,author_id,body)
    values(p_report,p_staff,btrim(p_body)) returning id into note_id;
  receipt:=jsonb_build_object('note_id',note_id::text,'report_id',p_report::text);
  -- The audit entry records that a note was added, never the note body
  -- itself (ADM-FR-022: no unnecessary message bodies in the log).
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action_id,p_staff,'add_note',p_report::text,'Internal case note',receipt);
  return receipt;
end;
$$;
revoke execute on function public.admin_add_report_note(uuid,uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.admin_add_report_note(uuid,uuid,text,uuid) to service_role;

-- 7. Denied-attempt audit writer (ADM-FR-022) -----------------------
create function public.admin_log_denied(p_actor uuid,p_action text,
  p_target text,p_reason text,p_action_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details,outcome)
    values(p_action_id,p_actor,p_action,left(coalesce(p_target,''),200),
      left(btrim(coalesce(p_reason,'Denied admin call')),500),
      jsonb_build_object('outcome','denied'),'denied')
  on conflict (action_id) do nothing;
end;
$$;
revoke execute on function public.admin_log_denied(uuid,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.admin_log_denied(uuid,text,text,text,uuid) to service_role;

-- 8. User directory: ID search + status filter (ADM-FR-006) ---------
drop function public.admin_list_profiles(uuid,text,integer);
create function public.admin_list_profiles(p_staff uuid,p_query text,
  p_offset integer,p_status text)
returns table(user_id uuid,display_name text,created_at timestamptz,sanction_state text)
language plpgsql security definer set search_path = '' as $$
declare staff_role text; escaped text;
begin
  select role into staff_role from public.admin_accounts where admin_accounts.user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  if p_offset<0 or p_offset>100000 or char_length(p_query)>64
    or p_status not in ('all','clear','warning','chat_restricted','suspended') then
    raise exception 'INVALID_FILTER';
  end if;
  escaped:=replace(replace(replace(p_query,'\','\\'),'%','\%'),'_','\_');
  return query
    select p.user_id,p.display_name,p.created_at,
      case
        when public.has_active_sanction(p.user_id,array['suspension']) then 'suspended'
        when public.has_active_sanction(p.user_id,array['chat_restriction']) then 'chat_restricted'
        when public.has_active_sanction(p.user_id,array['warning']) then 'warning'
        else 'clear'
      end as sanction_state
    from public.profiles p
    where (staff_role='owner_admin' or exists(select 1 from public.reports r
      where r.target_id=p.user_id and r.assigned_staff=p_staff))
    and (p_query='' or p.display_name ilike '%'||escaped||'%'
      or p.user_id::text=p_query)
    and (p_status='all' or case
        when public.has_active_sanction(p.user_id,array['suspension']) then 'suspended'
        when public.has_active_sanction(p.user_id,array['chat_restriction']) then 'chat_restricted'
        when public.has_active_sanction(p.user_id,array['warning']) then 'warning'
        else 'clear' end = p_status)
    order by p.display_name,p.user_id limit 25 offset p_offset;
end;
$$;
revoke execute on function public.admin_list_profiles(uuid,text,integer,text) from public,anon,authenticated;
grant execute on function public.admin_list_profiles(uuid,text,integer,text) to service_role;
