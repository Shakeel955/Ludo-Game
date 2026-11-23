-- Separate web-console identities. Ordinary signup never grants a staff role.
create table public.admin_accounts (
  user_id uuid primary key references auth.users(id),
  role text not null check(role in ('owner_admin','moderator')),
  active boolean not null default true,
  version integer not null default 0,
  granted_by uuid references auth.users(id),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references public.matches(id),
  reporter_id uuid not null references auth.users(id),
  target_id uuid not null references auth.users(id),
  category text not null check(char_length(category) between 1 and 40),
  evidence_excerpt text check(char_length(evidence_excerpt)<=280),
  status text not null default 'open' check(status in ('open','reviewed','resolved')),
  assigned_staff uuid references public.admin_accounts(user_id),
  version integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.admin_audit (
  id uuid primary key default gen_random_uuid(),
  action_id uuid not null unique,
  actor_id uuid not null references auth.users(id),
  action text not null,
  target text not null,
  reason text not null check(char_length(btrim(reason)) between 3 and 500),
  details jsonb not null,
  occurred_at timestamptz not null default now()
);
alter table public.admin_accounts enable row level security;
alter table public.reports enable row level security;
alter table public.admin_audit enable row level security;
revoke all on public.admin_accounts,public.reports,public.admin_audit from anon,authenticated,service_role;
grant select on public.admin_accounts,public.reports,public.admin_audit to service_role;
grant insert on public.reports to service_role;
-- No ordinary player or staff-client reads of privileged tables, no direct audit writes.

create function public.admin_review_photo(p_staff uuid,p_target uuid,p_expected integer,
  p_decision text,p_reason text,p_action uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; previous public.admin_audit; photo public.profile_photos; receipt jsonb;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  if staff.role='moderator' and not exists(select 1 from public.reports
    where target_id=p_target and assigned_staff=p_staff) then raise exception 'ACCESS_DENIED'; end if;
  if p_decision not in ('approved','rejected') then raise exception 'INVALID_DECISION'; end if;
  select * into previous from public.admin_audit where action_id=p_action;
  if found then
    if previous.actor_id<>p_staff or previous.action<>'review_photo' or previous.target<>p_target::text
      or previous.details->>'decision'<>p_decision or previous.reason<>btrim(p_reason) then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.details;
  end if;
  select * into photo from public.profile_photos where user_id=p_target for update;
  if not found or photo.version<>p_expected then raise exception 'STALE_PROFILE'; end if;
  update public.profile_photos set status=p_decision,version=version+1,updated_at=now() where user_id=p_target;
  receipt:=jsonb_build_object('decision',p_decision,'version',p_expected+1);
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action,p_staff,'review_photo',p_target::text,btrim(p_reason),receipt);
  return receipt;
end;
$$;
create function public.admin_review_report(p_staff uuid,p_report uuid,p_expected integer,
  p_status text,p_reason text,p_action uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; previous public.admin_audit; report public.reports; receipt jsonb;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  if p_status not in ('reviewed','resolved') then raise exception 'INVALID_STATUS'; end if;
  select * into report from public.reports where id=p_report for update;
  if not found or (staff.role='moderator' and report.assigned_staff is distinct from p_staff) then raise exception 'ACCESS_DENIED'; end if;
  select * into previous from public.admin_audit where action_id=p_action;
  if found then
    if previous.actor_id<>p_staff or previous.action<>'review_report' or previous.target<>p_report::text
      or previous.details->>'status'<>p_status or previous.reason<>btrim(p_reason) then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.details;
  end if;
  if report.version<>p_expected then raise exception 'STALE_REPORT'; end if;
  update public.reports set status=p_status,version=version+1,updated_at=now() where id=p_report;
  receipt:=jsonb_build_object('status',p_status,'version',p_expected+1);
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action,p_staff,'review_report',p_report::text,btrim(p_reason),receipt);
  return receipt;
end;
$$;
revoke execute on function public.admin_review_photo(uuid,uuid,integer,text,text,uuid) from public,anon,authenticated;
revoke execute on function public.admin_review_report(uuid,uuid,integer,text,text,uuid) from public,anon,authenticated;
grant execute on function public.admin_review_photo(uuid,uuid,integer,text,text,uuid) to service_role;
grant execute on function public.admin_review_report(uuid,uuid,integer,text,text,uuid) to service_role;

create function public.admin_list_profiles(p_staff uuid,p_query text,p_offset integer)
returns table(user_id uuid,display_name text)
language plpgsql security definer set search_path = '' as $$
declare staff_role text; escaped text;
begin
  select role into staff_role from public.admin_accounts where admin_accounts.user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  if p_offset<0 or p_offset>100000 or char_length(p_query)>64 then raise exception 'INVALID_FILTER'; end if;
  escaped:=replace(replace(replace(p_query,'\','\\'),'%','\%'),'_','\_');
  return query select p.user_id,p.display_name from public.profiles p
    where (staff_role='owner_admin' or exists(select 1 from public.reports r
      where r.target_id=p.user_id and r.assigned_staff=p_staff))
    and (p_query='' or p.display_name ilike '%'||escaped||'%')
    order by p.display_name,p.user_id limit 25 offset p_offset;
end;
$$;
create function public.admin_pending_photos(p_staff uuid,p_offset integer)
returns table(user_id uuid,thumbnail_key text,status text,version integer)
language plpgsql security definer set search_path = '' as $$
declare staff_role text;
begin
  select role into staff_role from public.admin_accounts where admin_accounts.user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  if p_offset<0 or p_offset>100000 then raise exception 'INVALID_FILTER'; end if;
  return query select p.user_id,p.thumbnail_key,p.status,p.version from public.profile_photos p
    where p.status='pending' and (staff_role='owner_admin' or exists(select 1 from public.reports r
      where r.target_id=p.user_id and r.assigned_staff=p_staff))
    order by p.updated_at,p.user_id limit 25 offset p_offset;
end;
$$;
revoke execute on function public.admin_list_profiles(uuid,text,integer) from public,anon,authenticated;
revoke execute on function public.admin_pending_photos(uuid,integer) from public,anon,authenticated;
grant execute on function public.admin_list_profiles(uuid,text,integer) to service_role;
grant execute on function public.admin_pending_photos(uuid,integer) to service_role;
