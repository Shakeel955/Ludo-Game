import 'dart:io';
import 'dart:convert';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart' show FontLoader;
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';

Future<void> tap(WidgetTester tester, Finder finder) async {
  await tester.ensureVisible(finder);
  await tester.pump(const Duration(milliseconds: 100));
  await tester.tap(finder);
  await tester.pump();
  await tester.pump(const Duration(milliseconds: 400));
  await tester.pump();
}

Future<void> openGame(WidgetTester tester, MainApp app) async {
  await tester.pumpWidget(app);
  await tap(tester, find.text('Play as Guest'));
  await tap(tester, find.text('Same Phone'));
  await tap(tester, find.text('Start Game'));
  await tester.pump(const Duration(milliseconds: 100));
}

MatchState stateOf(WidgetTester tester) =>
    tester.widget<BoardView>(find.byType(BoardView)).state;

/// The tap target drawn on the board for one token (FR-032/070). Legal
/// tokens carry an onTap; any other token is present but inert.
GestureDetector boardToken(WidgetTester tester, String id) =>
    tester.widget<GestureDetector>(find.byKey(ValueKey('board-token-$id')));

void main() {
  setUpAll(() async {
    if (!const bool.fromEnvironment('CAPTURE_REVIEW')) return;
    final config = jsonDecode(
      File('.dart_tool/package_config.json').readAsStringSync(),
    ) as Map<String, dynamic>;
    final flutter = (config['packages'] as List).firstWhere(
      (p) => p['name'] == 'flutter',
    );
    final root = Uri.parse('${flutter['rootUri']}/');
    final fonts = root.resolve('../../bin/cache/artifacts/material_fonts/');
    final loader = FontLoader('Roboto');
    for (final name in ['roboto-regular.ttf', 'roboto-bold.ttf']) {
      loader.addFont(
        File.fromUri(fonts.resolve(name))
            .readAsBytes()
            .then(ByteData.sublistView),
      );
    }
    await loader.load();
    final icons = FontLoader('MaterialIcons');
    icons.addFont(
      File.fromUri(fonts.resolve('materialicons-regular.otf'))
          .readAsBytes()
          .then(ByteData.sublistView),
    );
    await icons.load();
  });
  testWidgets(
    'Guest -> Same Phone; Yellow fixture starts; deferred [6,1] then handoff',
    (tester) async {
      final dice = [6, 1, 6].iterator;
      await openGame(
        tester,
        MainApp(
          nextInt: (bound) {
            expect(bound, 2);
            return 1;
          },
          rollDice: () {
            expect(dice.moveNext(), isTrue);
            return dice.current;
          },
        ),
      );
      expect(stateOf(tester).active.name, 'Yellow');
      expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
      expect(find.textContaining('Mic'), findsNothing);
      expect(find.textContaining('Chat'), findsNothing);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).phase, TurnPhase.rolling);
      // Board tokens are always drawn, but none is tappable while rolling.
      expect(boardToken(tester, 'Y1').onTap, isNull);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).phase, TurnPhase.movement);
      final one = tester.widget<OutlinedButton>(
        find.byKey(const ValueKey('number-1')),
      );
      expect(one.onPressed, isNull);
      await tap(tester, find.byKey(const ValueKey('number-0')));
      expect(boardToken(tester, 'Y1').onTap, isNotNull);
      final target = tester.getSize(find.byKey(const ValueKey('board-token-Y1')));
      expect(target.width, greaterThanOrEqualTo(28));
      expect(target.height, greaterThanOrEqualTo(28));
      await tap(tester, find.byKey(const ValueKey('board-token-Y1')));
      expect(stateOf(tester).players[1].progress[0], 0);
      // One pending number left: already selected, no chip to tap.
      await tap(tester, find.byKey(const ValueKey('board-token-Y1')));
      expect(stateOf(tester).players[1].progress[0], 1);
      expect(find.textContaining('Pass to'), findsNothing);
      // No Ready button any more: one tap on the die accepts the handoff
      // and rolls for Red (a 6, so Red is still rolling for a bonus).
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).active.name, 'Red');
      expect(stateOf(tester).phase, TurnPhase.rolling);
      expect(tester.takeException(), isNull);
    },
  );
  testWidgets('three sixes cancel all pending moves on screen', (tester) async {
    await openGame(tester, MainApp(nextInt: (_) => 0, rollDice: () => 6));
    for (var i = 0; i < 3; i++) {
      await tap(tester, find.byKey(const ValueKey('roll-die')));
    }
    // Pump through the held instant pass (tumble + hold on the die).
    await tester.pump(const Duration(milliseconds: 1600));
    expect(stateOf(tester).players[0].progress, [-1, -1, -1, -1]);
    expect(stateOf(tester).pending, isEmpty);
    expect(find.textContaining('Pass to'), findsNothing);
    expect(tester.takeException(), isNull);
  });
  testWidgets(
    'queued duplicate die taps consume exactly one roll; the die then hands off',
    (tester) async {
      var rolls = 0;
      await openGame(
        tester,
        MainApp(
          nextInt: (_) => 0,
          rollDice: () {
            rolls++;
            return 1;
          },
        ),
      );
      final die = tester
          .widget<FilledButton>(find.byKey(const ValueKey('roll-die')))
          .onPressed!;
      die();
      die();
      await tester.pump();
      expect(rolls, 1);
      // Red rolled a 1, which cannot leave the yard, so the turn passes —
      // held on Red's die first (tumble + hold), then applied.
      await tester.pump(const Duration(milliseconds: 1600));
      expect(stateOf(tester).active.name, 'Yellow');
      expect(stateOf(tester).phase, TurnPhase.turnComplete);
      expect(find.textContaining('Pass to'), findsNothing);
      expect(find.text('Ready to roll'), findsNothing);
      expect(find.byKey(const ValueKey('ready-turn')), findsNothing);
      // One tap on the die accepts the handoff and rolls for Yellow.
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(rolls, 2);
      await tester.pump(const Duration(milliseconds: 1600));
      expect(stateOf(tester).active.name, 'Red');
      expect(stateOf(tester).phase, TurnPhase.turnComplete);
      expect(find.textContaining('Pass to'), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );
  testWidgets(
    'queued duplicate token tap consumes exactly one pending result',
    (tester) async {
      var count = 0;
      await openGame(
        tester,
        MainApp(nextInt: (_) => 0, rollDice: () => count++ == 0 ? 6 : 1),
      );
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tap(tester, find.byKey(const ValueKey('number-0')));
      final token = boardToken(tester, 'R1').onTap!;
      token();
      token();
      await tester.pump();
      expect(stateOf(tester).players[0].progress[0], 0);
      expect(stateOf(tester).pending.single.value, 1);
      expect(tester.takeException(), isNull);
    },
  );
  testWidgets('Rules drawer preserves pending rolls; leave can be cancelled', (
    tester,
  ) async {
    await openGame(tester, MainApp(nextInt: (_) => 0, rollDice: () => 6));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    final before = stateOf(tester);
    await tap(tester, find.byTooltip('Rules'));
    await tap(tester, find.text('Close Rules'));
    expect(stateOf(tester), same(before));
    await tap(tester, find.byTooltip('Back'));
    await tap(tester, find.text('Keep Playing'));
    expect(stateOf(tester), same(before));
    expect(tester.takeException(), isNull);
  });
  testWidgets(
    'winning transition shows true WINNER/LOSER and Play Again starts anew',
    (tester) async {
      var games = 0;
      await openGame(
        tester,
        MainApp(
          rollDice: () => 1,
          matchFactory: (r, y) {
            final base = LudoRules.start(
              startingSeat: 0,
              redName: r,
              yellowName: y,
            );
            if (games++ > 0) return base;
            return base.copyWith(
              players: [
                base.players[0].copyWith(
                  progress: [56, 56, 56, 55],
                  hasCaptured: true,
                ),
                base.players[1],
              ],
            );
          },
        ),
      );
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      // A single pending number is already selected: tap the token itself.
      await tap(tester, find.byKey(const ValueKey('board-token-R4')));
      expect(find.text('Match Results'), findsOneWidget);
      expect(find.text('1. Red — WINNER'), findsOneWidget);
      expect(find.text('2. Yellow — LOSER'), findsOneWidget);
      await tap(tester, find.text('Play Again'));
      expect(stateOf(tester).players[0].progress, [-1, -1, -1, -1]);
      expect(stateOf(tester).ranks, isEmpty);
      expect(tester.takeException(), isNull);
    },
  );
  for (final width in [320.0, 360.0, 390.0, 430.0]) {
    for (final scale in [1.0, 2.0]) {
      testWidgets('board and controls fit ${width}dp, text ${scale}x', (
        tester,
      ) async {
        tester.view.devicePixelRatio = 1;
        tester.view.physicalSize = Size(width, 900);
        tester.platformDispatcher.textScaleFactorTestValue = scale;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);
        addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
        var rolled = 0;
        await openGame(
          tester,
          MainApp(nextInt: (_) => 0, rollDice: () => ++rolled <= 2 ? 6 : 1),
        );
        final board = tester.getSize(find.byType(BoardView));
        expect(board.width, board.height);
        expect(board.width, lessThanOrEqualTo(width));
        await tap(tester, find.byKey(const ValueKey('roll-die')));
        await tap(tester, find.byKey(const ValueKey('roll-die')));
        // While still rolling, no token can accidentally consume a result.
        expect(stateOf(tester).players[0].progress, [-1, -1, -1, -1]);
        expect(tester.takeException(), isNull);
        if (const bool.fromEnvironment('CAPTURE_REVIEW')) {
          if (width == 390 && scale == 1) {
            await tap(tester, find.byKey(const ValueKey('roll-die')));
            await tap(tester, find.byKey(const ValueKey('number-0')));
            await tap(tester, find.byKey(const ValueKey('board-token-R1')));
            await tap(tester, find.byKey(const ValueKey('number-1')));
            await tap(tester, find.byKey(const ValueKey('board-token-R2')));
            // One pending number left: already selected, no chip to tap.
            Scrollable.of(tester.element(find.byType(BoardView))).position
                .jumpTo(0);
            await tester.pump();
            final boundary = tester.renderObject<RenderRepaintBoundary>(
              find
                  .ancestor(
                    of: find.byKey(const ValueKey('gameplay-capture')),
                    matching: find.byType(RepaintBoundary),
                  )
                  .first,
            );
            await tester.runAsync(() async {
              final image = await boundary.toImage(pixelRatio: 2);
              final data = await image.toByteData(
                format: ui.ImageByteFormat.png,
              );
              final file = File('build/review/gameplay.png');
              file.parent.createSync(recursive: true);
              file.writeAsBytesSync(data!.buffer.asUint8List());
              image.dispose();
            });
          }
        }
      });
    }
  }
}
