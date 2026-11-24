-- Random matchmaking tickets and matches (FR-010/017/018).
-- SOURCE ONLY — NOT APPLIED. Do not apply or deploy without owner signoff
-- on the live backend (G-TECH/G-BACKEND) and the production Supabase
-- project. No keys in source; the edge function uses the service role
-- from the Edge runtime only.
--
-- Rules mirrored from lib/services/matchmaking_service.dart (same seat
-- baseline, ludo-decisions-signoff.md §2; G-PLAYER still unanswered):
-- Individual 2-4 seats, explicit human/AI mix incl. 2H+1AI / 3H+1AI;
-- Sathi exactly four humans, never AI; one active ticket per player;
-- a cancelled or timed-out ticket is never assigned; a ticket is
-- assigned to at most one match; a friend party stays on one team.
create table public.matchmaking_matches (
  id uuid primary key default gen_random_uuid(),
  mode text not null check(mode in ('individual','sathi')),
  seat_count integer not null check(seat_count between 2 and 4),
  -- seats: [{user_id, color, team (null for Individual), is_ai, is_friend}]
  -- Team A is Red + Yellow, Team B is Green + Blue (SRS §4.4).
  seats jsonb not null,
  created_at timestamptz not null default now()
);
create table public.matchmaking_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  mode text not null check(mode in ('individual','sathi')),
  seat_count integer not null check(seat_count between 2 and 4),
  human_seats integer not null check(human_seats between 1 and 4),
  ai_seats integer not null check(ai_seats between 0 and 3),
  friend_id uuid references auth.users(id),
  friend_name text,
  status text not null default 'searching'
    check(status in ('searching','matched','cancelled','timedOut')),
  match_id uuid references public.matchmaking_matches(id),
  timeout_seconds integer not null default 60 check(timeout_seconds between 10 and 300),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '60 seconds',
  check(human_seats + ai_seats = seat_count),
  check(mode <> 'sathi' or (seat_count = 4 and human_seats = 4 and ai_seats = 0)),
  check(mode <> 'individual' or friend_id is null),
  check(friend_id is null or friend_id <> user_id)
);
-- FR-018: one active ticket per player, enforced by the database, not
-- just by the edge function.
create unique index matchmaking_one_active_ticket on public.matchmaking_tickets(user_id)
  where status = 'searching';
create index matchmaking_searching on public.matchmaking_tickets(mode, seat_count, human_seats, ai_seats, created_at)
  where status = 'searching';
alter table public.matchmaking_tickets enable row level security;
alter table public.matchmaking_matches enable row level security;
-- No direct client access: every read/write goes through the service-role
-- edge function, which verifies the caller's identity on each request.
revoke all on public.matchmaking_tickets, public.matchmaking_matches from anon, authenticated;
grant all on public.matchmaking_tickets, public.matchmaking_matches to service_role;
