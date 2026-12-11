# Live verification report — 11 December 2026

Branch `muse-development`. Live Supabase project `ludo-game`
(ref `xsjakujavlnrdytwhyzx`). This run tested the online game
against the real hosted backend, not mocks, and fixed what failed.

## 1. Results at a glance

| Suite | Result |
|---|---|
| Flutter analyzer | No issues |
| Flutter tests (offline game, UI, rules, AI, online client) | **377 / 377 pass** |
| Deno edge-function tests | **75 / 75 pass** |
| Node / Postgres (PGlite, real migration SQL) | **21 / 21 pass** (2 new) |
| Release web build | Builds (`build/web`) |
| **Live end-to-end on the hosted backend** | **54 / 54 checks pass** + full match to a winner **6 / 6** (§3) |

## 2. Bugs found live and fixed

| # | Bug (what a player would hit) | Fix | Live status |
|---|---|---|---|
| 1 | **Account deletion failed** (DB error 23503) for anyone who had ever played a room. | Soft-delete of the auth user (already in repo, never deployed). | `account` function deployed; deletion verified on every test user. |
| 2 | **Random match could hang forever**: a player still seated in a live match could queue, got paired, room creation failed, partner stuck. | Enqueue refuses `ALREADY_IN_ROOM` up front (in repo, never deployed). | `matchmaking` function deployed; 2 humans + 1 AI room forms. |
| 3 | **Player locked out after dropping out**: past the 90 s reconnect window a player could neither forfeit (`NOT_A_MEMBER`) nor leave (`FORFEIT_REQUIRED`), so every new room/queue failed with `ALREADY_IN_ROOM` until that match ended. A forfeit was also refused after the turn's 30 s deadline. | New migration `202612110001_forfeit_always_allowed.sql`: an own-seat forfeit (recognised from the server-computed state) is always accepted from a seated player; all other actions keep their checks. Tests: `server/test/forfeit.test.mjs` (including "cannot forfeit someone else's seat"). | Migration applied live; verified (§3, EXPIRED rows). |

## 3. Live end-to-end checks (`tool/live_e2e.mjs`)

Each run creates 4 temporary users, plays, then deletes them.

- **Accounts & profile**: sign-up/sign-in, profile update, username policy, unauthenticated calls refused (401).
- **Private room (4 players)**: create, join by code, start blocked until all Ready, only host can start, all Ready → host starts.
- **Fair play / anti-cheat**: out-of-turn roll refused, stale version refused, retry returns the same die (no re-roll), a client-sent die value refused, all 4 clients see the same state.
- **Chat**: send, other player sees it, 280-char limit, block hides sender, report filed.
- **Voice (LiveKit)**: player gets a token, **LiveKit server accepts it**, token is mic-only and scoped to that match, mic-on status visible to others, non-player refused.
- **Admin panel (owner account)**: session role, dashboard, user search + detail, report in queue with evidence, assign, internal note, chat-restriction sanction **actually blocks that player's chat**, resolve, audit log, match lookup, revenue honestly "Unavailable", settings; ordinary players denied (403).
- **Random match**: 2 humans + 1 AI room forms; **the AI seat plays its own turns on the server**.
- **Sathi (2v2)**: host confirms teams, teammates seated Red + Yellow, play starts.
- **Turn timer**: an idle player's turn is skipped by the server after the 30 s deadline.
- **Dropped player**: reconnect refused after the window, but they can still forfeit, leave and start a new room.
- **Full match**: a complete 2-player match played to a winner on the live server; room marked finished; no actions accepted afterwards; players can start a new room. Passed in three separate runs (384, 315 and 471 actions; 7–10 min each; the last one on the final code with zero rejected actions).

## 4. Changes made to the live project (owner-approved)

1. Deployed edge functions `account` and `matchmaking` (fixes 1–2).
2. Applied migration `202612110001_forfeit_always_allowed` (fix 3).
3. Set LiveKit secrets (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`); LiveKit Cloud project in EU (Frankfurt).
4. Owner admin: the `.env` admin account was already `owner_admin`; nothing changed.
5. Test data: all temporary `@ludo-e2e.test` users deleted (12 left by two network-interrupted runs were removed afterwards; none remain). Their rooms, matches, one resolved test report, one expired-in-24h chat restriction and admin audit rows stay as history.

## 5. What still needs you

| Item | Why it can't be done from here | What to do |
|---|---|---|
| Voice listen test | Needs two real devices with microphones. | Two devices, two accounts, private room, both tap **Mic**, confirm you hear each other. |
| Rotate LiveKit secret | The secret was shared in chat. | Create a new key in LiveKit, put it in `.env`, then set it live with the Supabase CLI (`supabase secrets set`). |
| Android APK | No Android SDK on this PC. | Install Android Studio (SDK), then `flutter build apk`. |
| Real ads | Needs your AdMob account + consent wording (AT-40). | Create AdMob app, give ad unit IDs. Test ads run until then. |
| Web hosting | Needs a hosting choice. | `build/web` is ready to upload (Firebase Hosting / Netlify / Vercel). |
| iOS | No `ios/` folder; needs a Mac + Apple account. | Decide if iOS is wanted. |
| Real-phone checks | Deep links, screen reader, 4-phone shared turn. | See `docs/acceptance/AT-execution-record.md` §3. |

## 6. How to rerun

```
node --env-file=.env tool/live_e2e.mjs          # everything (~15 min)
node --env-file=.env tool/live_e2e.mjs --only-voice
```
`SUPABASE_SECRET_KEY` must be set in the environment (legacy
`service_role` key from the Supabase dashboard → API settings).
