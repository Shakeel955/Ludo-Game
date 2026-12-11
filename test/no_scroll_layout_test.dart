import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show stateOf, tap;

/// Owner requirements: the game must have NO scrolling, the board must
/// be LARGE (the 2026-11-28 Chrome screenshots showed a tiny board
/// because both player rows and the board each took 1/3 of the column
/// height via Flexible+Expanded), the Pass-to handoff card must never
/// cover the board, and the idle die must show the premium dice face
/// (never a small outline icon). (Results keeps its own scroll.)
void main() {
  Future<void> pumpGame(
    WidgetTester tester, {
    required Size size,
    double textScale = 1.0,
    MatchState? fixture,
  }) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = size;
    tester.platformDispatcher.textScaleFactorTestValue = textScale;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    final state = fixture ?? LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: state,
          newMatch: () => state,
          rollDice: () => 6,
        ),
      ),
    );
    await tester.pump();
  }

  /// The 480-capped pane width the game is laid out in (PageShell).
  double paneWidth(WidgetTester tester) {
    final view = tester.view.physicalSize / tester.view.devicePixelRatio;
    return view.width > 480 ? 480 : view.width;
  }

  void expectOneScreen(WidgetTester tester, {required bool tall}) {
    // No scrollable anywhere in gameplay.
    expect(find.byType(Scrollable), findsNothing);
    expect(find.byType(SingleChildScrollView), findsNothing);
    // Board, both player rows and the die are all present.
    expect(find.byType(BoardView), findsOneWidget);
    expect(find.byKey(const ValueKey('ludo-board')), findsOneWidget);
    expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
    expect(find.textContaining('Red'), findsWidgets);
    expect(find.textContaining('Yellow'), findsWidgets);
    // Board is square, fully inside the viewport, and LARGE.
    final board = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    final view = tester.view.physicalSize / tester.view.devicePixelRatio;
    final pane = paneWidth(tester);
    // ignore: avoid_print
    print(
      'BOARD ${view.width}x${view.height}: ${board.width}x${board.height} '
      '(${((board.width / pane) * 100).toStringAsFixed(0)}% of pane)',
    );
    expect(board.width, closeTo(board.height, 1));
    expect(board.width, greaterThan(0));
    expect(board.top, greaterThanOrEqualTo(0));
    expect(board.bottom, lessThanOrEqualTo(view.height + 1));
    expect(board.left, greaterThanOrEqualTo(0));
    expect(board.right, lessThanOrEqualTo(view.width + 1));
    if (tall) {
      // Tall viewports: the board must fill the pane width (the tiny
      // ~1/3-width board in the owner's screenshots must fail here).
      // Maximum-board layout (owner 2026-11-29, competitor screenshot:
      // "extra space ni chori hui koi"): at least 95% of pane width.
      expect(
        board.width,
        greaterThanOrEqualTo(pane * 0.95),
        reason: 'board must be at least 95% of the pane width',
      );
    } else {
      // Short viewports: the board is bounded by height, but it must
      // still use the leftover height (not collapse to a third).
      expect(board.width, greaterThanOrEqualTo(180));
    }
    expect(tester.takeException(), isNull);
  }

  for (final size in [
    const Size(360, 640),
    const Size(390, 844),
    const Size(480, 900),
  ]) {
    testWidgets('Large board fits one screen at $size', (tester) async {
      await pumpGame(tester, size: size);
      expectOneScreen(tester, tall: true);
      await tester.pumpWidget(const SizedBox());
    });
  }

  testWidgets('Gameplay fits one screen at short Chrome size 800x500', (
    tester,
  ) async {
    await pumpGame(tester, size: const Size(800, 500));
    expectOneScreen(tester, tall: false);
    await tester.pumpWidget(const SizedBox());
  });

  // Maximum-board sizes (owner 2026-11-29): exact board px per screen
  // size, locked so the board can never silently shrink again. Width-
  // limited sizes use pane-4 (2dp side padding each side); short
  // sizes are height-limited by the fixed header/rows/controls.
  for (final (size, expected) in [
    (const Size(360, 640), 356.0), // was 350 (321 before maximum-board)
    (const Size(390, 844), 386.0), // was 382
    (const Size(320, 568), 286.0), // height-limited (was 278)
    (const Size(480, 900), 476.0), // was 472
    (const Size(800, 600), 318.0), // Chrome landscape, height-limited
  ]) {
    testWidgets('Maximum board size at $size', (tester) async {
      await pumpGame(tester, size: size);
      expect(find.byType(Scrollable), findsNothing);
      final board = tester.getRect(find.byKey(const ValueKey('ludo-board')));
      final pane = paneWidth(tester);
      // ignore: avoid_print
      print(
        'MAX-BOARD ${size.width}x${size.height}: ${board.width}x'
        '${board.height} (${((board.width / pane) * 100).toStringAsFixed(1)}% of pane)',
      );
      expect(board.width, closeTo(board.height, 1));
      expect(
        board.width,
        greaterThanOrEqualTo(expected - 1),
        reason: 'board must stay at maximum size for $size',
      );
      expect(board.bottom, lessThanOrEqualTo(size.height + 1));
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    });
  }

  testWidgets('Board size identical across turn change at 320x568', (
    tester,
  ) async {
    final base = LudoRules.start(startingSeat: 0);
    await pumpGame(tester, size: const Size(320, 568), fixture: base);
    final before = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    await tester.pumpWidget(const SizedBox());
    final fixture = base.copyWith(
      activeSeat: 1,
      phase: TurnPhase.turnComplete,
      message: 'No legal movement remains. Unusable numbers discarded.',
    );
    await pumpGame(tester, size: const Size(320, 568), fixture: fixture);
    expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
    expect(find.byType(Scrollable), findsNothing);
    final board = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    // ignore: avoid_print
    print(
      'FIXED-LAYOUT 320x568: rolling ${before.width}x${before.height}; '
      'turnComplete ${board.width}x${board.height}',
    );
    expect(board.width, closeTo(before.width, 0.5));
    expect(board.height, closeTo(before.height, 0.5));
    expect(board.top, closeTo(before.top, 0.5));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Large board at 320dp width, 2.0 text scale', (tester) async {
    await pumpGame(tester, size: const Size(320, 640), textScale: 2.0);
    expectOneScreen(tester, tall: true);
    // The die (dieSizeDp) fits without overflow at 2.0 text scale.
    final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
    expect(die.width, dieSizeDp);
    expect(die.height, dieSizeDp);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Large board at 360x640, 2.0 text scale', (tester) async {
    await pumpGame(tester, size: const Size(360, 640), textScale: 2.0);
    expectOneScreen(tester, tall: true);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Idle die shows the premium face, not an outline icon', (
    tester,
  ) async {
    await pumpGame(tester, size: const Size(390, 844));
    // Before the first roll (lastRoll == 0) the die must still be the
    // glossy premium die showing a muted 6 — never blank (owner
    // screenshot 2026-11-29: blank white square) and never a casino
    // outline icon.
    expect(find.byIcon(Icons.casino_outlined), findsNothing);
    final paint = tester
        .widgetList<CustomPaint>(
          find.descendant(
            of: find.byKey(const ValueKey('roll-die')),
            matching: find.byType(CustomPaint),
          ),
        )
        .firstWhere(
          (p) => p.painter.runtimeType.toString().contains('DiePips'),
        );
    final painter = paint.painter as dynamic;
    expect(painter.value, 6, reason: 'idle die shows face 6 pips');
    expect(painter.muted, isTrue, reason: 'idle 6 is muted placeholder');
    final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
    expect(die.width, dieSizeDp);
    expect(die.height, dieSizeDp);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('No Pass-to card; board size identical across turn change', (
    tester,
  ) async {
    final base = LudoRules.start(startingSeat: 0);
    // Rolling phase (plain turn, empty controls slot).
    await pumpGame(tester, size: const Size(480, 900), fixture: base);
    final before = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    await tester.pumpWidget(const SizedBox());
    // Turn-complete phase (the old Pass-to card state, with a no-move
    // reason) at the same size.
    final fixture = base.copyWith(
      activeSeat: 1,
      phase: TurnPhase.turnComplete,
      message: 'No legal movement remains. Unusable numbers discarded.',
    );
    await pumpGame(tester, size: const Size(480, 900), fixture: fixture);
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    // Owner requirement: no Pass-to box anywhere.
    expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
    expect(find.textContaining('Pass to'), findsNothing);
    expect(find.byKey(const ValueKey('no-move-inline')), findsOneWidget);
    expect(find.byType(Scrollable), findsNothing);
    expect(find.byType(BoardView), findsOneWidget);
    final board = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    // ignore: avoid_print
    print(
      'FIXED-LAYOUT 480x900: rolling board ${before.width}x${before.height} '
      'top=${before.top}; turnComplete board ${board.width}x${board.height} '
      'top=${board.top}',
    );
    expect(board.width, greaterThan(0));
    expect(board.width, closeTo(board.height, 1));
    // THE owner bug: board must not resize when the turn changes.
    expect(board.width, closeTo(before.width, 0.5));
    expect(board.height, closeTo(before.height, 0.5));
    expect(board.top, closeTo(before.top, 0.5));
    expect(board.bottom, lessThanOrEqualTo(900 + 1));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Board size identical across turn change at 360x640', (
    tester,
  ) async {
    final base = LudoRules.start(startingSeat: 0);
    await pumpGame(tester, size: const Size(360, 640), fixture: base);
    final before = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    await tester.pumpWidget(const SizedBox());
    final fixture = base.copyWith(
      activeSeat: 1,
      phase: TurnPhase.turnComplete,
      message: 'No legal movement remains. Unusable numbers discarded.',
    );
    await pumpGame(tester, size: const Size(360, 640), fixture: fixture);
    expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
    expect(find.byType(Scrollable), findsNothing);
    final board = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    // ignore: avoid_print
    print(
      'FIXED-LAYOUT 360x640: rolling ${before.width}x${before.height}; '
      'turnComplete ${board.width}x${board.height}',
    );
    expect(board.width, greaterThan(0));
    expect(board.width, closeTo(before.width, 0.5));
    expect(board.height, closeTo(before.height, 0.5));
    expect(board.top, closeTo(before.top, 0.5));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Board size identical with pending-number chips visible', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    final dice = [6, 3].iterator;
    final base = LudoRules.start(startingSeat: 0);
    final fixture = base.copyWith(
      players: [
        base.players[0].copyWith(progress: [0, -1, -1, -1]),
        base.players[1],
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () {
            dice.moveNext();
            return dice.current;
          },
        ),
      ),
    );
    await tester.pump();
    final before = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    // Two rolls (6 then 3): movement phase with two pending chips in
    // the fixed slot.
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).phase, TurnPhase.movement);
    expect(find.byKey(const ValueKey('number-0')), findsOneWidget);
    expect(find.byKey(const ValueKey('number-1')), findsOneWidget);
    final board = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    // ignore: avoid_print
    print(
      'FIXED-LAYOUT chips 390x844: empty ${before.width}x${before.height} '
      'top=${before.top}; chips ${board.width}x${board.height} '
      'top=${board.top}',
    );
    expect(board.width, closeTo(before.width, 0.5));
    expect(board.height, closeTo(before.height, 0.5));
    expect(board.top, closeTo(before.top, 0.5));
    expect(find.byType(Scrollable), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
