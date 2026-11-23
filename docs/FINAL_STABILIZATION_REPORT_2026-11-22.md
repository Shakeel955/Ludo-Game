# Final development and stabilization report — 22 November 2026

**Status:** development verification only; this is not release sign-off. The
game and services are not production-ready, and this report does not claim that
the whole SRS has been completed.

## Phase 1 — Android build

- Reconciled the local toolchain to approved **OD-01: Flutter 3.50.0 / Dart
  3.14.0**. The project wrapper rejects other versions. The earlier 3.47.5
  checkpoint is historical and is superseded by this verification.
- Kept `GRADLE_USER_HOME`, pub cache, Flutter writable overlay, Android user
  configuration and AVD configuration under `build/dev-cache` on D:. The global
  Gradle cache and existing signing keys were not relocated or copied.
- The D: Android SDK has NDK **28.2.13676358** and Android platforms 35, 36 and
  37. Native plugin builds completed against this SDK.
- The previous Gradle `The settings are not yet available for build` exception
  did not recur on OD-01. The current verbose build evaluated Gradle settings and
  completed. This establishes a working build path; it does not isolate the
  underlying cause of the earlier version's exception.
- `tool/dev.ps1 build apk --debug --verbose` **passed** with Gradle 9.3.1,
  AGP 9.1.1 and JDK 25. APK: `build/app/outputs/flutter-apk/app-debug.apk`
  (252,828,744 bytes; SHA-256
  `64A241F5A80E62D40251110C9CA594FC3A3EF24F8EC0010CFE8864BF8CC23252`). APK
  install and launch status is recorded in this report after device
  verification.
- Build warnings note upcoming Flutter compatibility limits for the current
  Gradle/AGP/Kotlin toolchain and legacy Android/Kotlin DSL settings. They did
  not fail this debug build; no version was changed without need.

## Phase 2 — code audit and local verification

The audit compared the source and tests with Master SRS v1.6 and the additive
owner decisions. The local implementation contains the following areas:

- **Gameplay:** Individual for 2–4 seats, four-human Sathi, Same Phone,
  Human/AI Individual, Easy/Medium/Hard AI, deterministic injected dice,
  equal-probability starter selection, fixed clockwise turns, deferred rolling
  batches, selectable result order, legal movement, captures, safe cells,
  exact Home entry, personal-kill credit, Sathi protection/assistance, bonuses,
  three-six cancellation, finished placements, approved forfeit handling and
  permanent deadlock draw. A pure Dart transition engine is also compiled for
  server use.
- **Board/UI:** Prototype #2 direction, approved 15×15 geometry, flat gold-ring
  tokens, player areas, dice and result screens are implemented. Widget tests
  exercise 320, 360, 390, 430 and 1280 pixel layouts, including short heights,
  enlarged text and safe areas.
- **Accounts/profile:** Guest and email/password flows, profile names, optional
  photo validation/cropping/metadata removal, private photo states and fallback
  initials are implemented. Account/data deletion is not implemented because
  the required production privacy/deletion policy is pending.
- **Online/service source:** Private rooms, Supabase-backed authentication and
  database operations, server-authoritative game actions, room resume/reconnect
  state, chat, report/block, LiveKit token issuance, timer worker and Admin Edge
  operations exist as local source. The API endpoints and SQL are not deployed.
- **Ads:** Development builds use Google's official test ad IDs. The persisted
  post-result cap is implemented. Production ad inventory and earnings data
  are not connected.
- **Admin:** The web console is a **loopback-only local development preview**,
  not a deployed production Admin panel. It has Owner Admin/Moderator scoping,
  report and photo review, read-only match records, audit access and honest
  unavailable data states. Warning/restriction/suspension and staff-role
  mutation controls remain unavailable pending policy/reauthentication gates.

### Explicit SRS gaps found

- **FR-043 / UI-14:** Rules/help is available, but a persistent Settings screen
  for sound, music, vibration, reduced motion and microphone preferences is not
  implemented.
- **FR-045 / UI-15 and FR-048:** Account/data deletion and production age,
  consent, retention and privacy disclosures are not implemented; these depend
  on the still-pending owner privacy policy.
- **FR-068 / ADM-FR-004, 016–018:** Test ads are present, but there is no
  authorized provider/aggregation feed for real impression or estimated
  earnings reporting. The Admin console displays unavailable data rather than
  fabricated metrics.
- **ADM-FR-008, 014, 021:** Account sanctions and staff-role mutation are not
  exposed. Exact sanctions need the owner policy; role mutation still requires
  the specified protected reauthentication and confirmation workflow.
- **NFR and acceptance catalogue:** The local suite covers substantial rules,
  security and responsive behavior, but the entire SRS NFR/AT catalogue has not
  been executed or signed off. A real-device matrix, full Admin screen/state
  acceptance and live-service concurrency/reconnect tests remain outstanding.

### Verification executed

- `tool/dev.ps1 --version`: Flutter **3.50.0**, Dart **3.14.0**.
- `tool/dev.ps1 analyze --no-pub`: **passed**, no issues found.
- `tool/dev.ps1 test --no-pub --concurrency 2`: **160 passed**, 0 failed.
- Node server, photo, cross-runtime rules and PGlite migration/policy tests:
  **15 passed**, 0 failed. A multi-file `node --test` invocation was blocked by
  Windows `spawn EPERM`; each test file then passed individually.
- Deno Edge Function type check for profile, room, timers, communication and
  Admin: **passed**.
- Deno Edge security suite: **11 passed**, 0 failed.
- APK build: **passed**. Emulator/device install and launch: **not verified**
  unless updated below; no physical Android device was connected during audit.
- No full AT-01…AT-70, ADM-AT-01…20, NFR or external penetration-test pass is
  claimed based on these local tests.

### Files changed for this stabilization pass

- `tool/dev.ps1` — pin/enforce OD-01 and isolate writable Flutter, Gradle,
  Android-user and emulator data under the project cache on D:.
- `android/local.properties` — local Flutter/Android SDK build paths.
- `pubspec.lock` and `android/app/src/main/java/io/flutter/plugins/GeneratedPluginRegistrant.java`
  — Flutter's local dependency/plugin resolution output; direct dependencies
  and `pubspec.yaml` were not upgraded.
- `docs/LOCAL_SERVICES.md` — correct OD-01 and D:-cache setup instructions.
- `docs/IMPLEMENTATION_COVERAGE_2026-11-21.md` — marks the stale 3.47.5
  checkpoint superseded.
- `docs/DEVELOPMENT_CHECKPOINT.md` — labels its earlier 3.47.5 build failure
  historical and links to the current result.
- `docs/FINAL_STABILIZATION_REPORT_2026-11-22.md` — this audit, verification,
  coverage and owner-gate report.
- Generated delivery artifact: `build/app/outputs/flutter-apk/app-debug.apk`.

No gameplay rule, board geometry, UI source or gameplay engine code was changed
for this stabilization run; the clean analysis and rule/UI suites gave no
independently verified regression requiring such a change.

## Phase 3 — backend and services

Local integration source is present for Supabase Auth/SQL/Storage/Realtime,
authoritative private-room game actions, LiveKit audio, moderated chat and
Google test ads. Server-side tests exercise SQL policies and mocked Edge
boundaries. This is **implemented locally and locally tested**, not externally
integrated or production-verified. No project, production key, paid resource,
billing, migration, deployment or scheduler was activated. Online timeouts will
not run in a deployed room until the timer worker is configured and scheduled.

## Phase 4 — Admin

The local console and Edge role checks are present, with Node/Deno security tests
passing. It is not hosted or deployed. Moderation sanctions, role changes,
retention behavior and live provider metrics are not complete; unavailable
provider values remain explicitly unavailable.

## Phase 5 — validation boundary

Automated tests cover deterministic game rules, Individual/Sathi and AI
simulation, UI layouts, profile and ad policy, local persistence, room state,
server authority, chat limits, database policies, Admin access and signed
audio-only voice grants. They do not replace real-device checks or live service
integration. No physical-device Android tests, iOS build, live Supabase room,
scheduled timeout, real LiveKit call, production ad, privacy/legal review or
release security review has been completed.

## Owner decisions still required — consolidated

These are gates that local development cannot infer or silently approve:

1. **G-NAME:** final public product/store name and availability review. GotiRaaj
   remains a working label only.
2. **G-LOCALIZATION:** confirm first-release languages; the SRS English baseline
   is still a proposed baseline.
3. **G-PRIVACY:** approve age/content treatment, terms/community policy, consent,
   account/data deletion, and retention periods before production collection or
   deletion behavior is enabled.
4. **G-ADMIN policy:** exact warning/restriction/suspension durations, evidence,
   appeal/unblock and account-deactivation policy. The Owner Admin/Moderator
   role model is approved for local development; sanction details remain open.
5. **G-HCI/G-UI:** final 320dp touch-selection and accessibility approach and
   remaining clickable screen-state/Figma acceptance. Automated layout checks
   are evidence, not owner sign-off.
6. **G-IOS:** decide whether iOS delivery is required and approve Apple
   signing/build ownership. This Windows checkout has no configured iOS target.
7. **G-PLAN:** release resourcing/budget and hosted operational plan.

## Development setup

- Flutter/Dart: use `tool/dev.ps1 --version`, `tool/dev.ps1 analyze --no-pub`,
  `tool/dev.ps1 test --no-pub --concurrency 2`, and
  `tool/dev.ps1 build apk --debug` from `D:\LudoProject\mobile`.
- Backend checks (PowerShell): run each Node test file one at a time from the
  server folder. Deno's cache is project-local on D:.

  ```powershell
  Set-Location D:\LudoProject\mobile\server
  node --test test\admin_web.test.mjs
  node --test test\photos.test.mjs
  node --test test\rules_cross_runtime.test.mjs
  node --test test\database.test.mjs
  $env:DENO_DIR = 'D:\LudoProject\mobile\build\dev-cache\deno'
  .\node_modules\deno\deno.exe check ..\supabase\functions\profile\index.ts ..\supabase\functions\room\index.ts ..\supabase\functions\timers\index.ts ..\supabase\functions\communication\index.ts ..\supabase\functions\admin\index.ts
  .\node_modules\deno\deno.exe test --allow-env ..\supabase\functions\test\security_test.ts
  ```
- For a disposable development Supabase instance only, configure client
  `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; Edge runtime also needs
  `SUPABASE_SERVICE_ROLE_KEY`. The timer worker additionally requires a separate
  random `INTERNAL_JOB_TOKEN` and an approved scheduler. LiveKit development
  uses server-only `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`.
  Never put service secrets in the app or source control.
- The local Admin preview runs with `node admin/server.mjs` at
  `http://127.0.0.1:4040`; it requires the development Supabase configuration
  and an approved staff account for privileged data. This loopback process is
  not a deployed Admin service.
- Ads remain Google's official test ads in development. Do not enable paid or
  production services without separate approval.

Do not treat this stabilization checkpoint as whole-game completion or release
approval.
