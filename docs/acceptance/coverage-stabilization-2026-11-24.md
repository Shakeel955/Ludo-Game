# Coverage and stabilization report — 2026-11-24 (overnight run)

Branch: `muse-development`, head `e15bb8b` + unpushed work in
`~/workspace/ludo-matchmaking/`. This is a **development-verification**
report, not a release sign-off. Nothing here has run on a real phone or a
live backend yet.

## 1. What this run built (all local/dev, unpushed)

- **Random matchmaking + Find Random Sathi** — FR-010/017/018, UI-09,
  AT-04–13/44/45/52. Pure-Dart service + local matcher, Random Match hub
  card, search screen (Individual 2/3/4 seats with explicit human/AI
  seats; Sathi Invite Friend / Find Random Sathi; cancel; team preview;
  timeout), server `matchmaking` edge function + migration (source only,
  not deployed), matched roster wired into the existing room/match start.
- **Goti movement motion** — step-by-step hop per cell (~90 ms/step,
  max ~540 ms), capture shrink, home-entry gold pulse; skipped instantly
  when reduced motion is on (FR-043); state commits at once, never blocks
  play.
- **Screen polish from the owner's 4 screenshots** — die 56dp with
  elevation + 44px pips, status text 13px, Pass-to card 21px/14px,
  Welcome tagline 24px, board hero 296 max. Tap-die flow, Pass-to
  content and hub behaviour unchanged.
- **Account deletion + privacy disclosures** — FR-045/048. Two-step
  delete in Profile, privacy notice (Privacy & Data) in Profile,
  Settings and registration (checkbox required). Server `account`
  edge function `deleteAccount` (source only, not deployed; blocked by
  open cases with 409).
- **Admin sanctions + role mutation** — ADM-FR-008/014/021/023.
  `player_sanctions` table + `admin_sanction_player` / `admin_change_role`
  RPCs (explicit 1–365 day durations, idempotency, LAST_OWNER guard),
  `admin` function ops, console sanction buttons + role-change form.
- **Ad reporting (FR-068)** — assessed, nothing fabricated: test ads
  only; admin `revenue` op returns honest "Unavailable" with null
  figures. Needs an approved provider before any real figure exists.
- **Online play end-to-end (dev stack)** — no local Supabase server
  exists in this environment, so a full lifecycle test drives the real
  room handler against an in-memory mock database: create → join →
  start → server-drawn rolls (6, 1) → move → idempotent retry → 403 for
  an out-of-turn move. Live end-to-end still needs a deployed project.
- **Acceptance record** — `docs/acceptance/AT-execution-record.md`:
  AT-01..70: 39 PASS / 24 PARTIAL / 6 MANUAL / 1 BLOCKED.
  AT-ADM-01..20: 6 PASS / 7 PARTIAL / 7 MANUAL.
- **AT-70 topology test** — `test/board_topology_test.dart` asserts the
  15×15 board is exactly 225 cells (144 yard + 52 outer + 20 lane + 9
  center), start arrows 0/13/26/39, safe stars 8/21/34/47, home (7,7).

## 2. Test coverage (final numbers in STATUS.md)

| Area | Tests | Result |
|------|-------|--------|
| Rules engine (GR/SR/OD/R-*) | rules_engine, sathi_rules, sathi_complete, draw_timeout, ai_rules, individual_multiplayer | pass |
| Matchmaking | matchmaking (17 unit), matchmaking_ui (5 widget) | pass |
| Motion | token_move_animation (10), game_feedback (reduced motion) | pass |
| Board topology | board_topology (1, AT-70) | pass |
| Account deletion / privacy | account_deletion (5 widget) | pass |
| Admin sanctions / roles | Deno security suite (14, incl. lifecycle + 2 new admin tests) | pass |
| Online lifecycle (dev-stack) | Deno lifecycle test (create/join/start/roll/move/retry/403) | pass |
| UI polish / layout | ui_polish, board_results_polish, ui_review (except pre-existing) | pass |
| Rooms / reconnect | room_flow, offline_flow | pass |
| Ads | ad_budget, result_ads | pass |

Known pre-existing failure (unchanged from baseline e15bb8b):
`ui_review_test.dart` setUpAll — Linux-only `roboto-regular.ttf`
(lowercase) font failure. Not touched, not fixed by editing the test.

## 3. Stabilization status

- **Rules engine**: stable. Deterministic complete matches, pair-break
  credit, forfeit/draw paths and personal-kill rules all covered by
  automated tests.
- **Offline play**: stable on Linux Flutter tests. Not yet verified on
  a real phone or Windows build.
- **Online play**: server authority is covered by the Deno dev-stack
  tests (idempotent actions, stale versions, forged actors, room
  isolation, voice tokens). It has **not** run against a real Supabase
  project, and the matchmaking/account/admin migrations have **not**
  been applied anywhere.
- **Admin console**: sanction/role flows are implemented and tested
  against mocks; the console has not been opened against a live
  database.
- **Ads**: intentionally absent — test ads only, honest "Unavailable"
  reporting. Not a stabilization gap; a provider decision.

## 4. What is NOT done

- No push to GitHub (owner approval pending), no merge to main.
- No live deployment, no production keys, no spend.
- No real-phone run: no `flutter analyze/test/build apk` on Windows,
  no APK install, no 2-/4-phone online check (AT-65 is the highest-risk
  unconfirmed item: mic/die layout FR-033/037/065).
- No iOS build (G-IOS), no production Supabase/LiveKit/ads/hosting
  (G-TECH/G-BACKEND), no privacy-policy signoff (G-PRIVACY), no
  sanction/retention policy signoff (G-ADMIN).
- G gates from the decisions sheet remain open except where this run
  followed the §14 baselines as proposals (G-PLAYER, G-PRIVACY,
  G-ADMIN, G-ADS, G-PLACEMENT).
