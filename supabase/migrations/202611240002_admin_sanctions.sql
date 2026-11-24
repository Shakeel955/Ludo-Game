-- Player sanctions and role management (ADM-FR-008/014/021/023).
-- SOURCE ONLY — NOT APPLIED. Do not apply or deploy without owner signoff
-- (G-ADMIN/G-PRIVACY: exact duration/appeal/unblock policies are still
-- proposals). No keys in source.
--
-- Sanctions: Warning, Chat Restriction, Suspension (ADM-FR-014). Each
-- action needs a policy reason and a confirmation, the server checks the
-- staff role, and an immutable audit entry is created (ADM-FR-008).
-- Every mutation uses an idempotency key (action_id) + expected version
-- and leaves a single attributable audit result (ADM-FR-023).
-- Role management is Owner-only, needs a second confirmation and
-- high-trust authentication (the edge function re-validates the session
-- on every request), and self-removal of the final Owner is prohibited
-- (ADM-FR-021).
create table public.player_sanctions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  action text not null check(action in ('warning','chat_restriction','suspension')),
  reason text not null check(char_length(btrim(reason)) between 3 and 500),
  -- Proposed durations (G-ADMIN/G-PRIVACY): warning has no expiry;
  -- chat restriction / suspension need an explicit 1–365 day duration,
  -- recorded here, until the owner approves fixed durations.
  expires_at timestamptz,
  active boolean not null default true,
  created_by uuid not null references auth.users(id),
  action_id uuid not null unique,
  created_at timestamptz not null default now(),
  check(action = 'warning' or expires_at is not null)
);
alter table public.player_sanctions enable row level security;
revoke all on public.player_sanctions from anon,authenticated,service_role;
grant select,insert,update on public.player_sanctions to service_role;

create function public.admin_sanction_player(p_staff uuid,p_target uuid,
  p_action text,p_reason text,p_action_id uuid,p_duration_days integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; previous public.admin_audit; receipt jsonb;
  expires timestamptz;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found then raise exception 'ACCESS_DENIED'; end if;
  -- Moderators may only sanction a player on a case assigned to them.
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
  insert into public.player_sanctions(user_id,action,reason,expires_at,created_by,action_id)
    values(p_target,p_action,btrim(p_reason),expires,p_staff,p_action_id);
  receipt:=jsonb_build_object('sanction',p_action,'target',p_target::text,
    'expires_at',expires,'active',true);
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action_id,p_staff,'sanction_player',p_target::text,btrim(p_reason),receipt);
  return receipt;
end;
$$;

create function public.admin_change_role(p_staff uuid,p_target uuid,
  p_role text,p_reason text,p_action_id uuid,p_expected integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare staff public.admin_accounts; target public.admin_accounts;
  previous public.admin_audit; owners integer; receipt jsonb;
begin
  select * into staff from public.admin_accounts where user_id=p_staff and active;
  if not found or staff.role<>'owner_admin' then raise exception 'ACCESS_DENIED'; end if;
  if p_role not in ('owner_admin','moderator') then raise exception 'INVALID_ROLE'; end if;
  select * into target from public.admin_accounts where user_id=p_target for update;
  if not found then raise exception 'STAFF_NOT_FOUND'; end if;
  select * into previous from public.admin_audit where action_id=p_action_id;
  if found then
    if previous.actor_id<>p_staff or previous.action<>'change_role' or previous.target<>p_target::text
      or previous.details->>'role'<>p_role or previous.reason<>btrim(p_reason) then raise exception 'ACTION_ID_REUSED'; end if;
    return previous.details;
  end if;
  if target.version<>p_expected then raise exception 'STALE_ROLE'; end if;
  -- Self-removal of the final Owner is prohibited (ADM-FR-021).
  if p_target=p_staff and p_role<>'owner_admin' then
    select count(*) into owners from public.admin_accounts
      where role='owner_admin' and active and user_id<>p_staff;
    if owners=0 then raise exception 'LAST_OWNER'; end if;
  end if;
  update public.admin_accounts set role=p_role,version=version+1
    where user_id=p_target;
  receipt:=jsonb_build_object('role',p_role,'target',p_target::text,'version',p_expected+1);
  insert into public.admin_audit(action_id,actor_id,action,target,reason,details)
    values(p_action_id,p_staff,'change_role',p_target::text,btrim(p_reason),receipt);
  return receipt;
end;
$$;
revoke execute on function public.admin_sanction_player(uuid,uuid,text,text,uuid,integer) from public,anon,authenticated;
revoke execute on function public.admin_change_role(uuid,uuid,text,text,uuid,integer) from public,anon,authenticated;
grant execute on function public.admin_sanction_player(uuid,uuid,text,text,uuid,integer) to service_role;
grant execute on function public.admin_change_role(uuid,uuid,text,text,uuid,integer) to service_role;
