# Active complete-application development checkpoint

> **Superseded 22 November 2026:** The Flutter 3.47.5 version and Android build
> failure recorded below are historical. Current OD-01 verification is in
> [FINAL_STABILIZATION_REPORT_2026-11-22.md](FINAL_STABILIZATION_REPORT_2026-11-22.md).

## Current continuation — 21 November 2026

- Verified the project wrapper reports the requested **Flutter 3.47.5 / Dart
  3.13.4**. `tool/dev.ps1` scopes Git's SDK ownership exception to the current
  process and keeps Flutter, Pub, Gradle and temp caches under the project on
  D:; it does not edit global Git or cache settings.
- Fresh pinned-SDK verification: `tool/dev.ps1 analyze --no-pub` passed with
  **no issues** (82.5s); `tool/dev.ps1 test --no-pub --concurrency 2` passed
  **160/160 tests** (3m 6s), including 360/390/430dp and 1280px UI coverage.
- Fresh pinned-SDK Android debug check still fails during Gradle settings
  initialization with `The settings are not yet available for build.` It exits
  before app compilation and produces no current APK.
- Added the approved LiveKit audio-only transport and Google test-ad provider,
  wired the result-exit cap, and added the local match chat/report/block UI.
- Added migration 0004 for server-controlled match chat, send rate limits,
  player blocks and report evidence. Incoming block relations propagate over
  Realtime and mute already-connected voice tracks; local block changes apply
  immediately.
- New tests cover opt-in microphone/speaker behavior, recoverable audio failures,
  chat limits and immediate mute updates. The Voice token security test verifies
  HMAC signature, room scope, microphone-only publishing and no camera grant.
- Latest verification: `flutter analyze --no-pub` clean; Flutter suite **160
  passed**; Node/PGlite/photo/engine/Admin **15 passed**; Deno Edge checks passed
  and security suite **11 passed**.
- Android debug build using the exact SDK failed before app compilation with
  `The settings are not yet available for build.` Stack trace ends in Gradle
  9.3.1 `ConfigurationCachePromoHandler`; no current APK was produced. Do not
  alter Gradle/AGP/Kotlin versions without establishing a supported fix.
- Local Flutter executable reports **3.50.0 / Dart 3.14.0** at build time,
  while the owner-specified **3.47.5 / Dart 3.13.4** is installed under
  Program Files. Its startup cache lock was inaccessible there, so a project
  overlay under `build/dev-cache/flutter-3.47.5` was used. It reads the original
  SDK sources and keeps its writable lock/cache under the workspace; the
  installed SDK and global Gradle cache were not changed. Exact-SDK analysis and
  full tests both passed using that overlay.
- Exact-SDK offline package resolution changed `pubspec.lock` only: Flutter's
  pinned `test_api` moved 0.7.14 → 0.7.12, and unused transitive `listen` was
  removed. No direct dependencies or `pubspec.yaml` constraints changed.
- The Deno test runner required an escalated local process because its sandboxed
  Windows pipe panicked; the rerun passed. No services or project resources were
  deployed.

## Latest continuation — 21 November 2026 (supersedes older status below)

- Owner explicitly said **keep global cache unchanged; use D: for this project only**.
  Global Gradle cache remains unchanged. Platform35 installed in the D: SDK overlay;
  tool/dev.ps1 isolates Windows Flutter settings via process APPDATA and all project
  build/package/temp caches on D:. Original signing key stays in place on C:.
- Automatic approval review rejected copying the debug keystore into the workspace
  as an unnecessary duplicate of private signing material. Nothing was copied.
  Report that rejection separately in the eventual final response; do not bypass it.
- Latest complete Flutter run: **139 passed** before profile/online UI additions.
  Since then profile_test **5 passed**, sathi_complete_test **1 passed**,
  room_flow_test **5 passed** (fixed Flame fixture's incorrect pumpAndSettle;
  production board remains continuously rendered). Full expanded regression pending.
- Draw, Individual lowest-free-place forfeits, Sathi team forfeits, 30s timeout
  batch cancellation, three missed turns and optional no-handoff online turns are
  implemented. Ruleset is **owner-2026-11-21-offline-v4**. OD-36..45 recorded.
- Profile UI/gateway/sanitizer added. Username 3–24 Unicode characters, content-based
  JPEG/PNG/WebP <=2 MiB, orientation bake, metadata stripping, square thumbnail,
  optional photo/remove, retry/fallback. Server independently runs the same Dart
  sanitizer compiled to JS. Photos stay pending, private originals/approved signed
  thumbnails. Profile approval/Admin implementation remains next work.
- Supabase migrations: profiles/storage (0001), private rooms/members/matches/atomic
  receipts/reserved-seat presence/host transfer (0002). Real SQL tested on PGlite.
  Node tests currently **10 expected** after newest room test (last verified combined
  run 9; newer database-only run 6). Re-run combined after latest publication block.
  Exact compiled engine vs Dart **26 transition fixtures**, photo bytes match fixture.
- Edge functions: profile, room, timers; authenticated Auth verification, server-only
  crypto dice/starter, membership/actor validation, atomic version + idempotency,
  Sathi host team confirmation; privileged scheduler required for timed expiry.
  **Deno check passed** for these sources before latest additions; **7 security tests
  passed**. Re-run after public_profiles and subsequent changes. No services deployed.
- Flutter room gateway/session + private create/join/lobby + GameScreen remote mode.
  Remote mode applies only accepted server states, no offline dice/rules/save calls;
  out-of-turn/busy/reconnect disabled. Realtime with polling fallback. 360/390/430
  widget tests passed using an explicit server test double, not live networking.
- One complete four-human Sathi match from yards passed with actual captures,
  personal kill flags, finish preservation and team victory. No AI seats in Sathi.
- Last analyzer had brace style findings only; scoped `dart fix` sessions below are
  running. Formatting/analyze/full tests must pass before delivering this milestone.
- Current Android attempt logged to build/development-review/android-debug-latest.log;
  no successful APK yet. Matching Java command lines show D: Gradle/module cache.
  Kotlin daemon still selects C: LOCALAPPDATA run metadata; inspect if it fails or
  stalls. Can isolate process LOCALAPPDATA or use project-only in-process Kotlin if
  necessary; do not move global caches or copy signing key. No SDK/dependency upgrades.
- Active sessions: 90136 Android build; 87801 scoped dart fix lib; 2154 scoped test
  fix finished (2 fixes); 29430 room tests finished 5 pass. `functions.write_stdin`
  session registry can reset on new user turns: inspect logs/results, don't claim
  success from absence of output. Capture important long checks to D: logs.
- Skill sites/SKILL.md read at
  C:/Users/D E L L/.codex/plugins/cache/openai-curated-remote/sites/1.1.7/skills/sites/SKILL.md
  for upcoming separate web Admin. Not used yet; announce first actual use. User
  requires local-only, so skip registration/source sync/publication. No agents.
- Next: finish/regress current room/profile code, improve server action/resume/rate
  limits as needed, then approved communication (chat/block/report + LiveKit), test
  ads/caps, local web Admin roles/scoping/audit (remaining policy gates explicit),
  real service/device tests where environment permits, final coverage report.
- See LOCAL_SERVICES.md for honest run/configuration and integration limitations.

## Older checkpoint (historical; current statements above take precedence)

Owner source: OWNER_INSTRUCTIONS_2026-11-20.md. Current date 21 November 2026,
Asia/Karachi. Work is ongoing; this is not a completion report.

## Completed/verified milestones

- Existing 60 tests were preserved and an intermediate full **89-test** run passed
  after implementing 3/4-player Individual. New tests: individual_multiplayer_test
  (13), individual_flow_test (16). Initial enlarged-text Start timing fixed in the
  new fixture by settling text entry and revealing the full button.
- Sathi core and UI added; **35 focused tests passed** across sathi_rules_test (19),
  sathi_flow_test (3) and ai_rules_test (13). That includes deterministic complete
  Individual simulations at 2/3/4 seats for Easy/Medium/Hard, Sathi pair break on
  safe/ordinary cells, arrival ownership, consumed unlock six, same-batch help,
  later-bonus cancellation preserving an already committed unlock, team victory.
- Snapshot codec/store/Resume added; snapshot_test **5 passed** using compiler temp
  on D:. Persistence includes phase/pending values, completed movement, serialization,
  validation, backup recovery. Native plugin/device behavior remains to verify.
- Supabase 2.18.3 and shared_preferences 2.5.6 pinned after checking official package
  metadata. Compatible with installed Flutter 3.50 / Dart 3.14; original dependencies
  retained. Added 61 transitive packages, no blanket upgrade.

## Current code

- Engine: MatchMode Individual/Sathi; 2–4 occupied seats; clockwise turns; finish
  rankings; separate scheduled roller/movementOwner; arrival map; provisional
  unlockingRollId; committed assistanceUnlocked on PlayerState; winningTeam.
- AI: LudoAi pure legal choice, Easy/Medium/Hard; UI timers pause for lifecycle/
  covered routes; Human/AI setup and difficulty; Vs Computer enabled. Sathi rejects AI.
- UI: setup count/mode, round four-Home profiles, one die, team results, optional
  Resume, state-save callbacks. Protected-pair marker and exhaustive Sathi device/layout
  checks still need finishing. Rules text updated for implemented custom rules.
- Auth: account_gateway.dart + account_screen.dart, main initializes only when
  SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY configured. Rejects secret/service-role
  keys. Email/password/register/reset/new-password and Android recovery URI added.
  Auth is unconfigured by default; no external auth verification claimed.
- MatchCodec uses current ruleset `owner-2026-11-21-offline-v3`. New draw/forfeit
  decisions below are not implemented yet; revise schema/ruleset consistently.

## Newly received owner approvals to record/implement

OD-36..40 already recorded in APPROVED_DECISIONS.md.

Further exact replies on 21 November:

- G-PROFILE: **Approve this SRS profile baseline** (username 3–24; JPEG/PNG/WebP <=2MB;
  square crop; EXIF removal; private originals and approved room thumbnails).
- G-FORFEIT: **Approve these outcomes and timeout behavior** (Sathi team loss;
  Individual removes forfeiter tokens; remaining continue/last active wins; 30s
  cancels current unconsumed batch and ends scheduled turn, completed moves stay).
- Chat/ad policy: **Approve these chat limits and ad caps** (280 chars/no links/2s;
  explicit post-result exit only, max once per 2 matches and 5min; official test ads).
- Permanent no-possible-move endgame: **End as DRAW when no remaining player can ever move**.
- Individual forfeits: **Approve lowest remaining place for each forfeiter**;
  previous finish ranks fixed, first forfeiter last, subsequent forfeits lowest open.

Production privacy/age/retention, paid resources, production data and deployment
remain unauthorized. Owner Admin and Moderator are the two SRS §16 roles; don't
invent a third role from the owner's wording "Owner, Admin and Moderator".

## Android/environment progress and limitations

- C: had 1.9GB free, D: ~49.7GB. Installed exact NDK 28.2.13676358 **on D:** at
  D:\LudoProject\android-sdk-local\ndk\28.2.13676358. Official Google ZIP, 748118221
  bytes, SHA1 086bba43ff2f5eb0e387b15c8278bb4e0d89ba1d verified; generated ranged
  helper build/development-review/download_ndk.py completed via installed `py -3`.
- Added SDK junction C:\android\ndk\28.2.13676358 -> D: NDK. Existing C: SDK was
  not moved. Flutter now passes installedNdkVersions=28.2.13676358; old blocker fixed.
- A first build failed because Flutter pre-detection ignored a custom ndkPath;
  removed that unnecessary Gradle override. android/app/build.gradle.kts should
  match its original content; only AndroidManifest now changed for auth internet/deep link.
- A later build got past NDK and installed required Android Platform 36 rev2,
  but failed GeneratedPluginRegistrant classes because dependencies changed while
  it was in flight. Retry with settled dependency graph. No APK yet.
- C: subsequently filled during Gradle/plugin/test compilation. Failed compiler
  checks are environmental failures, not passes. Do not delete user files or move
  existing SDK/cache without authorized scope.
- Tool wrapper `tool/dev.ps1` sets TEMP/TMP/PUB_CACHE/GRADLE_USER_HOME under workspace
  build/dev-cache on D: (process-only), then runs Flutter. New pub cache uses
  per-package junctions to existing C: packages; hosted-hashes copied. New packages
  can download to D:. Pinned Gradle9.3.1 and modules-2 are being copied (not moved)
  from C: into D: cache; source cache/SDK preserved. Never copy credential properties.
- Long-running tool sessions at this checkpoint: 63209 copying Gradle distribution/
  modules; 3971 `tool/dev.ps1 pub get`; 2218 inspection command. Poll via write_stdin.
- C: original failed temp directories exactly flutter_tools.a0add1f8 and
  flutter_tools.b08c352e were archived under build/development-review/temp-archive
  with verified absolute paths. No broad temp cleanup. C: still showed zero free.
- Last clean analyzer was before later code; later analyze showed only brace lints,
  then `dart fix --apply --code=curly_braces_in_flow_control_structures` applied them.
  Must rerun analyze/full tests after latest code with D: temp.
- Docker CLI exists; `docker version` fails because dockerDesktopLinuxEngine pipe
  is absent. Don't claim local Supabase integration ran. Node and Python3.14.5 exist;
  Deno/Supabase CLI not on PATH. No real-device test, deployment, push, paid service.

## Next work

1. Stabilize D: tool caches and final regression. Finish draw/forfeit state/rules/tests
   and Sathi marker/UI/full-game coverage. Record all new approvals.
2. Finish validated save/resume cases (terminal, Sathi, error handling), auth tests,
   approved profile editing/photo sanitization; unconfigured services stay honest.
3. Implement approved Supabase private-room/authority adapters and local server/RLS
   code. Suggested single-source authority: compile pure Dart engine to JS with
   dart:js_interop for Supabase Edge Functions; avoid a divergent handwritten TS engine.
   This is a plan, not implemented yet.
4. LiveKit audio-only, test ads/caps, role-secured separate web Admin; no credentials
   in source, no production/deploy. Docker/credentials/device availability must be
   reported as integration blockers, never as working networking.
5. Android debug APK with final graph; requirement-to-file/test coverage report,
   updated screenshots. Don't mark full app complete prematurely.
