# First playable offline slice

Authority: [APPROVED_DECISIONS.md](APPROVED_DECISIONS.md), OD-01..19 and OD-35, plus the owner's explicit development instruction. This delivers two-human Same Phone Individual with Red and Yellow. It is not the complete Ludo product.

## Implemented behavior

| Behavior | Requirement / owner decision | Evidence |
|---|---|---|
| Two seats, Red/Yellow, four yard tokens each; uniformly selected starter, then fixed occupied clockwise order | OD-04,35; GR-01..03 | Both bounded starter outcomes tested; handoffs in UI and deterministic full match |
| Pure immutable deterministic transitions, typed phases, version check, ordered events and injectable accepted dice | OD-09..12,33; NFR-01,02,21,22 | Repeat replay yields byte-equivalent JSON; invalid/stale/wrong-actor actions do not mutate input |
| Roll whole batch before moving, six extra rolls, choose pending number and own token; no split or voluntary skipping | OD-05,09,10; GR-02..06 | `[6,1]` from yard; different-token allocation and reordered results; controls disabled during rolling |
| Three consecutive sixes cancel only current unconsumed batch and remaining entitlements; non-six/new batch reset; previous movement/capture/finish batches remain | OD-11,12; R-01 | Initial/bonus cancellation, multiple-entitlement reset and prior-capture preservation tests |
| Locked Home junction, no extra outer lap, exact finish, no overshoot/truncated moves; individual personal kill persists after being captured | OD-06,07; GR-12..14,19 | Junction and overshoot cases, permanent kill eligibility, immutable four-token state |
| Exact landing capture of all exposed victims, safe immunity, same-owner sharing without blockade; no passing capture | OD-08,13,17; GR-07..11 | Safe start/star, passing, multi-victim and own-stack tests |
| One capture bonus per movement and one finish bonus per token, independent of six chain; complete earned bonus rolling batch before moving; new bonus chains | OD-13..16 | Multiple finishes/entitlements, bonus sixes, capture chains, no double award |
| First 4/4 winner and immediate remaining LOSER, without fake token finishing/kill; terminal match stops play | OD-18,19 | Engine terminal test and UI winner/LOSER -> Play Again |
| Prototype #2 entry/hub/setup hierarchy, navy/ivory/gold shell, exact vivid 15x15 board, flat gold-ring counters, round profiles/names and sole current die | OD-02,03; VIS-C-01..04; UI-01,03,04,10,13,19 | Flutter/Flame renderer; reference review; square-board/layout checks at 320/360/390/430dp and 100%/200% text |
| Number and individually labelled token buttons at least 44dp; each stacked token remains independently selectable; legal outlines and state labels | G-HCI implementation for authorized slice; NFR-13..16 | UI tests check target sizes, disable illegal choices and preserve state around Rules/leave cancellation |

The board uses fixed coordinate geometry transcribed from the approved fixture. A frozen source copy is in `test/fixtures/ludo_board_v1.json`; tests check the 52 outer cells, lanes, starts, safes and complete 225-cell partition. That fixture's historical `withoutPersonalKillContinueOuterLaps` field is intentionally **not used** as executable policy; OD-07 overrides it. Original requirements assets remain unchanged.

Production uses Dart `Random.secure().nextInt(2)` for the starter and `nextInt(6)+1` for dice. Tests supply deterministic draws/results; they do not use statistical chance assertions. The engine imports neither Flutter nor Flame. The existing `flutter_test` runner executes both pure-rule and widget tests without adding a test package.

## Playing this slice

Choose **Play as Guest -> Same Phone**, optionally enter local Red/Yellow names, and select **Start Game**. Tap the sole die beside the active round profile until rolling completes. Choose an enabled pending number, then its legal R1..R4/Y1..Y4 token button. Repeat until the batch is consumed. Earned bonus rolls remain with that player. At turn end, pass the phone and select **Ready to roll**. Results offer **Play Again** and **Home**. Rules and confirmed leave are available.

Dice-result/token buttons are required by the approved deferred-number flow; they provide unambiguous selection rather than overlapping invisible board hitboxes. Numbered flat counters match the R1..R4/Y1..Y4 selectors, including the SRS's ID-bearing-piece requirement. Safe symbols remain inside their original cells and move to a visible part of an occupied cell; no extra safe squares are created. Token clusters shrink to fit the occupied cell. Unoccupied Green/Blue yards contain no game tokens or fake participants.

## Dependency decision

Added exact `flame: 1.38.2` for the already-approved Flame board renderer. The prior project had no Flame dependency; adding it is necessary to use the approved client stack. Its published package requires Dart >=3.11.0 <4.0.0 / Flutter >=3.41.0, compatible with installed Dart 3.14.0 / Flutter 3.50.0. Resolution added only Flame and its `ordered_set 8.0.1` dependency. No existing Dart dependency or Flutter/Dart SDK was upgraded. The separately required AGP compatibility patch is recorded below. Source: [Flame package and API documentation](https://pub.dev/packages/flame/versions/1.38.2).

## Verification

Android build compatibility adjustment: the installed Flutter 3.50.0 plugin rejected the existing Android Gradle Plugin 9.1.0 with an explicit minimum requirement of **9.1.1**. Updated only that AGP patch in `android/settings.gradle.kts`, under the owner's demonstrated-need exception. Flutter/Dart, Kotlin, Gradle wrapper 9.3.1, application ID and signing remain unchanged. This is a toolchain compatibility correction, not a gameplay decision or general dependency upgrade.

- `flutter analyze --no-pub`: passed with no issues on the implementation.
- `flutter test --no-pub --reporter expanded`: **40 passed** (26 rules/geometry tests and 14 UI/navigation/layout tests), including a deterministic complete match starting in the yards and two rapid/stale-tap regression cases. An earlier 38-test run with readable visual capture also passed.
- Optional visual capture uses `flutter test --no-pub test/offline_flow_test.dart --plain-name "board and controls fit 390.0dp, text 1.0x" --dart-define=CAPTURE_REVIEW=true`. It loads the installed SDK's Roboto/Material Icons for a readable review image, and writes only `build/review/gameplay.png`; no font asset/dependency is added to the app. Ordinary tests have no external-font or screenshot-writing requirement.
- Android debug build: **BLOCKED by the local Android toolchain**, not verified as passing. After fixing the AGP minimum-version error, `flutter build apk --debug --no-pub` exits 1 because NDK **28.2.13676358** is absent and the installed `sdkmanager` compatibility wrapper fails to provision it (`Package ndk not found`, `Package 28.2.13676358 not found`). Final failure: `Android sdkmanager did not install NDK 28.2.13676358 into C:\android.` No APK was produced. The new Android CLI catalog lists the exact package as `ndk/28.2.13676358`; install that pinned component into an SDK location with sufficient space before repeating the build. C: had approximately 2.4GB free during the check; no broader SDK relocation or unrelated disk cleanup was performed. The build output is retained in `build/android-debug-build.log`.
- The original Gradle distribution download stalled. The same configured **9.3.1** distribution was fetched from official Gradle/GitHub sources and its SHA-256 verified against the official checksum: `17f277867f6914d61b1aa02efab1ba7bb439ad652ca485cd8ca6842fccec6e43`. No Gradle wrapper version change or build-validation bypass was used.
- No physical-device/emulator play session has been claimed. No release build, signing change, online service, Admin implementation, push or deployment.

## Remaining work

Not implemented in this slice: three/four-player Individual and continued multi-place ranking; Sathi protection, pair-break attribution and finished-player assistance; offline AI and Human+AI setups; snapshot persistence/resume; online private rooms/reconnect/forfeit, authentication/profile uploads; chat/voice, ads, Admin; full audio/haptics/motion/settings and full screen-state/accessibility acceptance. Vs Computer, With Friends and Sign In remain unavailable, rather than pretending to connect. Public Random Match is omitted according to the newer private-only online decision. Previously approved future scope remains recorded.

No unresolved first-slice gameplay decision was defaulted silently. The later Sathi/online questions in the decision record remain later-stage work. This slice's functional/layout checks and visual review do not constitute final owner visual signoff or complete device/accessibility certification.

## Changed files

Modified:

- `docs/APPROVED_DECISIONS.md`: OD-35 and resolved B-01, keeping historical decisions.
- `lib/main.dart`: launches the playable app; preserves the public `MainApp` entry.
- `pubspec.yaml`, `pubspec.lock`: pinned Flame and its required transitive dependency.
- `android/settings.gradle.kts`: AGP 9.1.0 -> 9.1.1, the minimum required by the installed Flutter toolchain (recorded build failure above).
- `README.md`: how to run this slice and locate its scope/test evidence.

Added:

- `lib/app/ludo_app.dart`: theme and approved entry/hub/setup/rules flow.
- `lib/core/rules/board_geometry.dart`: exact coordinate data.
- `lib/core/rules/match_state.dart`: immutable rules state and events.
- `lib/core/rules/rules_engine.dart`: pure deterministic Individual transitions.
- `lib/features/game_board/board_view.dart`: Flame board and ring-token rendering.
- `lib/features/game_board/game_screen.dart`: state-driven play/handoff/results UI.
- `test/fixtures/ludo_board_v1.json`: frozen reference fixture for geometry tests.
- `test/rules_engine_test.dart`: rule, replay, starter, invariant and full-match checks.
- `test/offline_flow_test.dart`: navigation, move selection, terminal flow and responsive checks.
- `docs/OFFLINE_SLICE.md`: this implementation/test/change report.

Generated files under `build/`, `.dart_tool/`, Android/SDK/Gradle caches, and `android/build/reports/problems/problems-report.html` are verification artifacts. Historical setup/source instructions, canonical SRS/approval sheet, reference assets, and Android sources apart from the required AGP patch remain unchanged. Build-generated `android/local.properties` mode/version entries were removed after the check, restoring the original SDK-location fields. Final resumed verification on 20 November 2026 (Asia/Karachi) again passed analysis and all 40 tests; the original owner decisions and approval date remain 19 November.
