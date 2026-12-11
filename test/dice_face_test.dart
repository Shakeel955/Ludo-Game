import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

/// Latest premium dice (owner screenshot 2026-11-29 12:47 PKT): the idle
/// die was a BLANK white square because `_DiePips(0)` paints no pips.
/// The idle die must now show a muted 6 — a real dice face ready to tap —
/// while rolled faces keep full-strength navy pips. Board size/layout are
/// untouched by this change and are regression-checked here.
void main() {
  group('diePipPoints', () {
    test('every face 1-6 renders the correct number of pips', () {
      for (var face = 1; face <= 6; face++) {
        expect(
          diePipPoints(face),
          hasLength(face),
          reason: 'face $face must paint $face pips',
        );
      }
    });

    test('pip positions are distinct and inside the face', () {
      for (var face = 1; face <= 6; face++) {
        final points = diePipPoints(face);
        expect(points.toSet(), hasLength(face));
        for (final p in points) {
          expect(p.dx, inInclusiveRange(0, 1));
          expect(p.dy, inInclusiveRange(0, 1));
        }
      }
    });

    test('face 0 paints nothing (the old blank-die bug)', () {
      expect(diePipPoints(0), isEmpty);
    });
  });

  group('idle display face', () {
    test('idle maps to a muted 6, rolled faces pass through', () {
      expect(dieIsIdle(0), isTrue);
      expect(dieDisplayFace(0), idleDieFace);
      expect(idleDieFace, 6);
      expect(diePipPoints(dieDisplayFace(0)), hasLength(6));
      for (var face = 1; face <= 6; face++) {
        expect(dieIsIdle(face), isFalse);
        expect(dieDisplayFace(face), face);
      }
    });
  });

  ({int value, bool muted}) diePainter(WidgetTester tester) {
    // The button also paints its shape border with a CustomPaint; pick
    // the dice-face painter specifically.
    final paints = tester.widgetList<CustomPaint>(
      find.descendant(
        of: find.byKey(const ValueKey('roll-die')),
        matching: find.byType(CustomPaint),
      ),
    );
    final paint = paints.firstWhere(
      (p) => p.painter.runtimeType.toString().contains('DiePips'),
    );
    final painter = paint.painter as dynamic;
    return (value: painter.value as int, muted: painter.muted as bool);
  }

  Future<void> pumpGame(
    WidgetTester tester, {
    required MatchState fixture,
    required int Function() rollDice,
    Size size = const Size(360, 640),
    double textScale = 1.0,
    Duration tumble = const Duration(milliseconds: 300),
  }) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = size;
    tester.platformDispatcher.textScaleFactorTestValue = textScale;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: rollDice,
          tumbleDuration: tumble,
          passHoldDelay: const Duration(milliseconds: 100),
        ),
      ),
    );
    await tester.pump();
  }

  MatchState redTokenOut() {
    final base = LudoRules.start(startingSeat: 0);
    return base.copyWith(
      players: [
        base.players[0].copyWith(progress: [0, -1, -1, -1]),
        base.players[1],
      ],
    );
  }

  testWidgets('Idle die shows muted 6 pips, never blank', (tester) async {
    await pumpGame(
      tester,
      fixture: LudoRules.start(startingSeat: 0),
      rollDice: () => 6,
    );
    expect(find.byIcon(Icons.casino_outlined), findsNothing);
    final painter = diePainter(tester);
    expect(painter.value, 6, reason: 'idle die must show face 6 pips');
    expect(painter.muted, isTrue, reason: 'idle 6 is the muted placeholder');
    final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
    expect(die.width, dieSizeDp);
    expect(die.height, dieSizeDp);
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      'Tap to roll',
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Human roll tumbles then settles full-strength on the value', (
    tester,
  ) async {
    await pumpGame(tester, fixture: redTokenOut(), rollDice: () => 3);
    expect(diePainter(tester).muted, isTrue);
    await tester.tap(find.byKey(const ValueKey('roll-die')));
    await tester.pump();
    // Mid-tumble the label says rolling.
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      contains('Rolling'),
    );
    await tester.pump(const Duration(milliseconds: 300));
    await tester.pump();
    final painter = diePainter(tester);
    expect(painter.value, 3);
    expect(painter.muted, isFalse, reason: 'rolled face is full-strength');
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      'Rolled 3',
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('AI roll settles on the rolled value', (tester) async {
    final fixture = LudoRules.start(
      startingSeat: 1,
      players: [
        PlayerState(color: PlayerColor.red, name: 'Human'),
        PlayerState(
          color: PlayerColor.yellow,
          name: 'Computer',
          seatType: SeatType.ai,
          progress: [0, -1, -1, -1],
        ),
      ],
    );
    const thinking = Duration(milliseconds: 200);
    const tumble = Duration(milliseconds: 300);
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 640);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          aiDelay: const Duration(milliseconds: 1),
          aiThinkingDelay: thinking,
          aiReadDelay: const Duration(milliseconds: 100),
          aiNoMoveDelay: const Duration(milliseconds: 500),
          tumbleDuration: tumble,
          aiNextInt: (_) => 0,
          rollDice: () => 3,
        ),
      ),
    );
    await tester.pump();
    await tester.pump(thinking);
    await tester.pump(tumble);
    await tester.pump();
    final painter = diePainter(tester);
    expect(painter.value, 3);
    expect(painter.muted, isFalse);
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      'Rolled 3',
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Board size identical before, during and after a roll', (
    tester,
  ) async {
    await pumpGame(tester, fixture: redTokenOut(), rollDice: () => 3);
    final before = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    await tester.tap(find.byKey(const ValueKey('roll-die')));
    await tester.pump(const Duration(milliseconds: 100));
    final during = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    await tester.pump(const Duration(milliseconds: 300));
    await tester.pump();
    final after = tester.getRect(find.byKey(const ValueKey('ludo-board')));
    // ignore: avoid_print
    print(
      'DICE-BOARD 360x640: before ${before.width}x${before.height} '
      'during ${during.width}x${during.height} '
      'after ${after.width}x${after.height}',
    );
    expect(during.width, closeTo(before.width, 0.5));
    expect(during.height, closeTo(before.height, 0.5));
    expect(during.top, closeTo(before.top, 0.5));
    expect(after.width, closeTo(before.width, 0.5));
    expect(after.height, closeTo(before.height, 0.5));
    expect(after.top, closeTo(before.top, 0.5));
    expect(find.byType(Scrollable), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets(
    'Die visual size is exactly 64dp in top-row and bottom-row turns',
    (tester) async {
      // Owner 2026-11-29: "ai k pas dice jta h tou size chota ho jta h
      // jab k human k pas aata h tou thora sa bra" — the die must be ONE
      // size on both sides. getRect measures the VISUAL size (after any
      // transform), so a scaling row would fail here.
      final base = LudoRules.start(startingSeat: 0);
      await pumpGame(tester, fixture: base, rollDice: () => 6);
      final topDie = tester.getRect(find.byKey(const ValueKey('roll-die')));
      expect(topDie.width, closeTo(dieSizeDp, 0.5));
      expect(topDie.height, closeTo(dieSizeDp, 0.5));
      await tester.pumpWidget(const SizedBox());
      // Bottom-row (Yellow) turn, same screen size.
      final yellowTurn = base.copyWith(activeSeat: 1);
      await pumpGame(tester, fixture: yellowTurn, rollDice: () => 6);
      final bottomDie = tester.getRect(
        find.byKey(const ValueKey('roll-die')),
      );
      expect(bottomDie.width, closeTo(topDie.width, 0.5));
      expect(bottomDie.height, closeTo(topDie.height, 0.5));
      expect(bottomDie.width, closeTo(dieSizeDp, 0.5));
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );

  testWidgets('Die paint is crisp: exact paint size, unscaled die', (
    tester,
  ) async {
    await pumpGame(
      tester,
      fixture: LudoRules.start(startingSeat: 0),
      rollDice: () => 6,
    );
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
    // Painted at exact widget size (no raster scaling = no blur).
    expect(paint.size, const Size(dieSizeDp - 8, dieSizeDp - 8));
    final dieRect = tester.getRect(find.byKey(const ValueKey('roll-die')));
    expect(dieRect.width, closeTo(dieSizeDp, 0.5));
    expect(dieRect.height, closeTo(dieSizeDp, 0.5));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Idle die fits at 320dp width, 2.0 text scale', (
    tester,
  ) async {
    await pumpGame(
      tester,
      fixture: LudoRules.start(startingSeat: 0),
      rollDice: () => 6,
      size: const Size(320, 640),
      textScale: 2.0,
    );
    final painter = diePainter(tester);
    expect(painter.value, 6);
    expect(painter.muted, isTrue);
    final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
    expect(die.width, dieSizeDp);
    expect(die.height, dieSizeDp);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
