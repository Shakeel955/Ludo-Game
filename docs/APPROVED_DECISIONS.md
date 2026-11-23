# Owner decisions and implementation authority

Record date: 19 November 2026 (Asia/Karachi).

This is an additive decision overlay on Master SRS v1.6. It preserves the original requirements and approval sheet; it does not edit, backdate or mark their blank fields. Later explicit owner decisions take precedence only for the subjects they actually address. Unrelated B/G proposals remain pending.

## Evidence and precedence

1. The complete original canonical [Master SRS v1.6](../../requirements/GotiRaaj_Master_SRS_v1.6_FOR_SIGNOFF.md), [Owner Approval Sheet](../../requirements/OWNER_APPROVAL_SHEET_v1.6.md), coordinate fixture and visual references remain the historical baseline.
2. [INITIAL_SETUP.md](INITIAL_SETUP.md) records the initial inspection and earlier open decisions. Its earlier 'no implementation authorized' statement describes that initial task, not the owner's subsequent authorization.
3. [OWNER_INSTRUCTIONS_2026-11-19.md](OWNER_INSTRUCTIONS_2026-11-19.md) is an exact local copy of the owner's supplied attachment, titled 'Ludo Project — Approved Requirements Consolidation & Development Instructions'. Its numbered sections are cited as **OI sections 1..10** below. Source and copy SHA-256 were verified identical.
4. Two explicit owner replies confirmed the dice reset/cancellation and pending-number discard rules. Their exact wording is preserved below. A subsequent explicit owner instruction resolved starter/colors and authorized the first playable offline slice, including an Android debug-build check (OD-35).

The assistant's earlier 32 recommendations were review suggestions, not blanket owner approvals. References in OI to 'previously approved' details are not permission to silently adopt every earlier recommendation. No additional authoritative decision record was found in the project.

The OD identifiers below are local traceability identifiers, not new SRS GR/SR numbers. 'Approved' means supported by the supplied owner text or the exact replies, not that implementation or acceptance testing is complete.

## Approved decisions and overrides

| Decision | Owner authority | SRS IDs / source affected | Effective decision and historical comparison |
|---|---|---|---|
| OD-01 | OI 1 | G-TECH, G-DEPENDENCY; initial setup SDK finding | Use installed Flutter 3.50.0 / Dart 3.14.0, subject to compatibility checks. Supersedes the initial request for 3.47.5 / 3.13.4. No unnecessary dependency upgrades or restructuring. |
| OD-02 | OI 8,10 | Owner Sheet B-4; SRS 20.3..20.5, IM-01/02, G-UI | Engine and matching Flutter UI may be developed together, starting with the first unambiguous offline vertical slice and its tests. Supersedes the earlier pure-engine-only stage boundary; does not authorize the entire product. |
| OD-03 | OI 1,8 | VIS-C-01..03, FR-033,065; UI-01,03,10 | Preserve selected Prototype #2 identity, latest flat gold-ring counters, round Home-side profiles/names, current-seat die and responsive layout. Keep rules separate from rendering. Existing offline prohibition on online mic/chat remains. |
| OD-04 | OI 2 | G-RULE, VIS-C-04, GR-01,12; Section 8, AT-70 | 15x15, 52 outer cells, five lane cells/color, separate center finish. Section 8's six-coordinate lane endpoints are superseded by the five-cell geometry. Each occupied seat starts with four tokens in its own yard. |
| OD-05 | OI 2 | GR-02,03,16 | A six can introduce one yard token at its start or move an active owned token six spaces. It is one whole movement, not entry plus six extra spaces. |
| OD-06 | OI 2 | GR-12..14; AT-70 | Exact finish; overshoot is illegal. No partial consumption of a dice result. |
| OD-07 | OI 2 | GR-19, FR-023..024, AT-14; Section 3.3/8 conflict; JSON movement flags | Personal opponent capture remains mandatory. Without it, the token stops at the Home entrance instead of taking another outer lap. JSON `withoutPersonalKillContinueOuterLaps: true` is historical behavior superseded by this decision; its coordinates remain usable. A roll that crosses the locked boundary cannot be truncated, because results are indivisible. |
| OD-08 | OI 2,5; SRS 5.3/8 reference maps | GR-08, FR-069, SR-06,11, AT-66 | Use the supplied reference-map starts and safes: starts Red 0, Green 13, Yellow 26, Blue 39; other stars 8,21,34,47. Ordinary safe-cell protection remains, with the confirmed Sathi pair-break exception. Validate coordinate mapping against the diagrams before code uses it. |
| OD-09 | OI 3 | GR-04..06, FR-032; Section 3.6 diagram and single-roll contracts | Complete a rolling batch before any token movement. Retain each dice result separately. Multiple pending results may move the same or different tokens; player chooses application order. A single result cannot be split. Replaces the old immediate roll/move alternation. |
| OD-10 | OI 3; explicit reply R-02 | GR-06 | A legal movement cannot be voluntarily skipped. Do not discard currently unusable numbers while another pending number can make a legal move. Once none of the pending numbers has a legal movement, discard the unusable remaining numbers without undoing valid moves. |
| OD-11 | OI 3; explicit reply R-01 | GR-04, AT-26 | Each six grants another roll. Three consecutive sixes cancel the entire current unconsumed batch, including remaining roll entitlements, and end the scheduled turn. Prior completed movement batches remain. Supersedes the old third-result-only cancellation rule. |
| OD-12 | OI 3,4; explicit reply R-01 | GR-04,09 | Non-six resets the streak. Every new bonus batch begins at zero streak. Cancellation behavior is independent per batch. |
| OD-13 | OI 4 | GR-07,10; G-STACK Section 3.5 | Capture by exact landing, not passing. Capture multiple exposed enemies on that ordinary landing square. At most one capture bonus per successful movement, regardless of victim count. |
| OD-14 | OI 4 | GR-09,12,15; earlier review's finish-bonus question | Every token finishing at center earns one finish bonus, subject to terminal-game rules. Overrides the assistant's earlier unapproved recommendation of no finish bonus; this was not an existing explicit SRS prohibition. |
| OD-15 | OI 4 | GR-04,09; Section 3.5 bonus detail | Six-generated rolls and earned capture/finish bonuses are independent. Complete the six rolling chain before movements; do not award the same six entitlement again when moving. Earned capture/finish rolls form the later bonus batch in the same scheduled turn. |
| OD-16 | OI 4 | GR-04,09; Section 3.5 / 3.6 | Roll all earned bonus entitlements, including extra rolls generated by bonus sixes, before applying that batch's movements. Bonus movements can earn another bonus batch. Three-sixes cancellation never rolls back a prior movement batch or its capture/finish events. |
| OD-17 | OI 5 | GR-11 | Same-owner tokens may share ordinary squares without automatically becoming an invulnerable blockade. Preserve safe-cell rules. |
| OD-18 | OI 5 | GR-15,20, FR-031,041,058 | Individual first 4/4 earns first rank; other players continue. Individual finished seats stop playing their own tokens, as in the existing Individual rule. |
| OD-19 | OI 5 | G-PLACEMENT, GR-20..21, FR-064, AT-53..54 | Once only one unfinished Individual player remains, assign last rank and **LOSER**, without changing its token positions, completion count or personal kill flag. Applies also to two/three-player matches, overriding the older proposed LAST caption. A terminal match cannot grant further playable bonus turns. |
| OD-20 | OI 6; preserved confirmed SRS | SR-01..09, FR-025..030,052 | Four-human Sathi Sathi; Red+Yellow versus Green+Blue. Each player owns four tokens and needs its own personal capture; both partners finish four to win. Existing no-AI Sathi requirement is not revoked. |
| OD-21 | OI 6 | G-STACK; SR-02..04,07, Section 3.5 | Allied colors sharing a square create protection; it remains while both allied colors are present. An intact group is not killed merely because an enemy pair lands. Pair-wide movement is still not authorized. |
| OD-22 | OI 6, referring to earlier arrival/seat rules | G-STACK; SR-06,10,11; Section 3.5 | Preserve pair-break auto-capture including safe-cell exception, deterministic arrival-order attribution and fixed-seat tie break. Off-turn pair-break gives no bonus. Detailed arrival bookkeeping beyond the stated SRS rule is not silently imported from earlier assistant suggestions. |
| OD-23 | OI 6 | SR-05,09; earlier finished-Sathi-seat question | A Sathi player finishing 4/4 keeps its scheduled dice turns. First six unlocks helping the teammate; that unlocking six itself does not move a teammate token. A newly obtained unlock is cancelled with its three-sixes batch; it persists after a successfully completed turn. |
| OD-24 | OI 6 | GR-18; SR-05,08; FR-022..024 | Once assistance is unlocked, the scheduled player rolls, while the teammate personally selects/moves their own tokens using those results. Roller and token owner must be separate identities. Captures remain personal to the token owner, not transferred merely because another human rolled. |
| OD-25 | OI 6 | GR-09; SR-05,09 | Assisted capture/finish bonuses are rolled by the scheduled-turn player; deferred rolling, bonus chains and batch cancellation also apply. No Sathi assistance code in the first Individual slice. |
| OD-26 | OI 7 | G-PLAYER, G-SCOPE; FR-004,010..018,051,057,061; UI-03,06..09 | **Online private rooms only**, no public matchmaking. All 2/3/4 selected seats, including host, are real humans. No online AI fill or replacements. Supersedes the old confirmed online Human+AI and public-random requirements; offline Individual Human+AI is not revoked. Online-minimum-human conflict is resolved by human-only total 2/3/4. |
| OD-27 | OI 7 | FR-012..014; UI-07 | Host selects total room count once; it stays fixed. Unique six-character uppercase alphanumeric code. Previously approved private invitation links are not explicitly removed, but no link/backend feature is implemented by this decision record. |
| OD-28 | OI 7 | FR-015..016,057; UI-08; Ready/start flow | Individual auto-starts when all required humans have joined. Supersedes mandatory human Ready plus host Start for Individual. Four-player rooms additionally offer Individual or Sathi Sathi; mode must be settled before the relevant start condition. |
| OD-29 | OI 7 | FR-008,011,016; UI-05..08 | For online Sathi Sathi, host selects teammate pairings; system maps them to the corresponding diagonal team colors. Start after four humans join and host confirms teams. Freeze teams/colors at start. |
| OD-30 | OI 7 | G-TIME, FR-014..016,039; room lifecycle | Pre-match voluntary departure frees a seat immediately. Accidental disconnect reserves the seat for 90s; disconnected host keeps host role for 90s. Host voluntary departure or reservation expiry transfers host to earliest-joined remaining player, keeps the code. Close only when no connected/reserved players remain. |
| OD-31 | OI 7 | G-TIME, G-FORFEIT, FR-039, AT-32,37 | In-match: 30s action timeout, 90s reconnection, three consecutive missed turns cause forfeiture, allowed reconnect restores authoritative state. This approves the stated timings, not unspecified detailed forfeit-ranking/pair-removal effects. |
| OD-32 | OI 7,10 | G-TECH, G-BACKEND, G-ADMIN; ADM requirements | Document online rules now; do not implement backend/infrastructure, production services or Admin. No push, deploy or publishing authorization. Other unselected providers/privacy/ads proposals remain pending. |
| OD-33 | OI 9,10 | NFR-02,21; AT-14..26,36,53..54,66..70 | Tests accompany each implemented rule; deterministic injected dice, no flaky probability-dependent tests. Run analyzer and tests; report the actual implemented slice and remaining work honestly. The whole requested test catalogue is not claimed complete after one slice. |
| OD-34 | OI 7 | G-PLAYER, G-SCOPE; FR-004,005,010..018,051,057,061; UI-03,07..09,20 | Online is **private rooms only**, with exactly 2, 3 or 4 real humans including host. No public/random matchmaking, online AI seats or automatic AI replacement. Supersedes older confirmed online Human+AI/random-match scope and resolves the old minimum-one/minimum-two conflict: the smallest online room now has two humans. Offline Human+AI scope is preserved for later offline work. |
| OD-35 | Owner's subsequent explicit development instruction, 19 November 2026 | G-RULE, G-PLAYER; initial order gap in Sections 3.6/5.3; B-01 below | First playable slice is two-human Same Phone Individual, Red and Yellow. Select the starter with equal probability; thereafter use fixed clockwise occupied-seat order (Red, Yellow, repeating, with extra rolls/batches staying in the same scheduled turn). Authorizes implementation now, tests, analysis and Android debug-build check if environment permits. No online/backend/Admin, SDK upgrades, push or deployment. |

## Exact follow-up approvals

### 20 November 2026 — complete-application development authority

The exact new request is preserved in [OWNER_INSTRUCTIONS_2026-11-20.md](OWNER_INSTRUCTIONS_2026-11-20.md).
It supersedes the earlier first-slice-only implementation boundary, while retaining
all approved rules, designs and prohibitions on paid resources, production access,
deployment and push. Continue independent locally authorized work without asking
for minor implementation approvals.

| Decision | Authority / requirements | Approved decision |
|---|---|---|
| OD-36 | New instructions §§2,9; FR-005,050,058,064; GR-20/21 | Complete 2/3/4-seat offline Individual, continued rankings and LOSER finalization. Extend uniform starting-seat selection and fixed clockwise occupied-seat order. Setup defaults remain Red/Yellow for two; three uses Red/Green/Yellow; four occupies all colors. These displayed defaults are implementation choices, not additional game rules. |
| OD-37 | Explicit owner reply to OD-23/24 question | The finished player's first six is consumed to unlock assistance without moving a token. Subsequent results in that same successfully completed rolling batch may move the teammate. Unlock becomes permanent on successful completion of the **unlocking rolling batch**, not at scheduled-turn end. Cancellation of that unlocking batch revokes its new unlock. Three sixes in a later bonus batch preserve an earlier committed unlock. Earlier valid movements always remain. This corrects the older ambiguous 'successfully completed turn' wording in OD-23. |
| OD-38 | Explicit owner reply; FR-005, SRS §6.8 | Approve exactly Easy (random legal action), Medium (safe progress/captures/Home eligibility), Hard (threat avoidance/exact finishes/captures/future-square evaluation). Dice remain unbiased and separate from decisions. |
| OD-39 | Explicit owner reply; G-BACKEND/AUTH/VOICE/ADS/ADMIN | Approve Supabase auth/database/storage/realtime, email/password, LiveKit audio, Google Mobile Ads with official test ads, and SRS §16 Owner Admin/Moderator role boundaries for **local development/test**. The SRS's 'Owner Admin' is one role, not authorization to invent a third privilege tier. No paid resources/billing, production databases, deployment or committed credentials. Missing external credentials must not stop independent work; local implementation is not proof services are live. |
| OD-40 | Explicit owner reply; OD-22, SRS §3.5 | Pair-break credit uses the earliest-arriving enemy token **still present** on the square. Leaving or returning to yard removes old priority; re-entry gets a new arrival order. Equal fixture times use clockwise Red, Green, Yellow, Blue order. |
| OD-41 | Explicit owner reply, 21 November; G-PROFILE | Approve usernames 3–24 characters, optional JPEG/PNG/WebP <=2 MB, square crop, EXIF removal, private originals and room-visible approved thumbnails. |
| OD-42 | Explicit owner reply, 21 November; G-FORFEIT, GR-04/09 | Approve Sathi forfeiting-team loss, Individual forfeiter token removal/remaining play/last-active win by forfeit. A 30s action timeout cancels the current unconsumed batch and ends the scheduled turn, preserving completed movement. |
| OD-43 | Explicit owner reply, 21 November; G-CHAT/G-ADS | Approve 280-character/no-link/2-second chat limits and post-match ads only after explicit result exit, capped at one per two matches and five minutes. Official test ads in development. Production privacy/age/retention remain separate. |
| OD-44 | Explicit owner reply to independently identified locked-Home deadlock, 21 November | End as **DRAW** when no remaining player can ever move; preserve all token positions and kill flags. This does not permit discarding a temporarily unusable batch while another future result could produce movement. |
| OD-45 | Explicit owner reply, 21 November; forfeit placement gap | Preserve existing finish ranks. Each Individual forfeiter receives the lowest still-unassigned place (first forfeiter last); normal finishers fill the remaining top places. Sathi still ends as a team loss on forfeit. |

These are owner decisions, not approval inferred from defaults selected in a question.

**R-01 — six reset and cancellation.** The assistant asked whether a non-six resets the streak, each new bonus batch begins at zero, and a third consecutive six cancels pending numbers plus remaining roll entitlements, ends the scheduled turn, and preserves earlier completed movement batches. Owner reply:

> Haan, yahi reset aur cancellation rule hai.

**R-02 — legal ordering before discard.** The question used all tokens in yard with pending `[6,1]`. Owner reply:

> Pehle available legal move karein: 6 se goti nikle, phir 1 chal sakta hai; numbers tab discard hon jab kisi pending number ka legal move na bache.

These replies explicitly settle the two details; no further approval is required for OD-10..12.

## Geometry verification contract

The source JSON is preserved as historical evidence, including its superseded movement flag. Effective movement behavior must come from this overlay. Coordinates and directions must match the deterministic PNG/SVG and exact star map, not decorative phone artwork:

| Color | Quadrant | Start / arrow | Home entrance outer index | Five lane coordinates |
|---|---|---|---|---|
| Red | upper left | 0, right | 50 | row 7, columns 1..5 |
| Green | upper right | 13, down | 11 | column 7, rows 1..5 |
| Yellow | lower right | 26, left | 24 | row 7, columns 13..9 |
| Blue | lower left | 39, up | 37 | column 7, rows 13..9 |

Coordinates are zero-based. Additional stars are 8 `(2,6)`, 21 `(6,12)`, 34 `(12,8)`, 47 `(8,2)`. The partition is 144 yard + 52 outer + 20 lane + 9 center = 225 unique cells. Home entrance is 50 outer moves after each start; five lane moves plus center follow only with personal kill unlocked.

## Selected first vertical slice

Proposed slice: **two-human Same Phone Individual**, with approved Welcome/hub/setup/board/result hierarchy, premium Prototype #2 shell, flat ring counters, local profiles and the single active die. No online chat/mic controls. Include deferred dice batches, legal pending-number selection, own-token movement, Home lock, safe/capture rules, capture/finish bonus chains, exact finish and final LOSER rank. Keep Sathi, offline AI strategy, persistence and network services outside this first slice; their approved requirements are preserved for later work.

Required controls for the new approved flow are a choice among pending dice results and an unambiguous choice among owned legal tokens; no decorative or unrelated controls are authorized. The implementation must test small-screen selection and avoid overlapping token hit targets.

**Resolved blocker B-01 (OD-35):** The owner explicitly selected Red/Yellow, a uniformly random first player and fixed clockwise turn order thereafter. Production uses a bounded uniform draw over two seats; tests inject both possible draw outcomes. No first-player configuration feature is added to the product.

Additional open details for **later Sathi/online slices**, not blockers for the selected Individual slice:

- In the turn that first unlocks assistance, which subsequent results may move the teammate, and the precise successful-turn commit boundary for that provisional unlock. Preserve the explicit rule that the unlocking six itself cannot move a teammate token.
- Exact earlier arrival-order bookkeeping if a token leaves and re-enters, and any remaining multi-token attribution details not expressly stated in the SRS/owner text.
- Four-player online mode-choice timing before automatic Individual start, host-transfer treatment of reserved/disconnected candidates, action-timeout granularity under deferred batches, and detailed forfeit rank/token/pair effects.
- Provider/package approvals, auth, voice, ads, privacy and Admin details remain outside this authorization except the explicitly approved installed Flutter/Dart versions.

## Planned requirements-to-test coverage for the slice

| Slice behavior | Authority | Required evidence |
|---|---|---|
| Exact coordinate partition and arrows/stars | OD-04,08; AT-66,70 | Fixture/partition tests and rendered board comparison with exact references |
| Four yard tokens per occupied player | OD-04,05; GR-01..03 | Initial-state and yard-entry tests; no inactive extra player |
| Deferred rolls, streak reset, cancellation | OD-09..12; R-01 | Initial and bonus `[6,6,6]`, non-six reset, preserved prior captures/movements, no premature movement |
| Number/token selection and discard | OD-09,10; R-02 | `[6,1]` yard entry then move; player-selected legal ordering; indivisible results; discard only after no pending legal move remains |
| Home eligibility and exact finish | OD-06,07; GR-19 | Stop at locked junction, no outer lap or truncated roll, personal kill persists after capture, exact/overshoot cases |
| Ordinary/safe/stack capture | OD-08,13,17 | Passing vs landing, all exposed victims, safe immunity and same-owner stack behavior |
| Capture and finish bonus chains | OD-13..16 | One capture bonus/move, one finish bonus/token, six entitlement not double-counted, collect-before-move bonus batches and new chains |
| Ranking and terminal behavior | OD-18,19 | Continue earned ranks where applicable; one unfinished seat becomes LOSER without fake completion; terminal match prevents further playable actions |
| UI and state ownership | OD-02,03,09 | Guest-to-Same-Phone flow, correct current die, rolling/movement phases, safe token selection and responsive rendering; no online controls |

## Verification for this consolidation pass

- `flutter --version` and `dart --version`: installed Flutter 3.50.0 stable / Dart 3.14.0 confirmed, matching OD-01.
- `flutter analyze --no-pub`: **PASS**, no issues found. This verifies the existing bootstrap, not an implemented gameplay slice.
- `flutter test --no-pub`: **did not run a suite**, exit 1: `Test directory "test" not found.` No test results are claimed. Matching gameplay tests will be added with the slice after B-01 is answered.
- No application source, dependency, lockfile, Android configuration or historical requirements were changed. Added only this record and the exact owner-source snapshot.
- No Android build, app run, backend/Admin implementation, infrastructure, push or deployment was performed.

Historical execution status of the consolidation pass: implementation was waiting for B-01. OD-35 subsequently resolved it and authorized implementation. Current implementation and verification evidence is recorded separately in OFFLINE_SLICE.md; older setup evidence above remains historical.
| UI follows authoritative engine | OD-02,03; UI-01,03,04,10,13,19 | Navigation, current-seat die, no moving during rolls, pending-number choice, legal-token selection, layouts/semantics at 320/360/390/430dp |

Historical planning note: this table originally contained no executed results and prohibited proceeding past unresolved B-01. OD-35 has now resolved B-01 and explicitly authorized development. See [OFFLINE_SLICE.md](OFFLINE_SLICE.md) for the implemented subset and actual test/build evidence; the older consolidation-pass results above are preserved as history.
