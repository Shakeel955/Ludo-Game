import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/main.dart';

import 'offline_flow_test.dart' show stateOf, tap;

/// Owner screenshots 2026-12-09: Vs Computer setup on 3 seats. The
/// match must seat exactly the chosen number of players (OD-36:
/// 2 = Red/Yellow, 3 = Red/Green/Yellow, 4 = all colours), one human
/// and the rest AI.
void main() {
  const expected = {
    2: [PlayerColor.red, PlayerColor.yellow],
    3: [PlayerColor.red, PlayerColor.green, PlayerColor.yellow],
    4: PlayerColor.values,
  };
  for (final MapEntry(key: seats, value: colors) in expected.entries) {
    testWidgets('Vs Computer with $seats seats starts a $seats-player match', (
      tester,
    ) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(390, 844);
      addTearDown(tester.view.reset);
      await tester.pumpWidget(MainApp(nextInt: (_) => 0, rollDice: () => 1));
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Vs Computer'));
      await tap(tester, find.text('$seats'));
      await tester.ensureVisible(find.text('Start Game'));
      await tap(tester, find.text('Start Game'));
      final s = stateOf(tester);
      expect(s.players.map((p) => p.color), colors);
      expect(
        s.players.where((p) => p.seatType == SeatType.human),
        hasLength(1),
      );
      expect(
        s.players.where((p) => p.seatType == SeatType.ai),
        hasLength(seats - 1),
      );
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    });
  }
}
