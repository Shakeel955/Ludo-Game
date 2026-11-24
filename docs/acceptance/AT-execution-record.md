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
| AT-02 | MANUAL | Session expiry mid-offline-play. Needs a device run. |
| AT-03 | PARTIAL | `ai_rules_test.dart` — Easy/Medium/Hard choose only legal moves. Die-distribution check is MANUAL. |
| AT-04 | PASS | Deno lifecycle test: create + join by code through the real room handler (dev-stack). |
| AT-05 | MANUAL | Logged-out invitee signs in and returns to the pending room. Needs live auth + deep link. |
| AT-06 | MANUAL | Invalid/expired/full/started room errors. Needs the live backend. |
| AT-07 | PASS | `individual_flow_test.dart` — 3/4-player boards, every Home can roll. |
| AT-08 | PASS | `sathi_complete_test.dart`, `sathi_rules_test.dart`. |
| AT-09 | PASS | `matchmaking_test.dart` — party stays on the inviter's team; `room_flow_test.dart` team confirmation. |
| AT-10 | PASS | `matchmaking_test.dart` — four solos form a Sathi 2v2, no AI. |
| AT-11 | PASS | `matchmaking_test.dart` — party + two solos; friend stays on Team A. |
| AT-12 | PASS | `sathi_rules_test.dart`, `ui_polish_test.dart` — Sathi only at four humans, never with AI. |
| AT-13 | MANUAL | Host switching type after live start must be rejected server-side. No mode-change route exists (negative by construction); needs a live negative test. |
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
| AT-28 | MANUAL | Voice permission denied → no mic media. Needs a device permission run. |
| AT-29 | PARTIAL | `social_session_test.dart` — block/report actions recorded. Live enforcement is MANUAL. |
| AT-30 | PASS | Deno lifecycle test — same action id retried returns the same committed state, no second die (dev-stack). |
| AT-31 | PASS | `ad_budget_test.dart`, `result_ads_test.dart` — caps at 2 matches / 5 minutes; test ads only. |
| AT-32 | PASS | `room_flow_test.dart` — reconnecting preserves the last committed state and the deadline. |
| AT-33 | PASS | `individual_flow_test.dart`, `ui_review_test.dart` — 320dp layouts, four profiles readable. |
| AT-34 | PASS | `room_flow_test.dart` — online viewer cannot roll another seat; die moves to the active Home. |
| AT-35 | PARTIAL | `game_feedback_test.dart` — reduced motion collapses animations, legal tokens still grow/glow. A screen-reader pass is MANUAL. |
| AT-36 | PASS | `sathi_rules_test.dart` — fixture tie uses clockwise order. |
| AT-37 | PASS | `draw_timeout_test.dart` — Sathi forfeit loses the team; Individual forfeit takes the lowest free place. |
| AT-38 | PASS | Deno security tests — non-members get 403, no data (dev-stack). |
| AT-39 | MANUAL | Rule migration while a match is active. Needs a live migration run. |
| AT-40 | BLOCKED | Ads consent: no consent gate exists; ads are non-personalized test ads and the privacy notice says so. Needs the owner's ads/consent policy (G-ADS/G-PRIVACY). |
| AT-41 | PASS | `offline_flow_test.dart`, `individual_flow_test.dart` — Same Phone 2/3/4 humans, pass-and-play. |
| AT-42 | PASS | `ai_dice_animation_test.dart` — Same Phone 3 seats, Green seat set to AI in the setup UI, match starts with exactly 2 humans + 1 AI. |
| AT-43 | PASS | `ai_dice_animation_test.dart` — Same Phone 4 seats, Blue seat set to AI in the setup UI, match starts with exactly 3 humans + 1 AI. |
| AT-44 | PARTIAL | `matchmaking_test.dart` — 2H+1AI roster starts a real three-seat match (local/dev). A live 2H+1AI room needs the deployed backend. |
| AT-45 | PARTIAL | Same as AT-44 for 3H+1AI. |
| AT-46 | PASS | `profile_test.dart` — photo policy, metadata stripped, square thumbnail. |
| AT-47 | PARTIAL | `profile_test.dart` — username policy. The updated name beside the Home in a live room is MANUAL. |
| AT-48 | PARTIAL | Die beside the active Home is covered (`room_flow_test.dart`, `individual_flow_test.dart`); AI pacing/tumble/hop-wait is covered (`ai_dice_animation_test.dart`). The Human→AI→Human sequence on one board is still MANUAL (visual/device). |
| AT-49 | PARTIAL | Mic badges beside remote avatars are in the board code (`game_screen.dart`); a two-device live check is MANUAL. |
| AT-50 | MANUAL | Two simultaneous voice streams. Needs LiveKit live + two devices. |
| AT-51 | PARTIAL | `SocialSession` is only created for online rooms (code); an offline run showing no mic/chat controls is MANUAL. |
| AT-52 | PARTIAL | Deno lifecycle test covers join-by-code (2 players). The four-friend variant needs the live backend. |
| AT-53 | PASS | `rules_engine_test.dart` OD-19, `sathi_complete_test.dart` — first finisher stops, others continue. |
| AT-54 | PASS | `draw_timeout_test.dart` — last place assigned without fabricating a finish. G-PLACEMENT is still a proposal, not owner-signed. |
| AT-55 | PASS | Deno security tests — forged actor/dice rejected, no writes (dev-stack). |
| AT-56 | PASS | `sathi_complete_test.dart` — four local humans, zero AI. |
| AT-57 | PASS | `sathi_rules_test.dart`, `matchmaking_test.dart` — Sathi with any AI seat is rejected. |
| AT-58 | PASS | `matchmaking_ui_test.dart` — guest tapping Random Match is sent to sign-in. With Friends uses the same route pattern. |
| AT-59 | PASS | `profile_test.dart`, `ui_polish_test.dart` — initials fallback, no broken thumbnails. |
| AT-60 | PARTIAL | Speaker/mic toggles are in the board code and `game_feedback_test.dart` covers the mic gate. Live voice behaviour is MANUAL. |
| AT-61 | PARTIAL | Four round portraits + names are in the board layout tests; the "no rectangular cards" check is MANUAL (visual). |
| AT-62 | PASS | `room_flow_test.dart`, `individual_flow_test.dart` — exactly one usable die, beside the active player's portrait. |
| AT-63 | PARTIAL | `ui_polish_test.dart` — chat sheet empty state + send control. The live drawer on the board is MANUAL. |
| AT-64 | PASS | `ui_polish_test.dart` — chat draft survives closing and reopening the drawer: the draft lives on `SocialSession`, not the sheet, so it is kept unsent and unduplicated. (Live-match re-check still listed in §3 for completeness.) |
| AT-65 | MANUAL | Four phones, one shared turn, mic badges never move. Needs four devices + live backend. |
| AT-66 | PASS | `rules_engine_test.dart` — AT-66/70 geometry matches the frozen source fixture `test/fixtures/ludo_board_v1.json` (owner's sample): all 52 outer-track coordinates, starts, safe/star indices, home lanes, home-entry indices, and the 225-cell partition. The visual half is `board_topology_test.dart`. |
| AT-67 | PARTIAL | Legal-token glow/pulse is covered (`token_move_animation_test.dart`, `game_feedback_test.dart`); the 5-with-yard-pieces visual is MANUAL. |
| AT-68 | PARTIAL | Same as AT-67 for die 6 yard-entry highlight. |
| AT-69 | PARTIAL | Pair shield within one cell is in the painter code and `sathi_rules_test.dart`; the crowded-track visual is MANUAL. |
| AT-70 | PASS | `board_topology_test.dart` — 225 = 144 yard + 52 outer + 20 lane + 9 center; home is (7,7) for every color. |

Counts: PASS 43, PARTIAL 20, MANUAL 6, BLOCKED 1.

## 2. AT-ADM-01..20

| ID | Result | Evidence / note |
|----|--------|-----------------|
| AT-ADM-01 | PASS | Deno security test — ordinary/revoked identities get 403, no dashboard payload (dev-stack). |
| AT-ADM-02 | PASS | Deno security test — moderator cannot read revenue/settings (dev-stack). |
| AT-ADM-03 | MANUAL | Owner dashboard with definitions/range/last-updated. Needs the deployed admin console + login. |
| AT-ADM-04 | PARTIAL | Admin `revenue` op returns honest "Unavailable — development test ads do not provide earnings" with null estimated/finalized/paid; console shows it. A live admin check is MANUAL. |
| AT-ADM-05 | MANUAL | User search paginating 100+ users. Needs the deployed console + seeded users. |
| AT-ADM-06 | PASS | Deno security test — owner has no Admin route to mutate gameplay/revenue (negative, dev-stack). |
| AT-ADM-07 | PARTIAL | Report scoping is in the RPCs and the `report` op; a live scoped-read check is MANUAL. |
| AT-ADM-08 | PASS | New `sanction` op + Deno tests: moderator role-check, invalid action rejected before any write (dev-stack). |
| AT-ADM-09 | PARTIAL | Idempotency is implemented the same way as the tested `review_report` RPC (audit `action_id` lookup); a live double-submit run is MANUAL. |
| AT-ADM-10 | PASS | Deno security test — moderator `changeRole` gets 403 (dev-stack). |
| AT-ADM-11 | PARTIAL | `LAST_OWNER` is enforced in `admin_change_role` SQL; it has no live-DB test (needs a deployed database). |
| AT-ADM-12 | MANUAL | Expired admin session rejects protected requests until re-auth. Needs the deployed console. |
| AT-ADM-13 | MANUAL | Direct nested link after logout is denied. Needs the deployed console. |
| AT-ADM-14 | PARTIAL | Revenue op separates Estimated/Finalized/Paid/No Data; console renders the honest state. Live check is MANUAL. |
| AT-ADM-15 | PARTIAL | `STALE_ROLE` + idempotency in `admin_change_role`; console shows the conflict message. Live double-submit run is MANUAL. |
| AT-ADM-16 | PASS | Deno security test — no Admin route sets a rule value mid-match; ruleset is frozen (negative, dev-stack). |
| AT-ADM-17 | MANUAL | Dashboard/report screens at phone and desktop sizes. Needs a browser run. |
| AT-ADM-18 | MANUAL | Revoking admin while a console tab is open denies subsequent calls. Needs the deployed console. |
| AT-ADM-19 | MANUAL | Report search without permission is redacted/denied. Needs the deployed console + seeded reports. |
| AT-ADM-20 | PARTIAL | Audit log records actor/action/target/reason/time; the console has no edit/delete control. A live filtered-log check is MANUAL. |

Counts: PASS 6, PARTIAL 7, MANUAL 7.

## 3. Manual runs still needed (owner / real device)

1. Install the debug APK from `muse-development` on a real phone and play a full offline match (AT-01, AT-02, AT-41, AT-56).
2. Two phones on the live backend: private room create/join, Sathi invite, random match, chat, mic states, forfeit/reconnect (AT-05, AT-06, AT-13, AT-27, AT-29, AT-49, AT-50, AT-52, AT-60, AT-63, AT-65). AT-64 is now automated; a live re-check is optional, not required.
3. Four phones for AT-65 (shared turn + mic badges).
4. Voice permission denied run (AT-28); screen-reader pass (AT-35).
5. Admin console in a browser at phone + desktop sizes, with seeded users/reports (AT-ADM-03, 05, 12, 13, 17–19).
6. Visual half of AT-70: eyeball the rendered board against the owner's design images (the coordinate half is automated, AT-66 PASS).

## 4. Blocked items (exact owner input needed)

- **G-PLAYER** (decisions sheet §2): approve the seat baseline (Individual 2–4 incl. 2H+1AI/3H+1AI; Sathi four humans only) or state a different mix. Everything built follows the baseline as a proposal.
- **G-ADMIN / G-PRIVACY**: approve fixed sanction durations + appeal/unblock policy, and the retention/deletion periods. Sanctions currently take an explicit 1–365 day duration per action; deletion keeps anonymized match/report records while a case is open.
- **G-TECH / G-BACKEND**: approve the production Supabase project (or a dev project) and the LiveKit/ads providers, so the matchmaking, account-deletion and admin functions can be deployed and the live ATs run. No production keys were used or stored.
- **G-ADS**: approve the ad provider (AdMob) and the consent wording. Until then ad reporting stays honestly "Unavailable" (AT-40, AT-ADM-04/14).
- **G-NAME / G-IOS / G-LOCALIZATION / others**: unchanged from the decisions sheet — still unanswered; nothing in this run assumes them.
