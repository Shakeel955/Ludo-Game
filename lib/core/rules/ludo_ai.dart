import 'board_geometry.dart';
import 'match_state.dart';
import 'rules_engine.dart';

class AiMove {
  const AiMove(this.rollId, this.token);
  final int rollId, token;
}

/// Chooses from authoritative legal actions only. Dice are supplied elsewhere.
abstract final class LudoAi {
  static AiMove? choose(
    MatchState state,
    AiDifficulty difficulty, {
    required int Function(int) nextInt,
  }) {
    if (state.mode == MatchMode.sathi) {
      throw const RuleViolation('SATHI_HUMANS_ONLY');
    }
    if (state.phase != TurnPhase.movement) return null;
    final actions = [
      for (final roll in state.pending)
        for (final token in LudoRules.legalTokens(state, roll.id))
          AiMove(roll.id, token),
    ];
    if (actions.isEmpty) return null;
    if (difficulty == AiDifficulty.easy) {
      final index = nextInt(actions.length);
      if (index < 0 || index >= actions.length) {
        throw ArgumentError('Invalid AI draw.');
      }
      return actions[index];
    }
    var best = actions.first;
    var bestScore = -double.infinity;
    for (final action in actions) {
      final score = _score(state, action, difficulty);
      if (score > bestScore) {
        best = action;
        bestScore = score;
      }
    }
    return best;
  }

  static double _score(
    MatchState state,
    AiMove action,
    AiDifficulty difficulty,
  ) {
    final value = state.pending.firstWhere((r) => r.id == action.rollId).value;
    final player = state.active;
    final from = player.progress[action.token];
    final to = LudoRules.destination(player, action.token, value)!;
    final result = LudoRules.move(
      state,
      actor: player.color,
      rollId: action.rollId,
      token: action.token,
    );
    final newEvents = result.events.skip(state.events.length);
    final captures = newEvents.where((e) => e.type == 'TOKEN_CAPTURED').length;
    var score =
        to.toDouble() +
        (from == -1 ? 35 : 0) +
        (to == 56 ? 1000 : 0) +
        captures * 220;
    if (!player.hasCaptured && result.players[state.activeSeat].hasCaptured) {
      score += 500;
    }
    if (to > 50) return score + 60;
    final square = BoardGeometry.outerIndex(player.color, to);
    if (BoardGeometry.safe.contains(square)) score += 70;
    if (difficulty == AiDifficulty.hard) {
      if (!BoardGeometry.safe.contains(square)) {
        for (final enemy in result.players.where(
          (p) => p.color != player.color,
        )) {
          for (final position in enemy.progress.where(
            (p) => p >= 0 && p <= 50,
          )) {
            final distance =
                (square -
                    BoardGeometry.outerIndex(enemy.color, position) +
                    52) %
                52;
            if (distance >= 1 && distance <= 6 && position + distance <= 50) {
              score -= (7 - distance) * 25;
            }
          }
        }
      }
      // Evaluate ordinary future results, never select/bias the actual die.
      final moved = result.players[state.activeSeat];
      for (var next = 1; next <= 6; next++) {
        final future = LudoRules.destination(moved, action.token, next);
        if (future == null) continue;
        if (future == 56) score += 25;
        if (future <= 50 &&
            BoardGeometry.safe.contains(
              BoardGeometry.outerIndex(player.color, future),
            )) {
          score += 8;
        }
      }
    }
    return score;
  }
}
