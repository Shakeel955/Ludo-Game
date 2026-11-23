import 'dart:math';

import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/core/rules/ludo_ai.dart';

void main() {
  test('Easy fixtures select only enumerated legal result/token pairs, no die mutation', () {
    var state = LudoRules.start(startingSeat: 0);
    state = LudoRules.roll(state, 6, actor: state.active.color);
    state = LudoRules.roll(state, 1, actor: state.active.color);
    final original = state.toJson();
    for (var draw = 0; draw < 4; draw++) {
      final choice = LudoAi.choose(
        state,
        AiDifficulty.easy,
        nextInt: (bound) {
          expect(bound, 4);
          return draw;
        },
      )!;
      expect(choice.token, draw);
      expect(choice.rollId, 0);
      expect(state.toJson(), original);
    }
  });
  test('AI cannot bypass Home lock, overshoot, phase or spent results', () {
    final base = LudoRules.start(startingSeat: 0);
    expect(LudoAi.choose(base, AiDifficulty.hard, nextInt: (_) => 0), isNull);
    final state = base.copyWith(
      phase: TurnPhase.movement,
      pending: [const PendingRoll(0, 6)],
      players: [
        base.players[0].copyWith(progress: [50, 50, 50, 50]),
        base.players[1],
      ],
    );
    for (final level in AiDifficulty.values) {
      expect(LudoAi.choose(state, level, nextInt: (_) => 0), isNull);
    }
  });
  test(
    'Medium prioritizes personal capture and Hard selects exact finishes',
    () {
      final base = LudoRules.start(startingSeat: 0);
      final capture = base.copyWith(
        phase: TurnPhase.movement,
        pending: [const PendingRoll(0, 1)],
        players: [
          base.players[0].copyWith(progress: [10, 20, -1, -1]),
          base.players[1].copyWith(progress: [37, -1, -1, -1]),
        ],
      );
      expect(
        LudoAi.choose(capture, AiDifficulty.medium, nextInt: (_) => 0)!.token,
        0,
      );
      final finish = base.copyWith(
        phase: TurnPhase.movement,
        pending: [const PendingRoll(0, 1)],
        players: [
          base.players[0].copyWith(
            progress: [55, 20, -1, -1],
            hasCaptured: true,
          ),
          base.players[1],
        ],
      );
      expect(
        LudoAi.choose(finish, AiDifficulty.hard, nextInt: (_) => 0)!.token,
        0,
      );
    },
  );
  test('Sathi rejects AI participants and AI strategies', () {
    final players = [
      for (final c in PlayerColor.values)
        PlayerState(color: c, name: c.name, seatType: SeatType.ai),
    ];
    expect(
      () => LudoRules.start(
        startingSeat: 0,
        mode: MatchMode.sathi,
        players: players,
      ),
      throwsArgumentError,
    );
    final s = LudoRules.start(
      startingSeat: 0,
      mode: MatchMode.sathi,
      players: [
        for (final c in PlayerColor.values) PlayerState(color: c, name: c.name),
      ],
    );
    expect(
      () => LudoAi.choose(s, AiDifficulty.easy, nextInt: (_) => 0),
      throwsA(isA<RuleViolation>()),
    );
  });
  for (final count in [2, 3, 4]) {
    for (final level in AiDifficulty.values) {
      test(
        '$count-player deterministic complete simulation with ${level.name} legal choices',
        () {
          final dice = Random(101 + count), choices = Random(19);
          var state = LudoRules.start(
            startingSeat: 0,
            players: [
              for (final c in PlayerColor.values.take(count))
                PlayerState(
                  color: c,
                  name: c.name,
                  seatType: SeatType.ai,
                  difficulty: level,
                ),
            ],
          );
          var steps = 0;
          while (state.phase != TurnPhase.finished && steps++ < 30000) {
            if (state.phase == TurnPhase.turnComplete) {
              state = LudoRules.ready(state, actor: state.active.color);
            } else if (state.canRoll) {
              state = LudoRules.roll(
                state,
                dice.nextInt(6) + 1,
                actor: state.active.color,
              );
            } else {
              final choice = LudoAi.choose(
                state,
                level,
                nextInt: choices.nextInt,
              );
              expect(choice, isNotNull);
              expect(
                LudoRules.legalTokens(state, choice!.rollId),
                contains(choice.token),
              );
              state = LudoRules.move(
                state,
                actor: state.active.color,
                rollId: choice.rollId,
                token: choice.token,
              );
            }
          }
          expect(state.phase, TurnPhase.finished, reason: 'steps=$steps');
          expect(state.ranks.length, count);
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
}
