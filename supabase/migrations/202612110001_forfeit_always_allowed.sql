-- A seated player can always forfeit their own seat.
--
-- Found by live E2E (2026-12-11): a player whose 90 s reconnect window
-- had expired (phone died, app killed) could not forfeit (NOT_A_MEMBER),
-- and room_presence refuses 'leave' from a playing room until the seat
-- is forfeited (FORFEIT_REQUIRED). create/join/enqueue then all failed
-- with ALREADY_IN_ROOM, so the player was locked out of every new game
-- until that match ended. A forfeit was also refused once the active
-- turn's 30 s deadline had passed (ACTION_EXPIRED), even for a player
-- whose turn it was not.
--
-- A forfeit is recognised from the server-computed state, never from a
-- client flag: the caller's seat colour (from room_members) is absent
-- from forfeitRanks before and present after. Such a transition is
-- accepted from any current (left_at is null) member regardless of the
-- reconnect window or the action deadline. Every other action keeps the
-- existing checks. Same signature, so grants and callers are unchanged.
create or replace function public.commit_match_action(p_match uuid,p_action uuid,p_user uuid,
  p_hash text,p_expected integer,p_state jsonb,p_timeout boolean default false,
  p_bot boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare game public.matches; previous public.match_actions; seat text; is_forfeit boolean := false;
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
  if p_user is not null and not p_timeout and not p_bot then
    select color into seat from public.room_members
      where room_id=game.room_id and user_id=p_user and left_at is null;
    is_forfeit := seat is not null
      and not coalesce((game.state->'forfeitRanks') ? seat, false)
      and coalesce((p_state->'forfeitRanks') ? seat, false);
  end if;
  if p_timeout then
    if game.action_deadline is null or game.action_deadline > now() then raise exception 'NOT_EXPIRED'; end if;
  elsif p_bot then
    -- Server bot (AI seat): no membership, no deadline gate. The caller
    -- is the service-role scheduler; the state transition itself was
    -- produced by the same compiled rules engine as human actions.
    null;
  elsif is_forfeit then
    -- Own-seat forfeit: allowed even after the reconnect window or the
    -- turn deadline, so an abandoned seat can always be released.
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
