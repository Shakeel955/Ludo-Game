# Targeted Welcome and Gameplay refinements — 20 November 2026

The owner identified `build/review/ui_after` as the screenshots for this review.
Reviewed its Welcome, shared-square Gameplay and Yellow-turn captures before
editing. That folder remains unchanged. New screenshots are in
`build/review/ui_targeted`.

The approved Prototype #2 shell, navy/ivory/gold palette, working title, round
Home-side profiles, one active-player die and flat gold-ring counters remain.
This is a focused refinement of the existing application.

## Findings and exact changes

1. **Welcome:** the width-only illustration size and fixed gaps consumed too
   much height on a 360x640 screen. Below 600dp of available body height, the
   illustration now accounts for height and the decorative gaps are reduced.
   The existing Play as Guest button is fully visible before scrolling at all
   three requested sizes, including 24dp top/bottom safe areas.
2. **Player information:** player rows now use the available content width
   independently of the board width, so names, die and Home/capture status have
   room. Reduced the two board/profile gaps from 8dp to 6dp and aligned status
   text with the avatar. On short screens the active profile also shows the
   current Roll first/Bonus rolls status beside the die.
3. **Board fit:** retained the existing square-board layout. On short screens,
   its minimum width is now 86% of the content width instead of 72%, avoiding an
   unnecessarily tiny board. Taller layouts retain their previous minimum and
   their tested ability to fit a normal movement batch without scrolling.
4. **Dice access:** when rolling is required, check whether the existing 48dp
   die is fully visible. If it is outside the viewport, bring it into view
   immediately after layout. Already-visible dice do not cause scrolling.
   This also handles capture-bonus rolls after scrolling to token controls.
   No additional or duplicate roll control was added.
5. **Token numbers:** enlarged the numeral from 0.90 to 1.32 times the counter
   radius (about 47%), increased its weight and modestly enlarged the ivory
   center for contrast. Outer token size, ring material, centers and stack
   offsets are unchanged. The shorter rolling instruction now reads:
   “Tap your die. Finish all rolls before moving.”

At phone scale, single-counter numerals are clearer. Compact stack numerals
remain small because they share one exact board cell. The existing large,
labelled R1–R4/Y1–Y4 action buttons remain the readable selection method; this
review does not claim that every stacked numeral meets ordinary body-text size.

## Files changed

- `lib/app/ludo_app.dart` — height-aware Welcome illustration/gaps; the divider
  helper accepts spacing while retaining its existing default elsewhere.
- `lib/features/game_board/game_screen.dart` — profile placement, short-height
  board minimum, visible roll status, die visibility and concise instruction.
- `lib/features/game_board/board_view.dart` — numeral weight/size and inner ivory
  contrast area only.
- `test/ui_review_test.dart` — retained all prior cases; added 360x640 coverage
  at 100%/200% text and six direct-tap scenarios for both players at all requested
  sizes. Optional capture output now also supports 1x pixel density.
- `docs/UI_TARGETED_REFINEMENTS_2026-11-20.md` — this report.

The rules engine, board coordinate fixture, original 40 rules/flow tests,
dependencies, SDK settings and previous approval/review records are unchanged.
No gameplay rules, movement, scoring, screens, online/Admin functionality,
build configuration or product controls were added or changed.

## Screenshots

These targeted PNGs use actual Flutter widgets and SDK fonts at **1x logical
pixel density**, with 24dp status/navigation insets. They show an injected
capture fixture, including two same-cell counters, to inspect labels and bonus
access without playing an entire match.

| Viewport | Welcome | Red active | Yellow active | Bonus roll |
|---|---|---|---|---|
| 360x640 | [image](../build/review/ui_targeted/targeted_welcome_360x640_red.png) | [image](../build/review/ui_targeted/targeted_gameplay_360x640_red.png) | [image](../build/review/ui_targeted/targeted_gameplay_360x640_yellow.png) | [image](../build/review/ui_targeted/targeted_bonus_360x640_red.png) |
| 390x844 | [image](../build/review/ui_targeted/targeted_welcome_390x844_red.png) | [image](../build/review/ui_targeted/targeted_gameplay_390x844_red.png) | [image](../build/review/ui_targeted/targeted_gameplay_390x844_yellow.png) | [image](../build/review/ui_targeted/targeted_bonus_390x844_red.png) |
| 430x932 | [image](../build/review/ui_targeted/targeted_welcome_430x932_red.png) | [image](../build/review/ui_targeted/targeted_gameplay_430x932_red.png) | [image](../build/review/ui_targeted/targeted_gameplay_430x932_yellow.png) | [image](../build/review/ui_targeted/targeted_bonus_430x932_red.png) |

The folder also includes pending-number selection, the previous four-screen
capture matrix, 200% text, 360x800 and the 1280x900 desktop-sized layout. The
360x640 selection area can scroll to retain readable board/48dp action sizes;
the die returns into view when rolling resumes. Larger text also retains
scrolling. These are Flutter widget-render checks, not Android device testing.

```powershell
flutter analyze
flutter test --dart-define=UI_REVIEW_DIR=build/review/ui_targeted
```

## Verification

- `flutter analyze`: **PASS**, no issues (26.8 seconds).
- `flutter test --dart-define=UI_REVIEW_DIR=build/review/ui_targeted`: **PASS**,
  all **60 tests** (62 seconds): all previous 52 plus 8 new cases.
- The new cases cover 360x640 at 100%/200% text and direct primary/die taps for
  Red and Yellow at 360x640, 390x844 and 430x932. They verify the die is visible
  after scrolling to a capture action, that bonus results remain `[6,6,1]`, and
  that another roll does not scroll an already-visible die. These tests use
  24dp top/bottom safe areas and retain targets at least 44dp.
- All prior geometry, deferred dice, cancellation, capture, finish, handoff,
  duplicate-action, Rules, keyboard, safe-area and desktop-sized checks pass.
- Generated **77** PNGs: 24 targeted 1x screenshots and 53 reference-matrix 2x
  captures. The owner's original 43 captures in `ui_after` are preserved.
- SHA-256 comparison with the pre-edit snapshot confirms that the only existing
  files changed are the three UI files and `test/ui_review_test.dart`; this
  report is the only new source/documentation file. Rules, coordinates,
  original tests, dependencies and prior documentation remain unchanged.
- No Android build, device deployment, push or SDK/dependency upgrade performed.
