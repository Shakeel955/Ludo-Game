import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show stateOf;

/// Owner requirement (2026-11-27): the game must have NO scrolling at
/// all. Previously the gameplay screen was a SingleChildScrollView and
/// `_revealRollControl` jumped it to the die on AI/opposite turns — the
/// "bottom box scrolls down" the owner saw. Gameplay now fits one
/// screen: the board takes the leftover height, rows scale down only
/// if they must, short controls sit in a bounded slot, and the Pass-to
/// handoff overlays the board. (Results keeps its own scroll.)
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

  void expectOneScreen(WidgetTester tester) {
    // No scrollable anywhere in gameplay.
    expect(find.byType(Scrollable), findsNothing);
    expect(find.byType(SingleChildScrollView), findsNothing);
    // Board, both player rows and the die are all present.
    expect(find.byType(BoardView), findsOneWidget);
    expect(find.byKey(const ValueKey('ludo-board')), findsOneWidget);
    expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
    expect(find.textContaining('Red'), findsWidgets);
    expect(find.textContaining('Yellow'), findsWidgets);
    // Board is square and inside the viewport.
    final board = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    expect(board.width, closeTo(board.height, 1));
    expect(board.width, greaterThan(0));
    final view = tester.view.physicalSize / tester.view.devicePixelRatio;
    expect(board.top, greaterThanOrEqualTo(0));
    expect(board.bottom, lessThanOrEqualTo(view.height + 1));
    expect(tester.takeException(), isNull);
  }

  for (final size in [const Size(360, 640), const Size(390, 844)]) {
    testWidgets('Gameplay fits one screen at $size', (tester) async {
      await pumpGame(tester, size: size);
      expectOneScreen(tester);
      await tester.pumpWidget(const SizedBox());
    });
  }

  testWidgets('Gameplay fits one screen at short Chrome size 800x500',
      (tester) async {
    await pumpGame(tester, size: const Size(800, 500));
    expectOneScreen(tester);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Gameplay fits one screen at 320dp width, 2.0 text scale',
      (tester) async {
    await pumpGame(tester, size: const Size(320, 640), textScale: 2.0);
    expectOneScreen(tester);
    // The 64dp die fits without overflow at 2.0 text scale.
    final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
    expect(die.width, 64);
    expect(die.height, 64);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Gameplay fits one screen at 360x640, 2.0 text scale',
      (tester) async {
    await pumpGame(tester, size: const Size(360, 640), textScale: 2.0);
    expectOneScreen(tester);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Handoff overlays the board without scrolling',
      (tester) async {
    final base = LudoRules.start(startingSeat: 0);
    final fixture = base.copyWith(
      activeSeat: 1,
      phase: TurnPhase.turnComplete,
      message: 'No legal movement remains. Unusable numbers discarded.',
    );
    await pumpGame(tester, size: const Size(360, 640), fixture: fixture);
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    expect(find.byKey(const ValueKey('handoff-card')), findsOneWidget);
    expect(find.text('Pass to Yellow'), findsOneWidget);
    expect(find.byType(Scrollable), findsNothing);
    expect(find.byType(BoardView), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
