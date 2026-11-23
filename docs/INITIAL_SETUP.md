# Initial setup review and implementation plan

Review date: 19 November 2026 (Asia/Karachi).

This report covers the owner's initial setup task only. It records findings and a proposed implementation structure; it does not approve any SRS baseline, provider, dependency, gameplay rule or implementation stage.

## Sources and authority

Read the complete canonical [Master SRS v1.6](../../requirements/GotiRaaj_Master_SRS_v1.6_FOR_SIGNOFF.md), [Owner Approval Sheet](../../requirements/OWNER_APPROVAL_SHEET_v1.6.md), and [package README](../../requirements/README_START_HERE.md). Inspected the coordinate JSON, all 26 PNG references (including historical alternatives), and all seven diagram DOT sources and corresponding images. The supplied PDF is the formatted companion; the Markdown is canonical.

Status labels retain their SRS meanings: **C** = owner-confirmed requirement; **B** = proposed baseline; **G** = pending decision gate. Confirmed requirements do not themselves authorize implementation. The approval sheet's Stage A decisions and later gate decisions are blank. The owner's current instruction authorizes inspection, planning, a bootstrap only if missing, and analysis.

Visual precedence for later approved UI work:

| Source under `requirements/assets/` | Authority |
|---|---|
| `approved_ui_concept_03.png` | Selected **Prototype #2**, despite the historical filename; Welcome/hub identity and navy/ivory/gold direction |
| `ui_gotiraaj_flat_ring_tokens_v2.png` and `user_selected_flat_ring_token_shape.png` | Latest in-match composition and flat gold-rim colored ring counters, approximately 65-75% of a cell width |
| `ludo_board_v1.json`, `ui_board_exact_15x15_v1_4.png` and its SVG, `rule_exact_star_map_reference.png` | Coordinate reference; fixture acceptance remains G-RULE |
| Exact dual-view references | Shared die position and persistent remote mic status; their old token art is superseded |
| Sheets A/B/C, colorful turn views, original owner images and older token variants | Supporting history and screen/state examples, with written requirements and later corrections taking precedence |
| `admin_panel_web_ui_review.png` | Proposed Admin appearance only; no operational approval |

The original Prototype #2 art contains an oversized Sathi entry, older profile cards and older pieces. Written FR-004/UI-03 requires four primary mode choices and optional Sathi; FR-033/065 and VIS-C-02/03 require round profiles and the latest ring counters. Do not copy superseded details. Decorative token counts and board cells are not game-state or geometry evidence.

## Existing project and setup

| Area | Finding |
|---|---|
| Roots | Project `D:\LudoProject`; Flutter app `D:\LudoProject\mobile`; requirements `D:\LudoProject\requirements` |
| Entry point | `lib/main.dart` already calls `runApp(const MainApp())`; `MaterialApp` shows `Hello World!` in a scaffold |
| Existing behavior | Minimal bootstrap only; no gameplay, rules engine, account, network or Admin implementation found |
| SDK requested by owner | Flutter **3.47.5**, Dart **3.13.4** |
| SDK actually resolved | Both PATH commands resolve to `C:\src\flutter\bin`; live commands report Flutter **3.50.0 stable**, Dart **3.14.0** |
| SDK cross-check | `.dart_tool/package_config.json`, Flutter cache metadata, Android `local.properties` and IDE Dart SDK path also point to `C:\src\flutter` |
| Dart constraint | `pubspec.yaml` uses `^3.13.4`; this is a compatible range, not an exact SDK pin |
| Dependencies | Existing direct `material_ui: ^1.11.1`; existing `flutter_test` and `flutter_lints: ^6.0.0`; lockfile present; main imports `material_ui` |
| Flame | Confirmed future stack component, currently absent; no package added or version selected |
| Platforms | Android scaffold only; no iOS project currently present; no platform generated in this task |
| Android configuration | Namespace/application ID `com.example.ludo_mobile`; label `ludo_mobile`; release currently uses template debug signing; unchanged |
| Static analysis | Flutter lints enabled; `build/**` and `android/**` excluded by existing analyzer configuration |
| Tests and assets | No `test/` or `integration_test/`; no bundled app asset directory or asset declarations; references remain in requirements |
| Version control | `git status` reports that the current project is not a Git repository; no repository initialized |
| Local instructions | No applicable `AGENTS.md` found in the project tree or checked ancestor paths |

The bootstrap is present, so **no Dart code, dependency, platform or analyzer configuration change is needed**. Leave the existing import and dependency intact. The SDK discrepancy is an environment finding; this review does not upgrade, downgrade or certify compatibility with the requested older SDK pair.

## Confirmed requirements to preserve later

- Flutter + Dart + Flame for Android/iOS; separate web Admin is in project scope, with details pending.
- Guest offline play; signed-in online play by friends/code/link/random; Individual supports explicitly selected Human/AI seats with 2-4 total seats. Exact compositions still have pending details.
- Sathi is optional and requires exactly four humans, online or same-phone offline. No AI teammate or opponent.
- Four token identities per participant. Personal opponent capture unlocks that participant's Home only; teammate credit is never shared and teammates never capture one another (FR-022..025, GR-19).
- Protected Sathi pairs coexist with enemies; separation can auto-capture an exposed partner even on a safe square, credits the enemy, and grants no off-turn bonus. Both partners must finish their own four tokens to win (SR-01..11).
- Individual first finisher is ranked and remaining seats continue; four-seat last place is Loser. Exact last-seat finalization and two/three-seat wording remain G-PLACEMENT.
- Round Home-adjacent portraits, names below, one die beside the globally active seat on every client. Local Mic/Chat/Speaker below local name only; remote human mic badges remain visible independently of the die (FR-033, FR-037, FR-054, FR-065).
- Shared side-opening chat with Close X and preserved game/draft state. Offline modes have no online chat/voice; AI has neither identity (FR-035..036, FR-055..056, FR-066).
- Selected Prototype #2 and latest flat gold-ring tokens; no extra features or rule variants.

## Pending decisions and discrepancies

These are recorded for later stage preparation. This setup task does not request or assume their approval.

| Gates | Decisions still required |
|---|---|
| **Before Stage A: G-RULE** | Exact JSON fixture and traditional GR-01..18,20..22 baseline, including sixes, capture bonuses, exact finishing and placements |
| **Before Stage A: G-STACK / G-PLACEMENT** | Multi-token pair overlap, exposed captures, competing enemy credit, last unfinished seat handling and 2/3-seat result labels |
| **Before Stage A: scope authorization** | Explicit written permission for the standalone pure Dart deterministic engine and tests only; all four Owner Approval Sheet B decisions remain blank |
| G-UI / G-HCI | Complete UI-00..22 Figma frames/states, exact colors/dimensions, and unambiguous token selection at 320dp with accessible alternatives; a roughly 21dp cell cannot be assumed to provide a 44dp target |
| G-PLAYER / G-TIME / G-FORFEIT | Exact seat compositions, online minimum humans, turn/reconnect timers, abandonment and forfeit outcomes |
| G-TECH / G-BACKEND / G-DEPENDENCY | Hosting, match authority, database and approved compatible package versions/ADR; resolve requested versus active Flutter/Dart versions before dependency work |
| G-AUTH / G-PROFILE | Authentication methods, username validation, image type/size/cropping/moderation and upload access |
| G-VOICE / G-CHAT | Providers, budgets, permissions, limits, block/report effects and reconnect behavior |
| G-ADS | Provider, placement, cap, consent and reporting; proposed post-result frequency is not approved |
| G-ADMIN | Separate web framework, roles, permissions, moderation actions, audit and financial access; no Admin code authorized |
| G-PRIVACY / G-POLICY | Age/consent, terms, moderation, deletion and retention; G-POLICY is also used in SRS prose |
| G-NAME / G-LOCALIZATION / G-IOS / G-PLAN | Public name, languages, iOS build/signing ownership, delivery resources and budget |

Specific contradictions to resolve without modifying the requirements package:

1. **Home junction without a personal capture (G-RULE / GR-19):** Section 3.3 says exclude the crossing move and use other pieces or pass. Section 8 and JSON `withoutPersonalKillContinueOuterLaps: true` permit another outer lap. Preserve the confirmed Home lock, but obtain an explicit answer on outer-lap movement before engine implementation (AT-14).
2. **Home-lane endpoints (G-RULE):** Section 8's summary table describes six coordinates, e.g. Red columns 1 through 6. The JSON and detailed geometry specify five lane cells, Red columns 1 through 5, with the 3x3 center separate. The same endpoint mismatch affects all colors. The JSON has five cells per lane; flag the table correction for signoff (AT-70).
3. **Minimum online humans (G-PLAYER):** Section 4.9 discusses a proposed minimum of two authenticated humans, whereas Section 14's G-PLAYER baseline proposes at least one. Both remain proposals; no seat policy selected (AT-44/45 and future exact-composition cases).
4. **Simplified diagrams:** The match-state drawing omits continued placement and some six/no-move branches; the components DOT has a reversed-looking Realtime delivery arrow (`dir=back`). Use written requirements when preparing detailed contracts; do not derive turn/result or transport behavior from these schematic arrows.

## Proposed implementation structure

Adapt SRS Section 6.3 to the existing `mobile/` root. Do not relocate the project into a new `app/` or rename it. The paths below are **planned only**; create modules when their stage is authorized and actually needs them.

```text
mobile/
  lib/
    main.dart                         # existing bootstrap; preserve now
    app/                              # later app root, routing and approved theme
    core/
      rules/                          # pure Dart fixture/state/actions/transitions/events
      models/                         # approved shared client models, separate from rule authority
    features/
      welcome/  game_modes/           # approved entry and setup
      ai_match/  same_phone/          # local AI, seats, offline handoff
      game_board/  results/           # Flame rendering and Flutter overlays
      auth/  profile/                 # later account and optional photo UI
      rooms/  matchmaking/            # later online setup and synchronization
      chat_voice/  settings/          # later approved communication/help/preferences
    services/                         # approved platform/storage/network/audio/ad adapters
  test/
    core/rules/  fixtures/             # rule tables, invariants, deterministic replays
    features/                         # widget, semantics and visual tests by approved stage
  integration_test/                   # later offline/device/service scenarios
  assets/                             # only approved runtime assets when needed
  docs/
    INITIAL_SETUP.md                   # this review, created now
    ADR.md                            # later explicit decisions, versions and authority
    TEST_MATRIX.md                    # later per-requirement execution evidence
```

Future `backend/` and `web_admin/` would be separate project components under `D:\LudoProject`, only after their approvals and appropriate write authorization. They are not created by this task.

Rules boundary: a pure deterministic function of state plus accepted action yields state, ordered events and legal next actions. No Flutter/Flame imports, network, storage, animation or provider calls inside the rules module. Renderers consume state; online adapters send intents and display committed authority events. Do not choose a new state-management/routing package during setup.

## Implementation order and requirement-to-test mapping

Stage letters below follow the final SRS Section 20/Owner Approval Sheet. Earlier Sections 1.7/12 group work differently; their groupings do not grant additional scope. Every stage requires its own written scope approval and exit evidence. All tests below are **future plans**, not passing results from this task.

| Stage and proposed files | Requirement coverage | Verification after authorization |
|---|---|---|
| A: `core/rules/board_fixture.dart`, `match_state.dart`, `rule_action.dart`, `rule_event.dart`, `rules_engine.dart`; matching `test/core/rules/` and frozen fixtures | GR-01..22, SR-01..11; FR-006,019..031,046,058,064 rule semantics; VIS-C-04 | AT-14..26, AT-36, AT-53..54, AT-66, AT-70; table tests for every GR/SR; repeatable replay, token conservation, permanent personal kill, no teammate capture, exact finish, approved placement edge cases |
| B: `app/`, `features/welcome/`, `game_modes/`, `settings/` entry/help UI | FR-001,004,044,049; UI-00..01,03..06,14,20; VIS-C-01 | VIS-01; guest/hub navigation, optional Sathi, exact seat editor; relevant AT-01,12,41..43,56..58; help reflects approved rules only |
| B: `features/ai_match/`, `same_phone/`; local-only services | FR-002,005,007..009,032,040,050..052,056,061..062 | AT-01..03,12,41..43,51,56..57; exact 2/3/4 seats, only legal AI moves, deterministic seeds where relevant, offline snapshots/handoff and no network/audio requests; AI tiers and save policy require approval |
| B: `features/game_board/` Flame renderer and Flutter avatar/die/token overlays; approved assets; `features/results/` | FR-022..034,041,060,069..070; UI-10,13,19,22; VIS-C-02..04 | AT-07..08,14..25,33..35,48,53..54,61..62,66..70; VIS-02..07,10..12; 320/360/390/430dp goldens, four token IDs per occupied seat, no sphere/pawn, exact fixture geometry, approved narrow-touch method |
| C: `features/auth/`, `profile/`; identity/storage adapters | FR-003,045,048,053,060,063; UI-02,15,21 | AT-02,05,38,40,46..47,58..59; auth errors/session recovery, optional photo, fallback, ownership, validation and approved privacy policy |
| C: `features/rooms/`, `matchmaking/`; approved server authority and online adapters | FR-010..021,039,046..047,051..052,057,059,061; UI-07..09,17,20 | AT-04..13,30,32,37..39,44..45,48,52,55,57..58; exact seats, invited team retention, server dice/bots, duplicate/stale/forged requests, reconnect and approved forfeit policy; cross-language state fixtures if required |
| D: `features/chat_voice/` and online board ownership overlays; approved safety adapters | FR-035..038,054..056,065..066; UI-11..12,16 | AT-27..29,49..51,60,63..65; VIS-08..09; all 4 viewers x 4 rollers, persistent remote mic, self-only controls, simultaneous voice, denied permission, draft retention and no drawer tap-through |
| E: ad adapter, result exit, approved settings/error states | FR-042..043,047..048,067..068; UI-14,18 | AT-31,35,40; approved caps/consent, no-fill and failures, no active-match interruption, estimate freshness and honest unavailable values |
| F: separate `web_admin/` and approved privileged operations | ADM-FR-001..030, ADM-NFR-01..12; ADM-UI-00..10 | AT-ADM-01..20; server role enforcement, no dice/token/result writes, scoped evidence, idempotency, revocation, audit and honest revenue states |
| Each relevant stage: unit/widget/integration/semantics/device checks | NFR-01..30, UI-HCI-01..14, VIS-01..12, UI-00..22 | Determinism, fairness, offline isolation, security, latency/recovery, 44dp strategy, contrast, scaled text, reduced motion and device evidence; only claim measured targets actually executed |

For Stage A, create no UI, API, AI heuristics, provider integration, cloud database or Admin files. Prepare approved rule examples and expected canonical states before implementation. Test runner/dependency selection is subject to G-DEPENDENCY. Add explicit junction and lane-endpoint cases only after the discrepancies are resolved. Before any later stage, expand this mapping into one execution record per applicable requirement and state; no grouped row is itself acceptance evidence.

## Validation and changes for this setup task

| Check | Result |
|---|---|
| `flutter --version` | Flutter 3.50.0 stable, revision `ab2912035e`; differs from requested 3.47.5 |
| `dart --version` | Dart 3.14.0; differs from requested 3.13.4 |
| `flutter doctor --verbose` | Flutter and Android toolchain pass; Android SDK 37.0.0 and accepted licenses. One issue: Visual Studio absent for Windows desktop; outside mobile target scope |
| `flutter analyze --no-pub` | **PASS: No issues found** (exit 0). Uses existing resolved dependencies and avoids package updates |
| Read-only coordinate check | **PASS:** 52 outer coordinates, 20 lane cells, 225 unique partition cells including yards/center, zero overlaps; five lane cells/color and home entry 50 outer steps after each start; eight safe indices, four stars |
| Unit/widget/integration tests | Not run: no test suite exists and no application code changed; gameplay acceptance tests await approved implementation |
| Android build/run | Not performed, as instructed |

The initial sandboxed Flutter launcher could not complete with restricted access to its external SDK cache. It was stopped, and SDK checks/analysis completed with the required cache access. No SDK installation, dependency resolution/update, provider setup, Android build or app launch was performed.

Changes: **added only `docs/INITIAL_SETUP.md`**. Existing application source, dependencies, lockfile, analyzer settings, Android files and requirement originals remain unchanged. Flutter may maintain generated tool caches during verification. No gameplay rules, online feature or Admin panel was implemented. The next implementation stage remains unapproved; resolve its listed gates and contradictions before starting it.
