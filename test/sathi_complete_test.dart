import 'dart:math';

import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

void main() {
  test('Four human Sathi seats complete a deterministic match from yards with real captures', () {
    final dice = Random(20261121), choices = Random(19);
    var state = LudoRules.start(
      startingSeat: 2,
      mode: MatchMode.sathi,
      players: [
        for (final c in PlayerColor.values) PlayerState(color: c, name: c.name),
      ],
    );
    var steps = 0;
    while (state.phase != TurnPhase.finished && steps++ < 30000) {
      final before = state;
      if (state.phase == TurnPhase.turnComplete) {
        state = LudoRules.ready(state, actor: state.active.color);
      } else if (state.canRoll) {
        state = LudoRules.roll(
          state,
          dice.nextInt(6) + 1,
          actor: state.active.color,
        );
      } else {
        // Test-only human choice driver; production Sathi contains no AI seats.
        final actions = <({int id, int token, double score})>[];
        for (final roll in state.pending) {
          for (final token in LudoRules.legalTokens(state, roll.id)) {
            final after = LudoRules.move(
              state,
              actor: state.movementOwner.color,
              rollId: roll.id,
              token: token,
            );
            final owner = after.players.singleWhere(
              (p) => p.color == state.movementOwner.color,
            );
            final old = state.movementOwner;
            final captured =
                after.players.where((p) => p.hasCaptured).length -
                state.players.where((p) => p.hasCaptured).length;
            actions.add((
              id: roll.id,
              token: token,
              score:
                  captured * 1000 +
                  (owner.finishedCount - old.finishedCount) * 500 +
                  owner.progress[token] * 2 +
                  choices.nextDouble() * 30,
            ));
          }
        }
        expect(actions, isNotEmpty);
        actions.sort((a, b) => b.score.compareTo(a.score));
        state = LudoRules.move(
          state,
          actor: state.movementOwner.color,
          rollId: actions.first.id,
          token: actions.first.token,
        );
      }
      expect(state.version, before.version + 1);
      for (var seat = 0; seat < 4; seat++) {
        expect(state.players[seat].seatType, SeatType.human);
        expect(state.players[seat].progress.length, 4);
        if (before.players[seat].hasCaptured) {
          expect(state.players[seat].hasCaptured, isTrue);
        }
        for (var token = 0; token < 4; token++) {
          if (before.players[seat].progress[token] == 56) {
            expect(state.players[seat].progress[token], 56);
          }
        }
      }
    }
    expect(state.phase, TurnPhase.finished, reason: 'steps=$steps');
    expect(state.isDraw, isFalse);
    expect(state.winningTeam, isIn([0, 1]));
    final winners = state.players.where(
      (p) => p.color.index % 2 == state.winningTeam,
    );
    expect(winners.length, 2);
    expect(winners.every((p) => p.finishedCount == 4 && p.hasCaptured), isTrue);
    expect(state.ranks, isEmpty);
    expect(state.events.any((e) => e.type == 'TOKEN_CAPTURED'), isTrue);
  });
}
