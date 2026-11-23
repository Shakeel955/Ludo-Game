# Ludo Project — Approved Requirements Consolidation & Development Instructions

You are continuing the existing Flutter Ludo project at:

`D:\LudoProject\mobile`

The requirements and approved design references are under:

`D:\LudoProject\requirements`

Read the complete canonical SRS v1.6, Owner Approval Sheet, `docs/INITIAL_SETUP.md`, all reference images and diagrams before making changes.

## 1. Mandatory Constraints

- Preserve all existing approved requirements and functionality.
- Do not introduce unapproved features.
- Do not replace the approved visual direction with a generic Ludo design.
- Use **Prototype #2** as the approved UI baseline.
- Use the latest approved **flat gold-ring tokens**.
- Use the currently installed Flutter 3.50.0 / Dart 3.14.0, subject to compatibility checks.
- Do not unnecessarily upgrade dependencies or restructure the project.
- Do not change unrelated files.
- Do not implement production backend services or Admin functionality at this stage.
- Treat the owner's latest explicit decisions as authoritative when they conflict with older SRS wording.
- Record such overrides transparently. Never silently delete older requirements.

## 2. Board and Initial Gameplay

Approved:

- Standard 15×15 Ludo board.
- 52 outer-track cells.
- Five Home-lane cells per color.
- Separate center finishing position.
- All active players start with four tokens in their respective yards.
- Six allows either introducing one token to its starting cell or moving an active token six spaces.
- Exact number is required to finish; overshooting is illegal.
- A player must personally capture an opponent before accessing their Home lane.
- Without that capture, a token reaching its Home entrance stops there instead of completing another outer lap.
- Use the approved safe starting cells and star cells as documented in the decision record.

Validate the actual coordinate mapping against the reference diagrams before implementation.

## 3. Dice and Movement

- Dice results must be fair, with equal probability for values 1–6.
- Players complete their rolling phase before moving tokens.
- Each individual dice result is used as one complete movement and cannot be split.
- Multiple pending results may be assigned to the same token or different tokens.
- Players may choose the order in which pending results are applied.
- If a pending number has no legal movement, discard only that number.
- Previously completed valid movements must never be reversed merely because another pending number is unusable.
- If a legal movement exists, the player cannot voluntarily skip it.
- Every six permits an additional roll.
- Three consecutive sixes cancel the entire **current unconsumed roll batch** before movement.
- Previously completed movement batches remain valid.
- The six streak resets according to the previously approved rules.

Implement explicit game-state phases for rolling, movement, bonuses and turn completion.

## 4. Capture and Bonus Rolls

- A token captures exposed enemy tokens by exact landing, not by passing over them.
- A normal movement can capture multiple exposed enemy tokens on the landing square.
- One successful movement produces at most one capture bonus roll, even if multiple tokens are captured.
- Each token finishing at the center earns one finish bonus, subject to the approved terminal-game rules.
- A six bonus and a capture/finish bonus are independent where applicable.
- Capture/finish bonus dice are used during the same turn.
- When multiple bonus rolls have been earned, complete their rolling batch before applying movements.
- Sixes rolled as bonuses also grant extra rolls.
- Bonus movements can earn additional capture/finish bonuses.
- Each bonus batch independently follows the approved three-consecutive-sixes cancellation behavior.
- Never reverse earlier completed movement batches.

Use deterministic event/state transitions and avoid double-awarding bonuses.

## 5. Individual Mode

- Each player controls their own four tokens.
- Same-owner tokens can share ordinary squares without automatically forming an invulnerable blockade.
- Preserve approved safe-cell protection rules.
- The first player to finish all four tokens receives first rank.
- Remaining players continue for subsequent ranks.
- When only one unfinished player remains, assign the final rank with the label **LOSER**, without artificially finishing their tokens.

## 6. Sathi Sathi Mode

Supported in four-player games.

Teams:

- Red + Yellow
- Green + Blue

Approved rules:

- Tokens from both allied colors sharing a square form the approved protected Sathi group.
- Protection remains while both allied colors are present.
- An intact protected pair is not captured merely because an enemy pair lands on the same square.
- Apply the approved special pair-break capture rules, including the safe-cell exception.
- Preserve deterministic capture attribution according to the earlier approved arrival-order and seat-order rules.
- Off-turn pair-break capture does not earn a bonus roll.
- If a player finishes all four tokens, their scheduled dice turns continue.
- That finished player must first roll a six to unlock helping their teammate.
- The first unlocking six does not itself move the teammate's token.
- The unlock persists after a successfully completed turn.
- If the unlocking roll batch is cancelled by three consecutive sixes, the new unlock is also cancelled.
- Once assistance is unlocked, the finished player rolls the dice on their scheduled turns.
- **The teammate personally selects and moves their own tokens** using those results.
- Any capture/finish bonus earned through those assisted movements is rolled by the player whose scheduled turn is active.
- All approved deferred rolling and movement rules still apply.

## 7. Online Multiplayer Requirements — Document Now, Implement Later

Approved:

- Private rooms only; no public matchmaking.
- Total players: 2, 3 or 4, including the host.
- Every selected seat requires a real human player.
- Do not automatically replace missing participants with AI.
- Host selects the total player count when creating the room.
- Player count remains fixed afterward.
- Unique six-character uppercase alphanumeric room codes.
- Individual matches start automatically when all required players have joined.
- Four-player rooms additionally offer Individual or Sathi Sathi mode.
- In Sathi Sathi mode, host selects teammate pairings.
- System assigns the corresponding team colors automatically.
- Sathi Sathi matches start after all four players join and the host confirms teams.
- Team assignments and colors become fixed when the match starts.

Pre-match room behavior:

- A voluntarily departing player frees their seat immediately.
- An accidentally disconnected player retains their reserved seat for 90 seconds.
- A disconnected host retains their host role for 90 seconds.
- If the host does not reconnect in time, transfer the host role to the earliest-joined remaining player.
- If the host voluntarily leaves, transfer the role to the earliest-joined remaining player.
- Retain the existing room code during host transfer.
- Close the room when no connected or reserved players remain.

In-match online behavior:

- 30-second action timeout.
- 90-second reconnection window.
- Three consecutive missed turns result in forfeiture.
- Reconnecting players resume from the authoritative game state where allowed.

Do not implement the online backend before its separate authorization.

## 8. UI/UX Development

The owner approved implementing the game engine and Flutter UI together.

- Follow Prototype #2, not the older prototype.
- Preserve the approved premium visual hierarchy, colors, board layout and responsive behavior.
- Use the approved flat gold-ring token design.
- Do not add new gameplay screens, buttons or decorative controls unless they are required by the SRS or approved flow.
- Keep game rules separate from UI rendering.
- Keep the UI responsive to the engine's authoritative state.

## 9. Automated Tests

Write tests alongside each implemented rule.

At minimum, cover:

- Board coordinate validity and partitioning.
- Starting token states.
- Dice roll phases and additional sixes.
- Three-consecutive-sixes cancellation.
- Player-selected pending number order.
- Single-token application of each dice result.
- Illegal and unusable movements.
- Personal-capture Home-lane unlock.
- Exact finish and overshoot.
- Safe cells and ordinary capture.
- Multiple-token capture.
- Sathi protection and pair-break behavior.
- Capture and finish bonus chains.
- Sathi finished-player assistance and unlock cancellation.
- Individual ranking and LOSER designation.

Avoid flaky randomness-dependent tests; inject deterministic dice sequences.

## 10. Required Execution Order

1. Inspect the current repository and verify existing changes.
2. Consolidate all owner-approved decisions into a clearly traceable decision record.
3. Compare that record against SRS v1.6 and the Owner Approval Sheet.
4. Document contradictions and their approved resolutions.
5. Identify only unresolved details that genuinely block correct implementation.
6. If none remain in the selected implementation slice, implement the first vertical slice of offline gameplay with its matching approved Flutter UI.
7. Add automated tests for that slice.
8. Run `flutter analyze` and `flutter test`.
9. Report changed files, implemented requirements, verification results and remaining work.

Do not claim the entire game is complete after the first slice.

Do not modify production services, create online infrastructure, change Admin functionality, or push/deploy anything without separate permission.

**Important:** The conversation contains owner-approved rule decisions that may not yet exist in project files. Cross-check the supplied decision record and request any missing authoritative detail before implementing ambiguous mechanics.