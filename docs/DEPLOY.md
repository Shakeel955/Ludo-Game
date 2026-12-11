# Ludo — Deploy Guide (ready to deploy, NOT deployed)

Status: **code-complete + mock-tested, NOT live-deployed.** No Supabase
project is linked, no migration applied live, no function deployed, no
production keys exist in this repo. Every live step below needs the
owner's signoff (G-TECH/G-BACKEND, G-VOICE, G-ADS) and credentials only
the owner can supply. Companion docs: `docs/DEPLOY_RUNBOOK.md` (online
detail), `docs/acceptance/AT-execution-record.md` (test evidence),
`.env.example` (variable names only).

Verified locally (2026-11-28 deploy-ready run): `flutter analyze`
clean; Flutter tests pass (see STATUS.md for exact counts); Deno tests
pass; `deno check` clean on all 7 edge functions; `node --check` clean
on Admin JS; `flutter build web` succeeds (see STATUS.md).

---

## 0. What the owner must provide (exact list)

| # | Input | Needed for | Notes |
|---|-------|-----------|-------|
| 1 | Supabase project (URL + publishable key + service-role key) | All online features, Admin | Create at supabase.com; keys go in host secret stores / `--dart-define`, never in source |
| 2 | `INTERNAL_JOB_TOKEN` (random string ≥32 chars, owner-generated) | `timers` scheduler + AI driver | Same value in Edge secrets and scheduler header |
| 3 | LiveKit project (URL `wss://…`, API key, API secret) | Voice chat | Cloud or self-hosted; until then voice returns `VOICE_UNAVAILABLE`, gameplay unaffected |
| 4 | AdMob account + app/unit IDs + consent wording approval | Real ads + FR-068 reporting | Until then test ads only, reporting honestly "Unavailable" (AT-40 BLOCKED) |
| 5 | Web hosting (Vercel / Netlify / Hostinger) + optional custom domain | Web build + verified App Links (`assetlinks.json`) | Static hosting of `build/web` output |
| 6 | Android signing keystore + passwords | Release APK/AAB | Keep outside repo; configure in `android/` signing config locally |
| 7 | First-admin bootstrap decision | Admin panel access | First owner row inserted manually (step 8); no signup grants staff |
| 8 | G-gate decisions | Policy-complete launch | G-NAME (final name vs ludogame-for-now), G-PLAYER seat baseline signoff, G-PRIVACY retention/deletion, G-ADMIN sanction durations + appeal, G-PLACEMENT, G-FORFEIT/G-TIME numbers, G-IOS, G-LOCALIZATION, G-PLAN, music mood pick (A/B/C) |
| 9 | Real devices for manual AT runs | Live verification | 1 phone (offline), 2 phones (online), 4 phones (AT-65) |

Nothing else is missing in code. Everything below is mechanical once
these inputs exist.

## 1. Create the Supabase project (owner)

Create the project, note: project URL, publishable (anon) key,
service-role key. Enable Email auth (used by the app's account flow).
Do not commit any key.

## 2. Apply migrations — filename order

```sh
supabase link --project-ref <ref>
supabase db push
```

Order (all in `supabase/migrations/`):
1. `202611210001_profiles.sql`
2. `202611210002_rooms.sql`
3. `202611210003_admin.sql`
4. `202611210004_communication.sql`
5. `202611240001_matchmaking.sql`
6. `202611240002_admin_sanctions.sql`
7. `202611280001_matchmaking_bridge.sql`
8. `202611290001_deploy_fixes.sql` — match_chat grant, guarded realtime, `matches.ruleset_version` (FR-046), Sathi friend-consent check
9. `202611290002_admin_enforcement.sql` — audit outcome, sanction enforcement, report assignment, staff deactivation, case notes. **Deploy together with the matching `admin`/`communication`/`room` functions** (it recreates `admin_sanction_player` and `admin_list_profiles` with new parameters).

This creates tables, RPCs, RLS on every table, storage buckets
`avatar-originals` / `avatar-thumbnails`, the auth trigger, and
Realtime publication entries.

## 3. Set Edge Function secrets

```sh
supabase secrets set INTERNAL_JOB_TOKEN=<owner-generated ≥32 chars>
supabase secrets set LIVEKIT_URL=wss://<livekit-host>
supabase secrets set LIVEKIT_API_KEY=<key>
supabase secrets set LIVEKIT_API_SECRET=<secret>
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are auto-injected by
Supabase. Full name list: `.env.example`.

## 4. Deploy Edge Functions

```sh
for f in profile account room communication timers admin matchmaking; do
  supabase functions deploy "$f"
done
```

`supabase/config.toml` is already in the repo: every function keeps
`verify_jwt = true` except `timers` (`verify_jwt = false` — it
authenticates with `INTERNAL_JOB_TOKEN` itself; without this the
gateway would 401 every scheduler call).

## 5. Schedule `timers` (AI driver + timeouts)

POST to the `timers` function URL every **5–15 seconds** with header
`Authorization: Bearer <INTERNAL_JOB_TOKEN>`. Options: Supabase Cron
(pg_cron + pg_net) or any HTTPS scheduler. This drives online AI
seats, 30s action timeouts, and presence sweeps. AI promptness equals
the scheduler interval — use ≤15s for a responsive game.

## 6. LiveKit (voice)

Provision LiveKit Cloud or self-hosted matching the secrets in step 3.
Until then `communication` returns `VOICE_UNAVAILABLE` (503) and
gameplay/chat are unaffected.

## 7. Build the app

Web (deployable static output in `build/web`):

```sh
flutter build web --release \
  --dart-define=SUPABASE_URL=<project url> \
  --dart-define=SUPABASE_PUBLISHABLE_KEY=<publishable key>
```

Without the defines the app runs fully offline (online UI hidden) —
that is the correct fallback, verified in tests.

Android release:

```sh
flutter build apk --release \
  --dart-define=SUPABASE_URL=<project url> \
  --dart-define=SUPABASE_PUBLISHABLE_KEY=<publishable key>
# or: flutter build appbundle --release (Play Store)
```

Signing checklist: create keystore (`keytool`), store it outside the
repo, add `android/key.properties` (git-ignored) + signing config,
verify `applicationId`, bump `version` in `pubspec.yaml`, test the
signed build on a real device before distributing.

## 8. Host the web build

Upload `build/web` contents to Vercel / Netlify / Hostinger static
hosting. SPA fallback: rewrite all paths to `index.html` (deep links
`/join/<CODE>` must land on the app). For verified Android App Links,
serve `/.well-known/assetlinks.json` with the release signing
fingerprint on the production domain.

## 9. Admin panel

Local run (development, localhost-only by design):

```sh
SUPABASE_URL=<project url> \
SUPABASE_PUBLISHABLE_KEY=<publishable key> \
ADMIN_PORT=4040 node admin/server.mjs
# open http://127.0.0.1:4040
```

Production hosting needs an HTTPS reverse proxy in front (the server
binds 127.0.0.1, loopback Host allowlist, in-memory sessions, cookie
without `Secure` — do not expose it directly). Put it behind your
host's HTTPS proxy, set the cookie `Secure` flag in that deployment,
and restrict access (VPN/IP allowlist recommended). This hosting
decision is part of G-TECH/G-ADMIN signoff.

First-admin bootstrap (one-time, owner): after migrations, insert the
first owner into `admin_accounts` via SQL editor (user id of the
owner's Supabase Auth account, role `owner`, active true). No signup
path grants staff roles. Further staff are added via the console's
role-change flow (owner-only, password reauthentication required).

## 10. AdMob (optional, G-ADS)

Create the AdMob account, replace test ad unit IDs, approve consent
wording. Until then: non-personalized test ads only, caps enforced
(≥2 matches, ≥5 min), reporting "Unavailable" (FR-068). Never ship
test IDs to production stores.

## 11. Smoke-test checklist (after deploy, in order)

Offline (no backend needed):
- [ ] Fresh install → splash → Welcome → Play as Guest → Vs Computer match completes (dice, goti hop, results)
- [ ] Same Phone 2/3/4 humans + mixed AI; handoff card; settings toggles take effect in-game
- [ ] Airplane mode full match; kill + resume mid-match

Online (live backend):
- [ ] Sign up / sign in; profile + photo; account deletion flow
- [ ] Private room: create → code + invite link → join on 2nd phone → start → roll/move → chat → voice token → reconnect → forfeit
- [ ] Random Match Individual 2H+1AI and 3H+1AI (AI seats move via timers); Sathi 2v2 with mutual friend party
- [ ] Timers: idle 30s → timeout; 3 misses → forfeit; AI seat moves without human input

Admin:
- [ ] Owner login; dashboard loads; report queue; assign report to moderator; moderator sees only assigned; sanction a test user → chat blocked until expiry; role change with password reauth; audit log shows allowed + denied entries; revenue shows Unavailable

## 12. Known honest limits at handover

- AT-40 (ads consent) BLOCKED on G-ADS/G-PRIVACY; ad reporting stays
  "Unavailable" until AdMob + consent exist.
- No iOS build (no `ios/` platform folder) — G-IOS decision pending.
- Private-room online bot seats not offered (bots via Random Match
  only) — G-PLAYER baseline pending signoff.
- Live AT items needing 2–4 real phones are listed in
  `docs/acceptance/AT-execution-record.md` §3. The server half of the
  online checklist is automated against the live project by
  `tool/live_e2e.mjs` — see `docs/LIVE_VERIFICATION_REPORT_2026-12-11.md`.
- LiveKit voice is configured on the live project (2026-12-11); the
  two-device listen test is still manual.
