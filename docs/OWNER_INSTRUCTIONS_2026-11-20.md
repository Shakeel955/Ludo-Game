# LUDO PROJECT — COMPLETE APPLICATION DEVELOPMENT

Project location: `D:\LudoProject\mobile`

Requirements: `D:\LudoProject\requirements`

## MAIN OBJECTIVE

Complete the Ludo application according to the canonical SRS v1.6, Owner Approval Sheet, all approved gameplay decisions, UI references and existing implementation documentation.

The owner has explicitly requested that development should now progress efficiently toward the complete application.

**Stop requesting approval for every minor UI adjustment or implementation detail.**

Work autonomously within approved requirements. Ask the owner only when a genuinely blocking requirement conflict, external service decision or required permission cannot be resolved from existing documentation.

## 1. PRESERVE EXISTING WORK

The first playable 2-player Same Phone implementation already exists.

Current reported verification:

- Flutter analyze: PASS
- Flutter tests: 60 PASS
- Approved Prototype #2 visual direction implemented
- Flat gold-ring tokens implemented
- Responsive refinements completed
- Existing gameplay engine separated from Flutter UI

Do not restart the project.

Do not unnecessarily rewrite working components.

Read the existing implementation and build upon it.

Preserve all existing passing tests.

## 2. COMPLETE OFFLINE MULTIPLAYER

Implement all approved Same Phone functionality:

- 2-player Individual
- 3-player Individual
- 4-player Individual
- 4-player Sathi Sathi

Implement complete player setup, color assignment, turn management, gameplay progression, rankings, winning and losing conditions.

Use the approved board geometry and gameplay rules.

Ensure inactive seats do not participate in turns.

Support full game completion rather than stopping at demonstration scenarios.

## 3. IMPLEMENT COMPLETE SATHI SATHI GAMEPLAY

Follow the approved team combinations:

- Red + Yellow
- Green + Blue

Implement all approved Sathi mechanics, including:

- Teammate token protection.
- Pair-breaking behavior.
- Capture rules and kill attribution.
- Safe-cell exceptions.
- Team victory rules.
- Finished-player teammate assistance.
- Six-based assistance unlock.
- Cancellation of a newly earned unlock following three consecutive sixes.
- Finished player rolling dice while the teammate selects their own tokens.
- Correct bonus dice ownership and turn handling.

Do not simplify or remove these custom rules.

## 4. COMPLETE COMPUTER AI MODE

Implement the AI functionality required by the SRS.

Requirements:

- AI must follow the same legal gameplay rules as human players.
- AI cannot manipulate dice outcomes.
- AI must not bypass capture, Home unlock, finishing or turn restrictions.
- AI must handle available legal moves correctly.
- The application must not freeze when AI has no legal move.
- Use the exact difficulty settings and behavior specified in the SRS; do not invent additional difficulty modes.

Add deterministic automated tests for AI decisions and complete matches.

## 5. ACCOUNTS AND PERSISTENCE

Implement only the account, profile, guest and persistence features explicitly required by the SRS.

Preserve the existing guest flow.

Ensure saved data is validated, consistent and recoverable according to approved requirements.

Do not create unapproved account features.

## 6. ONLINE MULTIPLAYER

Implement the approved private-room multiplayer system.

### Room Creation

- Host selects 2, 3 or 4 total real players.
- Host is included in the selected count.
- Private room only.
- No public matchmaking.
- Six-character uppercase alphanumeric room code.
- Missing players must not be automatically replaced by AI.

### Match Start

- Individual mode starts automatically when all required real players have joined.
- Four-player rooms support Individual and Sathi Sathi.
- In Sathi Sathi, the host selects team members.
- The system assigns colors based on the selected teams.
- Sathi Sathi starts after all four players join and the host confirms teams.
- Player count, colors and teams remain fixed after match start.

### Room Management

- Voluntary leave immediately releases the seat.
- Accidental disconnect reserves the seat for 90 seconds.
- Disconnected host retains host role for 90 seconds.
- If the host does not reconnect, assign host role to the earliest-joined remaining player.
- Preserve the room code during host transfer.
- Close an empty room when no connected or reserved players remain.

### Online Gameplay

- 30-second action timeout.
- 90-second reconnection window.
- Three consecutive missed turns trigger the approved forfeit behavior.
- Reconnecting players resume the existing authoritative game state when eligible.
- Prevent invalid, duplicated or out-of-turn moves.
- Use authoritative server-side validation for online gameplay and dice generation.

Read the SRS for all remaining online requirements.

Do not present mocked networking as a functioning online multiplayer implementation.

## 7. ADMIN FEATURES

Review the SRS and Owner Approval Sheet for the exact Admin scope.

Implement only approved Admin requirements in an appropriate local development environment.

Preserve security boundaries and role restrictions.

Do not access or modify production services without separate authorization.

## 8. UI/UX — APPROVED DESIGN

Use Prototype #2 and the latest approved flat gold-ring tokens throughout the application.

Maintain:

- Navy blue, ivory and gold visual direction.
- Consistent premium appearance.
- Correct board geometry.
- Mobile-first responsive layout.
- Readable player details.
- Accessible dice and token controls.
- Clear turn indicators.
- Consistent buttons and navigation.
- Appropriate touch targets.
- Proper safe-area handling.

Do not redesign existing screens without a documented need.

GotiRaaj remains a working title, not a permanently approved public brand name.

Build all remaining required screens according to the approved SRS and references.

## 9. DEVELOPMENT PROCESS

Work in the following order:

1. Audit the existing code and implementation report.
2. Finish all offline Individual modes.
3. Implement and test complete Sathi Sathi Mode.
4. Implement approved AI functionality.
5. Complete required account and persistence features.
6. Implement and verify online multiplayer.
7. Implement approved Admin requirements.
8. Complete cross-platform UI verification.
9. Run complete regression, integration and gameplay testing.
10. Resolve Android build requirements and generate a testable Android APK.

Continue automatically through locally authorized implementation tasks.

Do not stop after every small feature to request permission.

Provide concise milestone updates containing:

- Completed functionality.
- Tests passed or failed.
- Actual blockers.
- Next milestone.

## 10. STRICT TESTING REQUIREMENTS

Maintain and expand the existing automated test suite.

Verify:

- All approved dice rules.
- All movement rules.
- Capture and safe cells.
- Home unlock.
- Three consecutive sixes.
- Bonus roll chains.
- Individual rankings.
- Sathi protection and capture behavior.
- AI legal moves.
- Online turn validation.
- Reconnection and timeout behavior.
- Match completion.
- Responsive Flutter UI.

Test complete game scenarios, including edge cases.

Run:

`flutter analyze`

`flutter test`

And appropriate integration and Android build checks.

Never claim a test passed unless it actually ran successfully.

## 11. ANDROID BUILD

The previous Android debug build failed because NDK `28.2.13676358` was missing.

Inspect the configured Android SDK installation.

Resolve the NDK requirement using the correct supported version.

Check disk space before installing large SDK components. The C drive was previously low on free space.

Do not delete user files or move an existing SDK installation without permission.

Generate a debug APK when the environment is ready.

## 12. IMPORTANT RESTRICTIONS

- No unnecessary features.
- No unrelated refactoring.
- No removal of approved functionality.
- No arbitrary gameplay rule changes.
- No unapproved SDK or dependency upgrades.
- No destructive file operations.
- No production database changes.
- No deployment or Git push without permission.
- Preserve all existing project changes.
- Do not repeatedly ask the owner to approve minor implementation choices.

If production credentials, third-party infrastructure or a genuine business-rule decision is required, document that blocker clearly and continue with independent, safe development work.

## 13. DEFINITION OF DONE

The application is complete only when:

1. Every approved SRS requirement has been implemented or explicitly documented as blocked.
2. All required gameplay modes work.
3. All approved custom rules are implemented correctly.
4. UI follows the approved design.
5. Automated tests pass.
6. Relevant integration tests pass.
7. The Android application builds successfully.
8. A real device has been used for final verification.
9. No critical gameplay bugs remain.
10. A final requirements-to-implementation coverage report is delivered.

Do not mark the entire application complete prematurely.

**Start with the next unfinished major feature: 3-player and 4-player Individual Mode. Continue systematically toward the complete application.**