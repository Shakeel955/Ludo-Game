import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart' show FontLoader;
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';

import 'offline_flow_test.dart' show tap, openGame;

const captureDirectory = String.fromEnvironment('UI_REVIEW_DIR');
const captureKey = ValueKey('ui-review');

Future<void> capture(
  WidgetTester tester,
  String name, {
  double pixelRatio = 2,
}) async {
  if (captureDirectory.isEmpty) return;
  await tester.pump(const Duration(milliseconds: 100));
  final boundary = tester.renderObject<RenderRepaintBoundary>(
    find.byKey(captureKey),
  );
  await tester.runAsync(() async {
    final image = await boundary.toImage(pixelRatio: pixelRatio);
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    final file = File('$captureDirectory/$name.png');
    await file.parent.create(recursive: true);
    await file.writeAsBytes(bytes!.buffer.asUint8List());
    image.dispose();
  });
}

/// The game screen is a fixed no-scroll layout: the board fills the leftover
/// height, so nothing above it may be a scroll view.
void expectNoBoardScroll(WidgetTester tester) {
  expect(
    find.ancestor(
      of: find.byType(BoardView),
      matching: find.byType(Scrollable),
    ),
    findsNothing,
    reason: 'The gameplay board must never sit inside a scroll view.',
  );
}

void main() {
  setUpAll(() async {
    final config = jsonDecode(
      File('.dart_tool/package_config.json').readAsStringSync(),
    ) as Map<String, dynamic>;
    final flutter = (config['packages'] as List).firstWhere(
      (p) => p['name'] == 'flutter',
    );
    final fonts = Uri.parse('${flutter['rootUri']}/')
        .resolve('../../bin/cache/artifacts/material_fonts/');
    final roboto = FontLoader('Roboto');
    for (final name in ['roboto-regular.ttf', 'roboto-bold.ttf']) {
      roboto.addFont(
        File.fromUri(fonts.resolve(name))
            .readAsBytes()
            .then(ByteData.sublistView),
      );
    }
    await roboto.load();
    final icons = FontLoader('MaterialIcons')
      ..addFont(
        File.fromUri(fonts.resolve('materialicons-regular.otf'))
            .readAsBytes()
            .then(ByteData.sublistView),
      );
    await icons.load();
  });

  for (final size in const [
    Size(360, 640),
    Size(360, 800),
    Size(390, 844),
    Size(430, 932),
    Size(1280, 900),
  ]) {
    for (final scale in [1.0, 2.0]) {
      testWidgets(
        'Four screens at ${size.width} x ${size.height}, text $scale',
        (tester) async {
          tester.view.devicePixelRatio = 1;
          tester.view.physicalSize = size;
          tester.platformDispatcher.textScaleFactorTestValue = scale;
          addTearDown(tester.view.resetPhysicalSize);
          addTearDown(tester.view.resetDevicePixelRatio);
          addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
          final previousShadows = debugDisableShadows;
          if (captureDirectory.isNotEmpty) {
            debugDisableShadows = false;
          }
          // The 4th value is Yellow's roll after the 390dp handoff.
          final dice = [6, 6, 1, 1].iterator;
          await tester.pumpWidget(
            RepaintBoundary(
              key: captureKey,
              child: MainApp(
                nextInt: (_) => 0,
                rollDice: () {
                  expect(dice.moveNext(), isTrue);
                  return dice.current;
                },
              ),
            ),
          );
          final suffix = size.height == 640
              ? '360x640_text${scale.toInt()}'
              : '${size.width.toInt()}_text${scale.toInt()}';
          await capture(tester, 'welcome_$suffix');
          expect(tester.takeException(), isNull);
          await tap(tester, find.text('Play as Guest'));
          await capture(tester, 'choose_game_$suffix');
          expect(tester.takeException(), isNull);
          await tap(tester, find.text('Same Phone'));
          await capture(tester, 'setup_$suffix');
          expect(tester.takeException(), isNull);
          await tap(tester, find.text('Start Game'));
          await capture(tester, 'gameplay_roll_$suffix');
          for (var i = 0; i < 3; i++) {
            await tap(tester, find.byKey(const ValueKey('roll-die')));
          }
          await tap(tester, find.byKey(const ValueKey('number-0')));
          final board = tester.getSize(find.byType(BoardView));
          expect(board.width, board.height);
          // Phones: the board fits the screen width. Wide windows use
          // the side-by-side layout (owner 2026-12-11), so the board may
          // exceed the old 480 cap but always fits the window.
          expect(board.width, lessThanOrEqualTo(size.width));
          expect(board.height, lessThanOrEqualTo(size.height));
          final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
          expect(die.width, greaterThanOrEqualTo(44));
          expect(die.height, greaterThanOrEqualTo(44));
          expectNoBoardScroll(tester);
          if (scale == 1 && size.height >= 800) {
            expect(
              tester.getBottomRight(find.byKey(const ValueKey('board-token-R4'))).dy,
              lessThanOrEqualTo(size.height - 8),
            );
          }
          await capture(tester, 'gameplay_move_$suffix');
          expect(tester.takeException(), isNull);
          if (scale == 1 && size.width == 390) {
            await tap(tester, find.byKey(const ValueKey('board-token-R1')));
            await tap(tester, find.byKey(const ValueKey('number-1')));
            await tap(tester, find.byKey(const ValueKey('board-token-R2')));
            // One pending number left: already selected, no chip to tap.
            await tester.pump();
            await capture(tester, 'gameplay_stack_$suffix');
            await tap(tester, find.byKey(const ValueKey('board-token-R1')));
            await capture(tester, 'gameplay_handoff_$suffix');
            // One die tap accepts the handoff and rolls for Yellow.
            await tap(tester, find.byKey(const ValueKey('roll-die')));
            expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
            await capture(tester, 'gameplay_yellow_$suffix');
          }
          await tester.pumpWidget(const SizedBox());
          if (captureDirectory.isNotEmpty) {
            debugDisableShadows = previousShadows;
          }
        },
      );
    }
  }

  for (final width in [360.0, 390.0, 430.0]) {
    testWidgets('Movement controls fit safe areas at ${width}dp', (
      tester,
    ) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = Size(width, width == 360 ? 800 : 844);
      tester.view.padding = const FakeViewPadding(top: 24, bottom: 24);
      addTearDown(tester.view.reset);
      final dice = [6, 1].iterator;
      await openGame(
        tester,
        MainApp(
          nextInt: (_) => 0,
          rollDice: () {
            expect(dice.moveNext(), isTrue);
            return dice.current;
          },
        ),
      );
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tester.pump();
      expectNoBoardScroll(tester);
      final board = tester.getRect(find.byType(BoardView));
      expect(board.left, greaterThanOrEqualTo(0));
      expect(board.right, lessThanOrEqualTo(width));
      expect(board.width, closeTo(board.height, .001));
      expect(
        tester.getBottomRight(find.byKey(const ValueKey('board-token-R4'))).dy,
        lessThanOrEqualTo(tester.view.physicalSize.height - 24),
      );
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    });
  }

  testWidgets(
    'Setup remains usable above keyboard and keeps long player names',
    (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(360, 800);
      addTearDown(tester.view.reset);
      await tester.pumpWidget(MainApp(nextInt: (_) => 0));
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Same Phone'));
      await tester.enterText(
        find.byKey(const ValueKey('red-name')),
        'Muhammad Shakeel',
      );
      await tester.enterText(
        find.byKey(const ValueKey('yellow-name')),
        'Abdul Rehman',
      );
      tester.view.viewInsets = const FakeViewPadding(bottom: 300);
      await tester.pump();
      await tap(tester, find.text('Start Game'));
      tester.view.resetViewInsets();
      await tester.pump();
      final state = tester.widget<BoardView>(find.byType(BoardView)).state;
      expect(state.players.map((p) => p.name), [
        'Muhammad Shakeel',
        'Abdul Rehman',
      ]);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );

  for (final size in const [Size(360, 640), Size(390, 844), Size(430, 932)]) {
    for (final seat in [0, 1]) {
      testWidgets(
        'Primary action and ${seat == 0 ? 'Red' : 'Yellow'} dice stay accessible at $size',
        (tester) async {
          tester.view.devicePixelRatio = 1;
          tester.view.physicalSize = size;
          tester.view.padding = const FakeViewPadding(top: 24, bottom: 24);
          addTearDown(tester.view.reset);
          final previousShadows = debugDisableShadows;
          if (captureDirectory.isNotEmpty) {
            debugDisableShadows = false;
          }
          final dice = [1, 6, 6, 1].iterator;
          await tester.pumpWidget(
            RepaintBoundary(
              key: captureKey,
              child: MainApp(
                rollDice: () {
                  expect(dice.moveNext(), isTrue);
                  return dice.current;
                },
                matchFactory: (red, yellow) {
                  final base = LudoRules.start(
                    startingSeat: seat,
                    redName: red,
                    yellowName: yellow,
                  );
                  return base.copyWith(
                    players: [
                      for (var i = 0; i < 2; i++)
                        base.players[i].copyWith(
                          progress: i == seat
                              ? [10, 10, -1, -1]
                              : [37, -1, -1, -1],
                        ),
                    ],
                  );
                },
              ),
            ),
          );
          final suffix =
              '${size.width.toInt()}x${size.height.toInt()}_${seat == 0 ? 'red' : 'yellow'}';
          final play = find.widgetWithText(FilledButton, 'Play as Guest');
          expect(
            tester.getRect(play).bottom,
            lessThanOrEqualTo(size.height - 24),
            reason: 'Play as Guest must be fully visible before any scrolling.',
          );
          expect(tester.getRect(play).top, greaterThanOrEqualTo(24));
          await capture(tester, 'targeted_welcome_$suffix', pixelRatio: 1);
          // No ensureVisible here: the primary action is usable immediately.
          await tester.tap(play);
          await tester.pumpAndSettle();
          await tap(tester, find.text('Same Phone'));
          await tap(tester, find.text('Start Game'));
          await tester.pump(const Duration(milliseconds: 200));
          void expectDieVisible() {
            final rect = tester.getRect(find.byKey(const ValueKey('roll-die')));
            expect(rect.top, greaterThanOrEqualTo(106));
            expect(rect.bottom, lessThanOrEqualTo(size.height - 24));
            expect(rect.width, greaterThanOrEqualTo(44));
            expect(rect.height, greaterThanOrEqualTo(44));
            if (size.height == 640) {
              final hint = tester.getRect(
                find.byKey(const ValueKey('profile-roll-hint')),
              );
              expect(hint.top, greaterThanOrEqualTo(106));
              expect(hint.bottom, lessThanOrEqualTo(size.height - 24));
            }
          }

          expectDieVisible();
          await capture(tester, 'targeted_gameplay_$suffix', pixelRatio: 1);
          await tester.tap(find.byKey(const ValueKey('roll-die')));
          await tester.pump();
          // A single pending number is already selected: tap the token.
          expectNoBoardScroll(tester);
          final id = seat == 0 ? 'R1' : 'Y1';
          await tap(tester, find.byKey(ValueKey('board-token-$id')));
          await tester.pump(const Duration(milliseconds: 250));
          final current = tester
              .widget<BoardView>(find.byType(BoardView))
              .state;
          expect(current.phase, TurnPhase.bonuses);
          expect(current.active.hasCaptured, isTrue);
          expectDieVisible();
          for (var i = 0; i < 3; i++) {
            expectDieVisible();
            await tester.tap(find.byKey(const ValueKey('roll-die')));
            await tester.pump();
            await tester.pump(const Duration(milliseconds: 250));
            expectNoBoardScroll(tester);
            if (i == 0) {
              await capture(tester, 'targeted_bonus_$suffix', pixelRatio: 1);
            }
          }
          final after = tester.widget<BoardView>(find.byType(BoardView)).state;
          expect(after.phase, TurnPhase.movement);
          expect(after.pending.map((r) => r.value), [6, 6, 1]);
          await capture(tester, 'targeted_pending_$suffix', pixelRatio: 1);
          expect(tester.takeException(), isNull);
          await tester.pumpWidget(const SizedBox());
          if (captureDirectory.isNotEmpty) {
            debugDisableShadows = previousShadows;
          }
        },
      );
    }
  }

  for (final size in const [Size(360, 640), Size(390, 844)]) {
    testWidgets('Results screen shows places, WINNER and LOSER at $size', (
      tester,
    ) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = size;
      addTearDown(tester.view.reset);
      final previousShadows = debugDisableShadows;
      if (captureDirectory.isNotEmpty) debugDisableShadows = false;
      await tester.pumpWidget(
        RepaintBoundary(
          key: captureKey,
          child: MainApp(
            rollDice: () => 1,
            matchFactory: (red, yellow) => MatchState(
              players: [
                PlayerState(
                  color: PlayerColor.red,
                  name: red,
                  progress: const [56, 56, 56, 55],
                  hasCaptured: true,
                ),
                PlayerState(
                  color: PlayerColor.green,
                  name: 'Green',
                  progress: const [56, 56, 56, 56],
                  hasCaptured: true,
                ),
                PlayerState(
                  color: PlayerColor.yellow,
                  name: yellow,
                  progress: const [20, 3, -1, -1],
                ),
              ],
              ranks: const [PlayerColor.green],
              phase: TurnPhase.rolling,
            ),
          ),
        ),
      );
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Same Phone'));
      await tap(tester, find.text('Start Game'));
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tap(tester, find.byKey(const ValueKey('board-token-R4')));
      for (var i = 0; i < 20; i++) {
        await tester.pump(const Duration(milliseconds: 250));
      }
      expect(find.text('Match Results'), findsOneWidget);
      expect(find.textContaining('WINNER'), findsWidgets);
      expect(find.textContaining('LOSER'), findsWidgets);
      await capture(
        tester,
        'results_${size.width.toInt()}x${size.height.toInt()}',
        pixelRatio: 1,
      );
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
      if (captureDirectory.isNotEmpty) debugDisableShadows = previousShadows;
    });
  }
}
