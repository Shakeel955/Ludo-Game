import 'dart:convert';
import 'dart:io';

import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

void main() {
  final fixtures = <Map<String, Object>>[];
  MatchState seed({
    MatchMode mode = MatchMode.individual,
    List<List<int>>? positions,
    Set<int> kills = const {},
  }) => LudoRules.start(
    startingSeat: 0,
    mode: mode,
    requiresHandoff: false,
    players: [
      for (var i = 0; i < 4; i++)
        PlayerState(
          color: PlayerColor.values[i],
          name: PlayerColor.values[i].name,
          progress: positions?[i] ?? [-1, -1, -1, -1],
          hasCaptured: kills.contains(i),
        ),
    ],
  );
  MatchState step(
    MatchState before,
    String action, {
    int? value,
    int? id,
    int? token,
    PlayerColor? actor,
  }) {
    final owner =
        actor ??
        (action == 'move' ? before.movementOwner.color : before.active.color);
    final input = <String, Object>{
      'action': action,
      'state': before.toJson(),
      'expectedVersion': before.version,
      'actor': owner.name,
      'value': ?value,
      'rollId': ?id,
      'token': ?token,
    };
    final after = switch (action) {
      'roll' => LudoRules.roll(before, value!, actor: owner),
      'move' => LudoRules.move(
        before,
        actor: owner,
        rollId: id!,
        token: token!,
      ),
      'timeout' => LudoRules.timeout(before),
      'forfeit' => LudoRules.forfeit(before, owner),
      _ => throw StateError(action),
    };
    fixtures.add({
      'input': input,
      'expected': {'ok': true, 'state': after.toJson()},
    });
    return after;
  }

  var s = seed();
  for (final n in [6, 6, 1]) {
    s = step(s, 'roll', value: n);
  }
  s = step(s, 'move', id: 0, token: 0);
  s = step(s, 'move', id: 2, token: 0);
  s = step(s, 'move', id: 1, token: 1);
  s = seed(
    mode: MatchMode.sathi,
    positions: [
      [56, 56, 56, 56],
      [24, -1, -1, -1],
      [10, -1, -1, -1],
      [-1, -1, -1, -1],
    ],
    kills: {0},
  );
  s = step(step(s, 'roll', value: 6), 'roll', value: 1);
  s = step(s, 'move', id: 1, token: 0);
  for (final n in [6, 6, 6]) {
    s = step(s, 'roll', value: n);
  }
  s = seed(
    mode: MatchMode.sathi,
    positions: [
      [47, -1, -1, -1],
      [34, -1, -1, -1],
      [21, -1, -1, -1],
      [-1, -1, -1, -1],
    ],
  );
  s = step(s, 'roll', value: 1);
  s = step(s, 'move', id: 0, token: 0);
  s = seed();
  for (var i = 0; i < 9 && s.phase != TurnPhase.finished; i++) {
    s = step(s, 'timeout');
  }
  s = seed(positions: List.generate(4, (_) => [50, 50, 50, 50]));
  step(s, 'roll', value: 1);
  s = seed();
  s = step(s, 'forfeit', actor: PlayerColor.blue);
  step(s, 'forfeit', actor: PlayerColor.yellow);
  final file = File('server/test/rules-fixtures.json');
  file.parent.createSync(recursive: true);
  file.writeAsStringSync(jsonEncode(fixtures));
  stdout.writeln('Wrote ${fixtures.length} cross-runtime transition fixtures.');
}
