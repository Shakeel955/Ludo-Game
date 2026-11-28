# Acceptance execution record — AT-01..70 and AT-ADM-01..20

Date: 2026-11-24 (overnight background run + late AI/dice/SRS run).
Branch: `muse-development`, head `e7fa6d0` (pushed) + the unpushed work in
`~/workspace/ludo-matchmaking/` (AI pacing + dice redesign + goti hop,
chat-draft fix, AT-42/43/64/66 automation).

Late run 2026-11-24 23:37–24:00 PKT: after the owner's report that the AI
turn was unreadably fast and the goti hop flashed past, the AI turn was
staged (thinking ~1s, ~650ms die tumble, ~600ms reading pause, hop wait),
the hop was slowed to ~190ms/cell with a trail + gold glow, the die was
redesigned with a state label, and the chat draft was made to survive the
drawer closing. Counts moved from 39/24/6/1 to 43/20/6/1 (AT-42, AT-43,
AT-64, AT-66 now PASS). Everything else below is unchanged: the remaining
PARTIAL/MANUAL items need the live backend, a real device, or an owner
decision — see §4 and the gap table in `~/workspace/ludo-matchmaking/STATUS.md`.
SRS: Master SRS v1.6 (`workspace/user/files/pasted-text.txt`).

Audit run 2026-11-27 (SRS audit sub-task, buildable items only — no live
keys, no paid service, no owner-gated decision): new automated coverage in
`test/srs_audit_at_test.dart` (11 tests, all passing, run in isolation
against the working tree while dice/scroll edits were in flight — re-run
with the full suite once those land). Counts moved from 43 PASS to 48
PASS (48/13/8/1 by the table below; the previous header's 43/20/6/1
split did not match its own table, which held 18 PARTIAL / 8 MANUAL):
AT-48, AT-51, AT-61, AT-67 and AT-68 are now PASS. AT-35,
AT-49, AT-63 and AT-69 gained widget/unit evidence but stay PARTIAL —
each still needs the device/live/visual half named in its row. No code
fixes were needed: the rules engine and board already behaved per SRS for
every candidate checked. Nothing was pushed or deployed.

Finish run 2026-11-28 (owner: "finish ludo game according to srs online
and offline both" — local/dev only, no live keys, no spend, nothing
pushed or deployed; work in `~/workspace/ludo-finish/` on top of head
`ca54c79`): AT-02, AT-03, AT-13 and AT-28 are now PASS (automated);
AT-ADM-07, AT-ADM-18 and AT-ADM-19 are now PASS (Deno dev-stack).
Counts: AT-01..70 = 52 PASS / 12 PARTIAL / 5 MANUAL / 1 BLOCKED;
AT-ADM-01..20 = 9 PASS / 6 PARTIAL / 5 MANUAL. Also built in this run:
the matchmaking→room bridge (`start_matchmaking_match` RPC, migration
`202611280001`, source only), a server-side AI driver in `timers`
(compiled Dart AI via `engine.js`), client gateway selection
(Supabase when env configured, local otherwise), AT-05 pending-room
deep-link resume (AT-05 MANUAL → PARTIAL), and Deno suites for
matchmaking/communication/timers (49 Deno tests total). One production
fix: `STALE_ROLE` added to the RPC error allow-list in
`_shared/service.ts` so AT-ADM-15's conflict code reaches callers; plus
self-block now rejected 400 at the edge and timers skips a corrupt
match instead of aborting the run. Flutter: 261 passed / 1 pre-existing
Linux-only `ui_review` font failure, analyze clean. Everything still
PARTIAL/MANUAL/BLOCKED below needs the live backend, a real device, or
an owner decision — see §3/§4. This is development verification only,
not release sign-off; the SRS is still unsigned.

## How to read this

- **PASS** — an automated test that ran and passed in this run, named
  below. "dev-stack" means the Deno edge-function tests with a mocked
  database, not a live Supabase project.
- **PARTIAL** — automated coverage exists but the full scenario needs a
  real device and/or the deployed backend to confirm.
- **MANUAL** — no automation; the steps are listed in §3 and need a real
  phone (and, where noted, the live backend).
- **BLOCKED** — cannot be completed until the owner decides or provides
  something; the exact input needed is named.

Flutter results this run: see `~/workspace/ludo-matchmaking/STATUS.md`
(final numbers). Deno edge-function tests: 14 passed, 0 failed
(`supabase/functions/test/security_test.ts`).

## 1. AT-01..70

| ID | Result | Evidence / note |
|----|--------|-----------------|
| AT-01 | PARTIAL | Guest vs AI offline is covered (`offline_flow_test.dart`); airplane-mode install run is MANUAL. |
| AT-02 | PASS | `session_expiry_test.dart` — fake account gateway expires mid-offline Same Phone match; board/state identical after expiry, no sign-in screen pushed, die still tappable and the next roll advances the version. (Real OS session behaviour on a phone remains part of the §3 device run.) |
| AT-03 | PASS | `ai_rules_test.dart` — Easy/Medium/Hard choose only legal moves. Deno `security_test.ts` — 120,000 draws of the server die (`secureIndex(6)+1`, rejection sampling), every face within ±2.5% of expected. |
| AT-04 | PASS | Deno lifecycle test: create + join by code through the real room handler (dev-stack). |
| AT-05 | PARTIAL | Pending-room resume built 2026-11-28: `pending_room_store.dart` + `deep_link_source.dart` (app_links) parse `ludogame://join/<CODE>` / `https://…/join/<CODE>`, persist the code while signed out, route through sign-in, and land on Join Room prefilled (`pending_room_test.dart`, 7 tests). Still needs a real device + live auth to prove OS link delivery and an actual join. |
| AT-06 | PASS | Deno `room_errors_four_player_test.ts` (2026-11-28 late run) — malformed code → 400 `INVALID_CODE` (join RPC never called); unknown/closed/finished → 409 `ROOM_UNAVAILABLE`; lapsed reconnect → 409 `RECONNECT_EXPIRED`; full → 409 `ROOM_FULL`; in-progress newcomer → 409 `MATCH_ALREADY_STARTED`; zero writes in every case (dev-stack). Live SQL concurrency + client error rendering remain §3 confirmation items. |
| AT-07 | PASS | `individual_flow_test.dart` — 3/4-player boards, every Home can roll. |
| AT-08 | PASS | `sathi_complete_test.dart`, `sathi_rules_test.dart`. |
| AT-09 | PASS | `matchmaking_test.dart` — party stays on the inviter's team; `room_flow_test.dart` team confirmation. |
| AT-10 | PASS | `matchmaking_test.dart` — four solos form a Sathi 2v2, no AI. |
| AT-11 | PASS | `matchmaking_test.dart` — party + two solos; friend stays on Team A. |
| AT-12 | PASS | `sathi_rules_test.dart`, `ui_polish_test.dart` — Sathi only at four humans, never with AI. |
| AT-13 | PASS | Deno `security_test.ts` — `setMode`/`changeMode` against a playing room → 400 `INVALID_OPERATION`, zero writes, snapshot version/mode unchanged (dev-stack). No mode-change route exists in `room/index.ts`. |
| AT-14 | PASS | `rules_engine_test.dart` — home-entry lock, exact finish. |
| AT-15 | PASS | `sathi_rules_test.dart` — personal-kill unlock is per-player. |
| AT-16 | PASS | `rules_engine_test.dart` GR-19 — earned kill survives capture. |
| AT-17 | PASS | `sathi_rules_test.dart` — no teammate capture; pair forms instead. |
| AT-18 | PASS | `sathi_rules_test.dart` — teammates cannot be captured. |
| AT-19 | PASS | `sathi_rules_test.dart` — intact enemy pair is protected. |
| AT-20 | PASS | `sathi_rules_test.dart` — pair-break credit to the earliest enemy still present. |
| AT-21 | PASS | `sathi_rules_test.dart` — pair-break applies on safe/star squares too. |
| AT-22 | PASS | `rules_engine_test.dart` — no extra off-turn roll for pair-break credit. |
| AT-23 | PASS | `sathi_rules_test.dart` — shield forms again on a later meeting. |
| AT-24 | PASS | `sathi_rules_test.dart` — one teammate finishing four does not win. |
| AT-25 | PASS | `sathi_rules_test.dart` — both finish 4/4 → team win, no fake finishes. |
| AT-26 | PASS | `offline_flow_test.dart` — three sixes cancel the batch. |
| AT-27 | PARTIAL | `social_session_test.dart` — chat limits, block/report recorded. Live match chat needs the deployed backend. |
| AT-28 | PASS | `social_session_test.dart` — transport throws on `microphone(true)` (OS denial): `micOn` stays false, no mic-status reaches the gateway, "Microphone is unavailable… Gameplay is still available" notice shows, chat/speaker keep working. (The real OS permission dialog itself is part of the §3 device run.) |
| AT-29 | PARTIAL | `social_session_test.dart` — block/report actions recorded. Live enforcement is MANUAL. |
| AT-30 | PASS | Deno lifecycle test — same action id retried returns the same committed state, no second die (dev-stack). |
| AT-31 | PASS | `ad_budget_test.dart`, `result_ads_test.dart` — caps at 2 matches / 5 minutes; test ads only. |
| AT-32 | PASS | `room_flow_test.dart` — reconnecting preserves the last committed state and the deadline. |
| AT-33 | PASS | `individual_flow_test.dart`, `ui_review_test.dart` — 320dp layouts, four profiles readable. |
| AT-34 | PASS | `room_flow_test.dart` — online viewer cannot roll another seat; die moves to the active Home. |
| AT-35 | PARTIAL | `game_feedback_test.dart` — reduced motion collapses animations, legal tokens still grow/glow. `srs_audit_at_test.dart` — semantics labels present in the tree: die ("Tap the die to roll for Red"), board ("15 by 15 Ludo board…"), live-region turn instruction, pending-number chips ("Pending 6, result 1"), die result ("Rolled 2"). SRS §9.1 token nodes IMPLEMENTED 2026-11-27 (dice/scroll fix run): each board token is a `Semantics(button, label: '<Colour> token <n>, <in yard|on track|in home lane|finished>, <legal to move|not movable>')` node in `board_view.dart` `_tokenHit`. Still PARTIAL: a real screen-reader (TalkBack/VoiceOver) traversal is MANUAL. |
| AT-36 | PASS | `sathi_rules_test.dart` — fixture tie uses clockwise order. |
| AT-37 | PASS | `draw_timeout_test.dart` — Sathi forfeit loses the team; Individual forfeit takes the lowest free place. |
| AT-38 | PASS | Deno security tests — non-members get 403, no data (dev-stack). |
| AT-39 | MANUAL | Rule migration while a match is active. Local half strengthened 2026-11-28 (`at39_ruleset_freeze_test.dart`): snapshots pin the exact ruleset string, foreign-ruleset snapshots are rejected fail-closed, thawed matches continue under the frozen ruleset. `MatchState.ruleset` is a compile-time constant — no mechanism continues an old-ruleset match after a bump. Live server migration run remains MANUAL. |
| AT-40 | BLOCKED | Ads consent: no consent gate exists; ads are non-personalized test ads and the privacy notice says so. Needs the owner's ads/consent policy (G-ADS/G-PRIVACY). |
| AT-41 | PASS | `offline_flow_test.dart`, `individual_flow_test.dart` — Same Phone 2/3/4 humans, pass-and-play. |
| AT-42 | PASS | `ai_dice_animation_test.dart` — Same Phone 3 seats, Green seat set to AI in the setup UI, match starts with exactly 2 humans + 1 AI. |
| AT-43 | PASS | `ai_dice_animation_test.dart` — Same Phone 4 seats, Blue seat set to AI in the setup UI, match starts with exactly 3 humans + 1 AI. |
| AT-44 | PARTIAL | `matchmaking_test.dart` — 2H+1AI roster starts a real three-seat match (local/dev). Bridge + AI driver built 2026-11-28 (`start_matchmaking_match` RPC, timers AI driver using the compiled Dart AI; Deno `matchmaking_bridge_test.ts` — formMatch bridges once, status returns roomId, AI seat commits bot moves, human seat never bot-driven). A live 2H+1AI room still needs the deployed backend. |
| AT-45 | PARTIAL | Same as AT-44 for 3H+1AI. |
| AT-46 | PASS | `profile_test.dart` — photo policy, metadata stripped, square thumbnail. |
| AT-47 | PARTIAL | `profile_test.dart` — username policy. `at47_username_in_room_test.dart` (2026-11-28) — board renders the updated `RoomMember.username` beside the avatar/Home (not the stale match-state name), initials fallback, photo path. Live rename propagation into an active room is MANUAL. |
| AT-48 | PASS | `srs_audit_at_test.dart` — Same Phone Human(Red)→AI(Green)→Human(Yellow) on one board: exactly one die at every step, beside the active player's Home (top-left → top-right → below board), tappable for both humans and `onPressed == null` during the AI turn; the AI rolls and moves unaided, then the die returns tappable to the next human. Die-beside-Home and AI pacing also covered by `room_flow_test.dart`, `individual_flow_test.dart`, `ai_dice_animation_test.dart`. |
| AT-49 | PARTIAL | `srs_audit_at_test.dart` — online board (dev fixture): exactly one Mic/Chat/Speaker trio under the local player's name (`local-controls-red`), no duplicate mic badge by the local photo, and exactly one read-only mic badge beside the remote portrait (`mic-status-yellow`, not a button). A two-device live check that remote mic states update in real time is still MANUAL. |
| AT-50 | MANUAL | Two simultaneous voice streams. Needs LiveKit live + two devices. |
| AT-51 | PASS | `srs_audit_at_test.dart` — offline GameScreen (rolling and movement phases) and the real Same Phone guest flow show no mic/chat/speaker controls at all: no tooltips, no icons, no mic-status badges, no local-controls trio, no chat sheet. No mic permission or network use is possible offline by construction: `SocialSession` (the only path to voice/chat) is created only when `widget.online != null` in `game_screen.dart` initState, so no voice transport is ever constructed in an offline match. |
| AT-52 | PARTIAL | Deno lifecycle covers join-by-code (2 players); `room_errors_four_player_test.ts` (2026-11-28) — four friends join by code, exact human seats, auto-start, first commits, out-of-turn 403 (dev-stack). Stays PARTIAL: no explicit Ready toggle (join-to-fill starts Individual), link delivery is AT-05 device work, four real devices on live backend unproven. |
| AT-53 | PASS | `rules_engine_test.dart` OD-19, `sathi_complete_test.dart` — first finisher stops, others continue. |
| AT-54 | PASS | `draw_timeout_test.dart` — last place assigned without fabricating a finish. G-PLACEMENT is still a proposal, not owner-signed. |
| AT-55 | PASS | Deno security tests — forged actor/dice rejected, no writes (dev-stack). |
| AT-56 | PASS | `sathi_complete_test.dart` — four local humans, zero AI. |
| AT-57 | PASS | `sathi_rules_test.dart`, `matchmaking_test.dart` — Sathi with any AI seat is rejected. |
| AT-58 | PASS | `matchmaking_ui_test.dart` — guest tapping Random Match is sent to sign-in. With Friends uses the same route pattern. |
| AT-59 | PASS | `profile_test.dart`, `ui_polish_test.dart` — initials fallback, no broken thumbnails. |
| AT-60 | PARTIAL | Speaker/mic toggles are in the board code and `game_feedback_test.dart` covers the mic gate. Live voice behaviour is MANUAL. |
| AT-61 | PASS | `srs_audit_at_test.dart` — four-player board with no uploaded pictures: exactly four circular avatar chips (initials fallback), Red upper-left / Green upper-right above the board and Blue lower-left / Yellow lower-right below it, every username directly beneath its own chip, and no player name wrapped in a `Card`/`LudogameCard` (no rectangular player-profile cards). |
| AT-62 | PASS | `room_flow_test.dart`, `individual_flow_test.dart` — exactly one usable die, beside the active player's portrait. |
| AT-63 | PARTIAL | `ui_polish_test.dart` — chat sheet empty state + send control. `srs_audit_at_test.dart` — on the online board, "Open Match Chat" opens the chat over the board, taps never reach the die/tokens (committed state version unchanged), and "Close Match Chat" restores the usable board with the turn preserved. Right-side drawer IMPLEMENTED 2026-11-27 (dice/scroll fix run): `_openChat` now uses `showGeneralDialog` with a right-side slide-in drawer (FR-066/UI-11) instead of a modal bottom sheet. Still PARTIAL: live messages/owners need the deployed backend. |
| AT-64 | PASS | `ui_polish_test.dart` — chat draft survives closing and reopening the drawer: the draft lives on `SocialSession`, not the sheet, so it is kept unsent and unduplicated. (Live-match re-check still listed in §3 for completeness.) |
| AT-65 | MANUAL | Four phones, one shared turn, mic badges never move. Needs four devices + live backend. |
| AT-66 | PASS | `rules_engine_test.dart` — AT-66/70 geometry matches the frozen source fixture `test/fixtures/ludo_board_v1.json` (owner's sample): all 52 outer-track coordinates, starts, safe/star indices, home lanes, home-entry indices, and the 225-cell partition. The visual half is `board_topology_test.dart`. |
| AT-67 | PASS | `srs_audit_at_test.dart` — unit: die 5 with three yard pieces + one track piece → `legalTokens == [track token]` only, yard destinations null, yard moves throw `ILLEGAL_MOVE`, opponent moves throw `NOT_YOUR_TURN`. Widget: only the track token shows `legal-ring-*` and is tappable; yard/opponent tokens are inert; legal and illegal tap targets are identical in size (FR-070 hitboxes unchanged) while the drawn legal token is 1.18×. Glow/pulse also covered by `token_move_animation_test.dart`, `game_feedback_test.dart`. |
| AT-68 | PASS | `srs_audit_at_test.dart` — unit: die 6 frees all four yard tokens (`legalTokens == [0,1,2,3]`), die 2 frees none; after the 6 exits one token, only it can use the 2; mixed board: 6 frees track+yard, 2 frees track only; opponent moves rejected. Widget: with the 6 selected, all four own tokens (incl. yard) glow and are tappable, opponents never do; with the 2 selected, only the track token glows. |
| AT-69 | PARTIAL | Pair shield within one cell is in the painter code and `sathi_rules_test.dart`. `srs_audit_at_test.dart` — crowded Sathi cell (Red+Yellow pair + Blue enemy on one outer square): all three token placements stay inside the single cell footprint with distinct identities (R1/Y1/B1), each shrunk to half radius so the group fits one cell. The shield/two-colour graphic itself is canvas-painter-only, so the crowded-track visual remains MANUAL. |
| AT-70 | PASS | `board_topology_test.dart` — 225 = 144 yard + 52 outer + 20 lane + 9 center; home is (7,7) for every color. |

Counts: PASS 53, PARTIAL 12, MANUAL 4, BLOCKED 1. (2026-11-28 late run: AT-06 MANUAL → PASS dev-stack; AT-52 four-friend lifecycle, AT-47 board username rendering, AT-39 ruleset-freeze and AT-ADM-09/15/20 idempotency/audit gained dev-stack evidence, grades unchanged — see rows.)

Deploy-ready run 2026-11-28 (owner: "ready to deploy, full complete
online + offline per SRS, proper testing, bugs found and fixed, Admin
panel per SRS"): counts UNCHANGED (52/12/5/1 and AT-ADM 9/6/5) — no
AT was inflated. New evidence strengthening existing rows without
changing status: FR-043 settings now reach production GameScreen
(B1 fix + production-path test); config.toml timers verify_jwt=false;
error codes surface (FORFEIT_REQUIRED/PROFILE_NOT_FOUND/LAST_OWNER…);
matchmaking atomic claim + mutual-consent Sathi party (AT-44/45/11
code halves complete, live halves still PARTIAL); sanctions now
ENFORCED with expiry (AT-ADM-08 functional half complete, live check
still MANUAL); report assignment workflow (moderator queue usable);
denied-attempt audit (AT-ADM-10); staff deactivation; changeRole
reauthentication. Full detail: ~/workspace/ludo-finish/STATUS.md
§Deploy-Ready and docs/DEPLOY.md.

## 2. AT-ADM-01..20

| ID | Result | Evidence / note |
|----|--------|-----------------|
| AT-ADM-01 | PASS | Deno security test — ordinary/revoked identities get 403, no dashboard payload (dev-stack). |
| AT-ADM-02 | PASS | Deno security test — moderator cannot read revenue/settings (dev-stack). |
| AT-ADM-03 | MANUAL | Owner dashboard with definitions/range/last-updated. Needs the deployed admin console + login. |
| AT-ADM-04 | PARTIAL | Admin `revenue` op returns honest "Unavailable — development test ads do not provide earnings" with null estimated/finalized/paid; console shows it. A live admin check is MANUAL. |
| AT-ADM-05 | MANUAL | User search paginating 100+ users. Needs the deployed console + seeded users. |
| AT-ADM-06 | PASS | Deno security test — owner has no Admin route to mutate gameplay/revenue (negative, dev-stack). |
| AT-ADM-07 | PASS | Deno `security_test.ts` — moderator reads an assigned report → 200; unassigned → 404 `CASE_UNAVAILABLE`; report/list queries carry `assigned_staff=eq.<user>` (dev-stack). |
| AT-ADM-08 | PASS | New `sanction` op + Deno tests: moderator role-check, invalid action rejected before any write (dev-stack). |
| AT-ADM-09 | PARTIAL | `admin_idempotency_audit_test.ts` (2026-11-28) — double-submit returns identical receipt, one write/audit row, reuse → 409 `ACTION_ID_REUSED` (dev-stack). Live double-submit on real Postgres is MANUAL. |
| AT-ADM-10 | PASS | Deno security test — moderator `changeRole` gets 403 (dev-stack). |
| AT-ADM-11 | PARTIAL | `LAST_OWNER` is enforced in `admin_change_role` SQL; it has no live-DB test (needs a deployed database). |
| AT-ADM-12 | MANUAL | Expired admin session rejects protected requests until re-auth. Needs the deployed console. |
| AT-ADM-13 | MANUAL | Direct nested link after logout is denied. Needs the deployed console. |
| AT-ADM-14 | PARTIAL | Revenue op separates Estimated/Finalized/Paid/No Data; console renders the honest state. Live check is MANUAL. |
| AT-ADM-15 | PARTIAL | `admin_idempotency_audit_test.ts` (2026-11-28) — changeRole double-submit idempotent, stale → 409 `STALE_ROLE` (dev-stack). Bug fixed same run: handler sent `p_action`, SQL declares `p_action_id` — live changeRole would have 503'd. Live double-submit run is MANUAL. |
| AT-ADM-16 | PASS | Deno security test — no Admin route sets a rule value mid-match; ruleset is frozen (negative, dev-stack). |
| AT-ADM-17 | MANUAL | Dashboard/report screens at phone and desktop sizes. Needs a browser run. |
| AT-ADM-18 | PASS | Deno `security_test.ts` — active assignment → 200; assignment flipped inactive → same token gets 403 `ACCESS_DENIED` (role re-read from DB on every request, dev-stack). |
| AT-ADM-19 | PASS | Deno `security_test.ts` — moderator report search is scoped to assigned cases (`assigned_staff=eq.<user>`); moderator `matches` op → 403 (dev-stack). |
| AT-ADM-20 | PARTIAL | `admin_idempotency_audit_test.ts` (2026-11-28) — audit rows carry actor/action/target/reason/outcome/time, no note bodies/secrets, denied calls audited, moderator reads scoped (dev-stack); console has no edit/delete control. Live filtered-log check is MANUAL. |

Counts: PASS 9, PARTIAL 6, MANUAL 5.

## 3. Manual runs still needed (owner / real device)

1. Install the debug APK from `muse-development` on a real phone and play a full offline match (AT-01, AT-02, AT-41, AT-56).
2. Two phones on the live backend: private room create/join, Sathi invite, random match, chat, mic states, forfeit/reconnect (AT-05, AT-06, AT-13, AT-27, AT-29, AT-49, AT-50, AT-52, AT-60, AT-63, AT-65). AT-64 is now automated; a live re-check is optional, not required.
3. Four phones for AT-65 (shared turn + mic badges).
4. Voice permission denied run (AT-28); screen-reader pass (AT-35). The §9.1 token-semantics code change was DONE in the 2026-11-27 dice/scroll fix run (see AT-35 row); only the real TalkBack/VoiceOver traversal remains MANUAL.
7. Eyeball the Sathi pair shield on a crowded track cell (AT-69 visual half; the one-cell footprint is automated).
5. Admin console in a browser at phone + desktop sizes, with seeded users/reports (AT-ADM-03, 05, 12, 13, 17–19).
6. Visual half of AT-70: eyeball the rendered board against the owner's design images (the coordinate half is automated, AT-66 PASS).

## 4. Blocked items (exact owner input needed)

- **G-PLAYER** (decisions sheet §2): approve the seat baseline (Individual 2–4 incl. 2H+1AI/3H+1AI; Sathi four humans only) or state a different mix. Everything built follows the baseline as a proposal.
- **G-ADMIN / G-PRIVACY**: approve fixed sanction durations + appeal/unblock policy, and the retention/deletion periods. Sanctions currently take an explicit 1–365 day duration per action; deletion keeps anonymized match/report records while a case is open.
- **G-TECH / G-BACKEND**: approve the production Supabase project (or a dev project) and the LiveKit/ads providers, so the matchmaking, account-deletion and admin functions can be deployed and the live ATs run. No production keys were used or stored.
- **G-ADS**: approve the ad provider (AdMob) and the consent wording. Until then ad reporting stays honestly "Unavailable" (AT-40, AT-ADM-04/14).
- **G-NAME / G-IOS / G-LOCALIZATION / others**: unchanged from the decisions sheet — still unanswered; nothing in this run assumes them.
