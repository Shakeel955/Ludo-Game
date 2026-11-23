import 'dart:math';

import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

MatchState game(int count, {int starter = 0}) => LudoRules.start(
  startingSeat: starter,
  players: [
    for (final color in PlayerColor.values.take(count))
      PlayerState(color: color, name: color.name),
  ],
);
MatchState roll(MatchState state, int value) =>
    LudoRules.roll(state, value, actor: state.active.color);
MatchState move(MatchState state, int id, int token) =>
    LudoRules.move(state, rollId: id, token: token, actor: state.active.color);

void main() {
  for (final count in [2, 3, 4]) {
    test(
      '$count occupied seats: every deterministic starting draw is valid',
      () {
        for (var seat = 0; seat < count; seat++) {
          final chosen = LudoRules.chooseStarter((bound) {
            expect(bound, count);
            return seat;
          }, playerCount: count);
          final state = game(count, starter: chosen);
          expect(state.activeSeat, seat);
          expect(state.players.length, count);
          expect(
            state.players.expand((p) => p.progress),
            List.filled(count * 4, -1),
          );
        }
        expect(
          () => LudoRules.chooseStarter((_) => count, playerCount: count),
          throwsArgumentError,
        );
      },
    );
  }
  test('Invalid counts, duplicate colors and non-canonical turn order are rejected', () {
    expect(() => game(1), throwsArgumentError);
    expect(
      () => LudoRules.chooseStarter((_) => 0, playerCount: 5),
      throwsArgumentError,
    );
    final red = PlayerState(color: PlayerColor.red, name: 'Red');
    final green = PlayerState(color: PlayerColor.green, name: 'Green');
    expect(() => MatchState(players: [red, red]), throwsArgumentError);
    expect(() => MatchState(players: [green, red]), throwsArgumentError);
    expect(() => game(3, starter: 3), throwsArgumentError);
  });
  test('Clockwise order skips an inactive color and wraps', () {
    var state = LudoRules.start(
      startingSeat: 0,
      players: [
        for (final color in [
          PlayerColor.red,
          PlayerColor.yellow,
          PlayerColor.blue,
        ])
          PlayerState(color: color, name: color.name),
      ],
    );
    for (final expected in [
      PlayerColor.yellow,
      PlayerColor.blue,
      PlayerColor.red,
    ]) {
      state = roll(state, 1);
      expect(state.active.color, expected);
      state = LudoRules.ready(state, actor: expected);
    }
  });
  test(
    'Ordinary landing captures every exposed opposing color, one bonus only',
    () {
      var state = game(4);
      state = state.copyWith(
        players: [
          state.players[0].copyWith(progress: [10, 11, -1, -1]),
          state.players[1].copyWith(progress: [50, 50, -1, -1]),
          state.players[2].copyWith(progress: [37, -1, -1, -1]),
          state.players[3].copyWith(progress: [24, -1, -1, -1]),
        ],
      );
      state = move(roll(state, 1), 0, 0);
      expect(state.players[0].progress, [11, 11, -1, -1]);
      expect(state.players[0].hasCaptured, isTrue);
      for (final enemy in state.players.skip(1)) {
        expect(enemy.progress, [-1, -1, -1, -1]);
        expect(enemy.hasCaptured, isFalse);
      }
      expect(state.events.where((e) => e.type == 'TOKEN_CAPTURED').length, 4);
      expect(state.phase, TurnPhase.bonuses);
      expect(state.rollsRemaining, 1);
    },
  );
  test('Safe stars protect all opposing colors in Individual', () {
    var state = game(4);
    // Red's star at outer 47 is shared by Green34, Yellow21 and Blue8.
    state = state.copyWith(
      players: [
        state.players[0].copyWith(progress: [46, -1, -1, -1]),
        state.players[1].copyWith(progress: [34, -1, -1, -1]),
        state.players[2].copyWith(progress: [21, -1, -1, -1]),
        state.players[3].copyWith(progress: [8, -1, -1, -1]),
      ],
    );
    state = move(roll(state, 1), 0, 0);
    expect(state.players.every((p) => !p.hasCaptured), isTrue);
    expect(state.players.skip(1).map((p) => p.progress.first), [34, 21, 8]);
  });
  for (final count in [3, 4]) {
    test(
      '$count-player race ranks finishers, skips them, finalizes true LOSER',
      () {
        var state = game(count);
        state = state.copyWith(
          players: [
            for (var i = 0; i < count; i++)
              state.players[i].copyWith(
                progress: i == count - 1 ? [-1, 4, -1, -1] : [56, 56, 56, 55],
                hasCaptured: i != count - 1,
              ),
          ],
        );
        final lastBefore = state.players.last.toJson();
        for (var rank = 0; rank < count - 1; rank++) {
          if (state.phase == TurnPhase.turnComplete) {
            state = LudoRules.ready(state, actor: state.active.color);
          }
          final id = state.nextRollId;
          state = move(roll(state, 1), id, 3);
          expect(state.ranks.take(rank + 1), PlayerColor.values.take(rank + 1));
          if (rank < count - 2) {
            expect(state.phase, TurnPhase.turnComplete);
            expect(state.activeSeat, rank + 1);
            expect(state.earnedBonuses, 0);
          }
        }
        expect(state.phase, TurnPhase.finished);
        expect(state.ranks, PlayerColor.values.take(count));
        expect(state.players.last.toJson(), lastBefore);
        expect(state.pending, isEmpty);
        expect(state.rollsRemaining, 0);
        expect(() => roll(state, 6), throwsA(isA<RuleViolation>()));
      },
    );
    test(
      '$count-player finishing order is actual completion order, not seat order',
      () {
        var state = game(count, starter: 1);
        state = state.copyWith(
          players: [
            for (final p in state.players)
              p.copyWith(progress: [56, 56, 56, 55], hasCaptured: true),
          ],
        );
        final expected = <PlayerColor>[];
        while (state.phase != TurnPhase.finished) {
          if (state.phase == TurnPhase.turnComplete) {
            state = LudoRules.ready(state, actor: state.active.color);
          }
          expected.add(state.active.color);
          state = move(roll(state, 1), state.nextRollId, 3);
        }
        final loser = state.players.singleWhere(
          (p) => !expected.contains(p.color),
        );
        expect(state.ranks, [...expected, loser.color]);
        expect(loser.finishedCount, 3);
      },
    );
    test(
      '$count-player deterministic full match from yards preserves all invariants',
      () {
        final random = Random(157 + count);
        var state = game(count, starter: count - 1);
        var actions = 0;
        while (state.phase != TurnPhase.finished && actions++ < 20000) {
          final before = state;
          if (state.phase == TurnPhase.turnComplete) {
            state = LudoRules.ready(state, actor: state.active.color);
          } else if (state.canRoll) {
            state = roll(state, random.nextInt(6) + 1);
          } else {
            final choices = <(int, int, int)>[];
            for (final result in state.pending) {
              for (final token in LudoRules.legalTokens(state, result.id)) {
                final destination = LudoRules.destination(
                  state.active,
                  token,
                  result.value,
                )!;
                var score = destination + (destination == 56 ? 1000 : 0);
                if (state.active.progress[token] == -1) score += 80;
                if (destination <= 50) {
                  final square = BoardGeometry.outerIndex(
                    state.active.color,
                    destination,
                  );
                  if (!BoardGeometry.safe.contains(square) &&
                      state.players.any(
                        (p) =>
                            p.color != state.active.color &&
                            p.progress.any(
                              (v) =>
                                  v >= 0 &&
                                  v <= 50 &&
                                  BoardGeometry.outerIndex(p.color, v) ==
                                      square,
                            ),
                      )) {
                    score += 2000;
                  }
                }
                choices.add((result.id, token, score));
              }
            }
            choices.sort((a, b) => b.$3.compareTo(a.$3));
            expect(choices, isNotEmpty);
            state = move(state, choices.first.$1, choices.first.$2);
          }
          expect(state.version, before.version + 1);
          expect(state.ranks.toSet().length, state.ranks.length);
          for (var seat = 0; seat < count; seat++) {
            expect(state.players[seat].progress.length, 4);
            if (before.players[seat].hasCaptured) {
              expect(state.players[seat].hasCaptured, isTrue);
            }
            if (!state.players[seat].hasCaptured) {
              expect(
                state.players[seat].progress.every((p) => p <= 50),
                isTrue,
              );
            }
          }
          if (state.phase != TurnPhase.finished) {
            expect(state.ranks.contains(state.active.color), isFalse);
          }
        }
        expect(state.phase, TurnPhase.finished, reason: 'actions=$actions');
        expect(state.ranks.length, count);
        for (final color in state.ranks.take(count - 1)) {
          expect(
            state.players.singleWhere((p) => p.color == color).finishedCount,
            4,
          );
        }
        expect(
          state.players
              .singleWhere((p) => p.color == state.ranks.last)
              .finishedCount,
          lessThan(4),
        );
      },
    );
  }
}
