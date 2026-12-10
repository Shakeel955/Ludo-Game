import 'dart:math';

import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/ludo_ai.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

/// Plays whole matches from the opening roll to the final result with
/// seeded random dice, and checks the winner / ranking / LOSER / DRAW
/// outcome against the owner rules (OD-18, OD-19, OD-20, OD-44).
const _maxActions = 200000;

MatchState _playOut(MatchState s, Random rng, {AiDifficulty? ai}) {
  for (var i = 0; i < _maxActions; i++) {
    if (s.phase == TurnPhase.finished) return s;
    if (s.phase == TurnPhase.turnComplete) {
      s = LudoRules.ready(s, actor: s.active.color);
    } else if (s.canRoll) {
      s = LudoRules.roll(s, rng.nextInt(6) + 1, actor: s.active.color);
    } else if (s.phase == TurnPhase.movement) {
      final AiMove move;
      if (ai != null) {
        move = LudoAi.choose(s, ai, nextInt: rng.nextInt)!;
      } else {
        final actions = [
          for (final r in s.pending)
            for (final t in LudoRules.legalTokens(s, r.id)) AiMove(r.id, t),
        ];
        expect(actions, isNotEmpty, reason: 'movement phase without a move');
        move = actions[rng.nextInt(actions.length)];
      }
      s = LudoRules.move(
        s,
        actor: s.movementOwner.color,
        rollId: move.rollId,
        token: move.token,
      );
    } else {
      fail('Stuck in phase ${s.phase}');
    }
  }
  fail('Match did not finish within $_maxActions actions');
}

List<PlayerState> _seats(List<PlayerColor> colors) => [
  for (final c in colors)
    PlayerState(color: c, name: c.name, seatType: SeatType.ai),
];

void _expectIndividualResult(MatchState end, int seats) {
  expect(end.phase, TurnPhase.finished);
  if (end.isDraw) {
    // OD-44: draw only when nobody left can ever move again.
    expect(end.message, contains('DRAW'));
    return;
  }
  expect(end.ranks.length, seats, reason: 'every seat gets a place');
  expect(end.ranks.toSet().length, seats);
  final winner = end.players.firstWhere((p) => p.color == end.ranks.first);
  expect(winner.finishedCount, 4, reason: 'winner brought all 4 home');
  final loser = end.players.firstWhere((p) => p.color == end.ranks.last);
  expect(loser.finishedCount, lessThan(4), reason: 'LOSER is unfinished');
  expect(end.message, contains('${winner.name} wins'));
  expect(end.message, contains('${loser.name} is LOSER'));
  expect(end.events.where((e) => e.type == 'MATCH_FINISHED'), hasLength(1));
  // No further play after the result.
  expect(
    () => LudoRules.roll(end, 6, actor: end.active.color),
    throwsA(isA<RuleViolation>()),
  );
}

void main() {
  const layouts = {
    2: [PlayerColor.red, PlayerColor.yellow],
    3: [PlayerColor.red, PlayerColor.green, PlayerColor.yellow],
    4: PlayerColor.values,
  };

  for (final MapEntry(key: seats, value: colors) in layouts.entries) {
    for (final difficulty in [null, ...AiDifficulty.values]) {
      test('Individual $seats seats (${difficulty?.name ?? 'random'}): '
          '60 full games end with a valid winner/LOSER or DRAW', () {
        var draws = 0;
        for (var seed = 0; seed < 60; seed++) {
          final rng = Random(seed * 31 + seats);
          final start = LudoRules.start(
            startingSeat: rng.nextInt(seats),
            players: _seats(colors),
            requiresHandoff: seed.isEven,
          );
          final end = _playOut(start, rng, ai: difficulty);
          _expectIndividualResult(end, seats);
          if (end.isDraw) draws++;
        }
        // A draw needs a permanently locked board; it must stay rare.
        expect(draws, lessThan(6));
      });
    }
  }

  test('Sathi 2v2: 60 full games end with one winning team', () {
    for (var seed = 0; seed < 60; seed++) {
      final rng = Random(seed + 7000);
      final start = LudoRules.start(
        startingSeat: rng.nextInt(4),
        mode: MatchMode.sathi,
        requiresHandoff: false,
        players: [
          for (final c in PlayerColor.values)
            PlayerState(color: c, name: c.name),
        ],
      );
      final end = _playOut(start, rng);
      expect(end.phase, TurnPhase.finished);
      if (end.isDraw) continue;
      expect(end.winningTeam, anyOf(0, 1));
      final winners = end.players.where(
        (p) => p.color.index % 2 == end.winningTeam,
      );
      expect(
        winners.every((p) => p.finishedCount == 4),
        isTrue,
        reason: 'both partners finished all four (OD-20)',
      );
      final losers = end.players.where(
        (p) => p.color.index % 2 != end.winningTeam,
      );
      expect(losers.every((p) => p.finishedCount == 4), isFalse);
    }
  });
}
