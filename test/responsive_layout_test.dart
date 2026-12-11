import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/services.dart' show FontLoader;
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';

import 'offline_flow_test.dart' show tap;
import 'ui_review_test.dart' show capture, captureKey;

// Owner 2026-12-11 (Chrome, 721x712 window): the board was tiny because
// the player rows above and below it ate the height, each player's
// status sat at the far edge under nobody, and tall phones pooled the
// spare height under the controls. Run with
// --dart-define=UI_REVIEW_DIR=build/ui-shots to save screenshots.
Future<void> openSamePhone(WidgetTester tester, Size size) async {
  tester.view.physicalSize = size;
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  await tester.pumpWidget(
    RepaintBoundary(
      key: captureKey,
      child: MainApp(nextInt: (_) => 0, rollDice: () => 6),
    ),
  );
  await tap(tester, find.text('Play as Guest'));
  await tap(tester, find.text('Same Phone'));
  await tap(tester, find.text('Start Game'));
  await tester.pump(const Duration(milliseconds: 300));
}

void main() {
  setUpAll(() async {
    if (const String.fromEnvironment('UI_REVIEW_DIR').isEmpty) return;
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
        File.fromUri(fonts.resolve(name)).readAsBytes().then(ByteData.sublistView),
      );
    }
    await roboto.load();
  });

  // Wide, short panes switch to players-beside-the-board.
  for (final (size, minBoard) in [
    (const Size(721, 712), 420.0), // owner's Chrome window
    (const Size(844, 390), 230.0), // phone in landscape
    (const Size(1280, 720), 540.0), // laptop
  ]) {
    testWidgets('side-by-side layout gives a big board at $size', (tester) async {
      await openSamePhone(tester, size);
      final board = tester.getRect(find.byType(BoardView));
      expect(board.width, greaterThanOrEqualTo(minBoard));
      expect(board.width, closeTo(board.height, 0.5));
      // Red sits left of the board, Yellow right of it.
      final red = tester.getCenter(find.text('Red').first);
      final yellow = tester.getCenter(find.text('Yellow').first);
      expect(red.dx, lessThan(board.left));
      expect(yellow.dx, greaterThan(board.right));
      expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
      expect(tester.takeException(), isNull);
      await capture(tester, 'layout_${size.width.toInt()}x${size.height.toInt()}', pixelRatio: 1);
      await tester.pumpWidget(const SizedBox());
    });
  }

  // Owner 2026-12-11: Yellow's avatar jumped sideways when its turn
  // came (the die appearing beside it moved the identity). Avatars must
  // stay pinned to their corner on every turn.
  for (final size in [const Size(361, 740), const Size(390, 844)]) {
    testWidgets('avatars do not move when the turn changes at $size', (tester) async {
      tester.view.physicalSize = size;
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      // Red rolls a 1 with every token in the yard: no move, turn passes.
      await tester.pumpWidget(MainApp(nextInt: (_) => 0, rollDice: () => 1));
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Same Phone'));
      await tap(tester, find.text('Start Game'));
      await tester.pump(const Duration(milliseconds: 300));
      final redBefore = tester.getCenter(find.text('Red').first);
      final yellowBefore = tester.getCenter(find.text('Yellow').first);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      for (var i = 0; i < 40; i++) {
        await tester.pump(const Duration(milliseconds: 100));
      }
      final die = tester.getCenter(find.byKey(const ValueKey('roll-die')));
      expect(die.dy, greaterThan(size.height / 2), reason: 'turn passed to Yellow');
      expect(tester.getCenter(find.text('Red').first), redBefore);
      expect(tester.getCenter(find.text('Yellow').first), yellowBefore);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    });
  }

  // Phones in portrait keep players above/below and centre the group.
  for (final size in [const Size(360, 640), const Size(390, 844), const Size(430, 932)]) {
    testWidgets('portrait layout hugs the board at $size', (tester) async {
      await openSamePhone(tester, size);
      final board = tester.getRect(find.byType(BoardView));
      expect(board.width, greaterThanOrEqualTo(size.width - 8));
      final red = tester.getRect(find.text('Red').first);
      final yellow = tester.getRect(find.text('Yellow').first);
      expect(red.bottom, lessThanOrEqualTo(board.top));
      expect(yellow.top, greaterThanOrEqualTo(board.bottom));
      // Spare height is split above and below, not pooled at the bottom:
      // the gap between the bottom row and the screen bottom is at most
      // the controls slot plus half the spare.
      expect(size.height - yellow.bottom, lessThan(size.height * .2));
      // Red's status reads beside Red (left half), Yellow's beside Yellow.
      final redStatus = tester.getRect(find.textContaining('/4 home').first);
      expect(redStatus.left, lessThan(size.width / 2));
      expect(tester.takeException(), isNull);
      await capture(tester, 'layout_${size.width.toInt()}x${size.height.toInt()}', pixelRatio: 1);
      await tester.pumpWidget(const SizedBox());
    });
  }
}
