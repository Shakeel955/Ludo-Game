# Online deploy runbook (source only — nothing deployed)

Status: **NOT DEPLOYED.** No Supabase project is linked, no migration
has been applied live, and no function is deployed. Everything below
needs the owner's live-backend signoff (G-TECH/G-BACKEND) and
production credentials, which only the owner can supply. No keys or
spend are involved in preparing this repo.

## Environment variables (names only — see `.env.example`)

| Variable | Used by |
| --- | --- |
| `SUPABASE_URL` | Flutter client (`--dart-define`) and Edge runtime |
| `SUPABASE_PUBLISHABLE_KEY` | Flutter client (`--dart-define`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge functions only (`_shared/service.ts`) |
| `INTERNAL_JOB_TOKEN` | `timers` function + scheduler (min 32 chars) |
| `LIVEKIT_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | `communication` function (voice grants) |

## Function config (`supabase/config.toml`)

All functions keep the gateway default `verify_jwt = true` except
`timers`, which authenticates with the `INTERNAL_JOB_TOKEN` bearer
header instead of a user JWT. `timers` therefore sets
`verify_jwt = false`; the function itself rejects missing/wrong
tokens (503 when unconfigured, 401 otherwise).

## Scheduler (timers)

The `timers` function drives AI seats, expires overdue actions and
refreshes room presence. It must be invoked periodically (suggested:
every 15–30 seconds) by a scheduler **outside this repo** — a live
cron job cannot be created without a project. With a Supabase
project, use pg_cron + pg_net (or Supabase Cron) to POST to the
function URL with header `Authorization: Bearer <INTERNAL_JOB_TOKEN>`,
or point any HTTPS scheduler at the same URL/header. Until a project
exists this stays documentation only.

## Migrations

Apply in filename order. `202611290001_deploy_fixes.sql` is additive
and safe after `202611210004_communication.sql`: it grants the
`match_chat` SELECT that the `permitted_chat` policy needs, re-adds
the realtime tables behind an existence guard (the same pattern as
`202611210002_rooms.sql`), adds the frozen `matches.ruleset_version`
column + trigger (FR-046), and adds the Sathi friend-consent check
to the matchmaking bridge.

`202611290002_admin_enforcement.sql` (source only, not applied) adds
the admin enforcement/workflow layer: `admin_audit.outcome`
(allowed/denied), sanction enforcement in `send_match_chat` /
`create_private_room` / `join_private_room` (expired sanctions never
block), report assignment (`admin_assign_report`), staff
deactivation (`admin_set_staff_active`), the sanction
expected-version check (ADM-FR-023), internal case notes
(`report_notes`), the denied-attempt audit writer
(`admin_log_denied`), and the ID/status-filtered user directory.
Note it drops and recreates `admin_sanction_player` (new
`p_expected` parameter) and `admin_list_profiles` (new `p_status`
parameter) — deploy it together with the matching edge functions.

## Admin console (`admin/server.mjs`)

The admin console is **localhost-only by design** for local
development: it binds `127.0.0.1`, accepts only loopback Host
headers, and must not be exposed to the internet as-is.

Run it locally:

```sh
SUPABASE_URL=<project or local Supabase URL> \
SUPABASE_PUBLISHABLE_KEY=<publishable/anon key> \
ADMIN_PORT=4040 node admin/server.mjs
```

| Variable | Used by |
| --- | --- |
| `SUPABASE_URL` | `admin/server.mjs` (Auth + `admin` function calls) |
| `SUPABASE_PUBLISHABLE_KEY` | `admin/server.mjs` (publishable/anon key only — never the service-role key) |
| `ADMIN_PORT` | `admin/server.mjs` (optional, default 4040) |

Production hosting is **not** decided (G-TECH): it would need an
HTTPS reverse proxy in front of the console, the session cookie
marked `Secure`, and an owner decision on where staff access is
hosted. Until that decision exists, keep the console on loopback.

## Blocked / gated items (not built, by design)

- **iOS platform folder** — gated by G-IOS. No `ios/` directory is
  added until the owner signs off; Android + web only.
- **Private-room bot seats** — gated by G-PLAYER. Private rooms
  require real players for every seat ("All seats require real
  players"); AI seats exist only in Random Match Individual mixes
  and offline play. Not implemented in private rooms.
- **Live online play, AdMob, music** — need the owner's Supabase /
  LiveKit / AdMob accounts and keys; nothing is faked as live.
