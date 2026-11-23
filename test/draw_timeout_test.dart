import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/match_codec.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

MatchState match(int count, {MatchMode mode = MatchMode.individual}) =>
    LudoRules.start(
      startingSeat: 0,
      mode: mode,
      players: [
        for (final c in PlayerColor.values.take(count))
          PlayerState(color: c, name: c.name),
      ],
    );
void main() {
  test('Permanent locked-Home deadlock becomes DRAW without changing any token or kill flag', () {
    for (final mode in MatchMode.values) {
      var state = match(4, mode: mode);
      state = state.copyWith(
        players: [
          for (final p in state.players) p.copyWith(progress: [50, 50, 50, 50]),
        ],
      );
      final original = state.players.map((p) => p.toJson()).toList();
      state = LudoRules.roll(state, 1, actor: state.active.color);
      expect(state.isDraw, isTrue);
      expect(state.phase, TurnPhase.finished);
      expect(state.players.map((p) => p.toJson()).toList(), original);
      expect(state.ranks, isEmpty);
      expect(MatchCodec.decode(MatchCodec.encode(state)).isDraw, isTrue);
    }
  });
  test('Temporarily unusable batch is not a draw when a future six can introduce a token', () {
    final state = LudoRules.roll(match(3), 1, actor: PlayerColor.red);
    expect(state.isDraw, isFalse);
    expect(state.phase, TurnPhase.turnComplete);
  });
  test('Timeout cancels only current batch and advances; successful turns reset missed count', () {
    var state = LudoRules.roll(match(3), 6, actor: PlayerColor.red);
    state = LudoRules.timeout(state);
    expect(state.pending, isEmpty);
    expect(state.activeSeat, 1);
    expect(state.missedTurns[PlayerColor.red], 1);
    state = state.copyWith(
      activeSeat: 0,
      phase: TurnPhase.rolling,
      rollsRemaining: 1,
    );
    state = LudoRules.roll(state, 1, actor: PlayerColor.red);
    expect(state.missedTurns[PlayerColor.red], 0);
  });
  test('Third consecutive missed scheduled turn forfeits without fabricated kill/finish', () {
    var state = match(3).copyWith(missedTurns: {PlayerColor.red: 2});
    state = LudoRules.timeout(state);
    expect(state.forfeitRanks[PlayerColor.red], 3);
    expect(state.players[0].progress, [-1, -1, -1, -1]);
    expect(state.activeSeat, 1);
    expect(state.phase, TurnPhase.turnComplete);
  });
  test('Individual forfeits take lowest free places and preserve prior finished rank', () {
    var state = match(4);
    state = state.copyWith(
      players: [
        state.players[0].copyWith(
          progress: [56, 56, 56, 56],
          hasCaptured: true,
        ),
        ...state.players.skip(1),
      ],
      ranks: [PlayerColor.red],
      activeSeat: 1,
    );
    state = LudoRules.forfeit(state, PlayerColor.blue);
    expect(state.forfeitRanks[PlayerColor.blue], 4);
    state = LudoRules.forfeit(state, PlayerColor.yellow);
    expect(state.forfeitRanks[PlayerColor.yellow], 3);
    expect(state.ranks, [
      PlayerColor.red,
      PlayerColor.green,
      PlayerColor.yellow,
      PlayerColor.blue,
    ]);
    expect(state.players[1].finishedCount, 0);
    expect(MatchCodec.decode(MatchCodec.encode(state)).ranks, state.ranks);
  });
  test('Sathi forfeit immediately loses the team and preserves actual board completion', () {
    final base = match(4, mode: MatchMode.sathi);
    final state = LudoRules.forfeit(base, PlayerColor.yellow);
    expect(state.phase, TurnPhase.finished);
    expect(state.winningTeam, 1);
    expect(
      state.players.map((p) => p.progress),
      base.players.map((p) => p.progress),
    );
    expect(state.ranks, isEmpty);
    expect(MatchCodec.decode(MatchCodec.encode(state)).winningTeam, 1);
  });
}
