import 'dart:convert';

import 'board_geometry.dart';
import 'match_state.dart';

/// Versioned local snapshots. Reject invalid data instead of inventing progress.
abstract final class MatchCodec {
  static String encode(MatchState state) =>
      jsonEncode({'schema': 1, 'state': state.toJson()});
  static MatchState decode(String source) {
    try {
      if (source.length > 16 * 1024 * 1024) throw const FormatException();
      final envelope = jsonDecode(source) as Map<String, dynamic>;
      if (envelope['schema'] != 1) throw const FormatException();
      final s = envelope['state'] as Map<String, dynamic>;
      if (s['ruleset'] != MatchState.ruleset) throw const FormatException();
      int number(String key, {int minimum = 0}) {
        final n = s[key];
        if (n is! int || n < minimum) throw const FormatException();
        return n;
      }

      final players = (s['players'] as List).map((value) {
        final p = value as Map<String, dynamic>;
        final name = p['name'] as String;
        if (name.trim().isEmpty || name.length > 1024) {
          throw const FormatException();
        }
        return PlayerState(
          color: PlayerColor.values.byName(p['color'] as String),
          name: name,
          progress: (p['progress'] as List).cast<int>(),
          hasCaptured: p['hasCaptured'] as bool,
          assistanceUnlocked: p['assistanceUnlocked'] as bool,
          seatType: SeatType.values.byName(p['seatType'] as String),
          difficulty: AiDifficulty.values.byName(p['difficulty'] as String),
        );
      }).toList();
      final state = MatchState(
        players: players,
        mode: MatchMode.values.byName(s['mode'] as String),
        activeSeat: number('activeSeat'),
        phase: TurnPhase.values.byName(s['phase'] as String),
        pending: (s['pending'] as List)
            .map((p) => PendingRoll(p['id'] as int, p['value'] as int))
            .toList(),
        rollsRemaining: number('rollsRemaining'),
        earnedBonuses: number('earnedBonuses'),
        sixStreak: number('sixStreak'),
        lastRoll: number('lastRoll'),
        nextRollId: number('nextRollId'),
        batch: number('batch'),
        turn: number('turn', minimum: 1),
        version: number('version'),
        unlockingRollId: number('unlockingRollId', minimum: -1),
        winningTeam: number('winningTeam', minimum: -1),
        arrivals: (s['arrivals'] as Map).cast<String, int>(),
        isDraw: s['isDraw'] as bool,
        requiresHandoff: s['requiresHandoff'] as bool,
        forfeitRanks: {
          for (final e in (s['forfeitRanks'] as Map).entries)
            PlayerColor.values.byName(e.key as String): e.value as int,
        },
        missedTurns: {
          for (final e in (s['missedTurns'] as Map).entries)
            PlayerColor.values.byName(e.key as String): e.value as int,
        },
        ranks: (s['ranks'] as List)
            .map((c) => PlayerColor.values.byName(c as String))
            .toList(),
        events: (s['events'] as List)
            .map(
              (e) => RuleEvent(
                e['sequence'] as int,
                e['type'] as String,
                PlayerColor.values.byName(e['player'] as String),
                e['detail'] as String,
              ),
            )
            .toList(),
        message: s['message'] as String,
      );
      if (state.sixStreak > 2 ||
          state.lastRoll > 6 ||
          state.pending.map((r) => r.id).toSet().length !=
              state.pending.length ||
          state.pending.any(
            (r) =>
                r.id < 0 ||
                r.id >= state.nextRollId ||
                r.value < 1 ||
                r.value > 6,
          )) {
        throw const FormatException();
      }
      if (state.canRoll
          ? state.rollsRemaining < 1
          : state.rollsRemaining != 0) {
        throw const FormatException();
      }
      if (state.phase == TurnPhase.movement && state.pending.isEmpty) {
        throw const FormatException();
      }
      if ((state.phase == TurnPhase.turnComplete ||
              state.phase == TurnPhase.finished) &&
          (state.pending.isNotEmpty ||
              state.earnedBonuses != 0 ||
              state.sixStreak != 0)) {
        throw const FormatException();
      }
      for (final p in players) {
        if (p.assistanceUnlocked &&
            (state.mode != MatchMode.sathi || p.finishedCount != 4)) {
          throw const FormatException();
        }
      }
      final ids = {
        for (final p in players)
          for (var t = 0; t < 4; t++) p.tokenId(t),
      };
      if (state.arrivals.entries.any(
        (e) => !ids.contains(e.key) || e.value < 0 || e.value > state.version,
      )) {
        throw const FormatException();
      }
      if (state.events.indexed.any(
        (e) =>
            e.$1 != e.$2.sequence ||
            !players.any((p) => p.color == e.$2.player),
      )) {
        throw const FormatException();
      }
      if (state.mode == MatchMode.individual) {
        if (state.winningTeam != -1 || state.unlockingRollId != -1) {
          throw const FormatException();
        }
        if (state.phase == TurnPhase.finished
            ? !state.isDraw && state.ranks.length != players.length
            : state.ranks.length > players.length - 2) {
          throw const FormatException();
        }
        for (final color in state.ranks.take(
          state.phase == TurnPhase.finished && !state.isDraw
              ? state.ranks.length - 1
              : state.ranks.length,
        )) {
          final survivorByForfeit =
              state.phase == TurnPhase.finished &&
              state.forfeitRanks.isNotEmpty &&
              state.ranks.indexOf(color) ==
                  state.ranks.length - state.forfeitRanks.length - 1;
          if (!state.forfeitRanks.containsKey(color) &&
              !survivorByForfeit &&
              players.singleWhere((p) => p.color == color).finishedCount != 4) {
            throw const FormatException();
          }
        }
        if (state.phase != TurnPhase.finished &&
            state.ranks.contains(state.active.color)) {
          throw const FormatException();
        }
      } else {
        if (state.ranks.isNotEmpty || state.winningTeam > 1) {
          throw const FormatException();
        }
        if (state.phase == TurnPhase.finished) {
          if (!state.isDraw &&
              (state.winningTeam < 0 ||
                  !players
                      .where((p) => p.color.index % 2 == state.winningTeam)
                      .every(
                        (p) =>
                            p.finishedCount == 4 ||
                            state.forfeitRanks.isNotEmpty,
                      ))) {
            throw const FormatException();
          }
        } else if (state.winningTeam != -1) {
          throw const FormatException();
        }
        if (state.unlockingRollId >= 0 &&
            (!state.canRoll ||
                state.active.assistanceUnlocked ||
                state.active.finishedCount != 4 ||
                !state.pending.any(
                  (r) => r.id == state.unlockingRollId && r.value == 6,
                ))) {
          throw const FormatException();
        }
      }
      if (state.isDraw && state.phase != TurnPhase.finished) {
        throw const FormatException();
      }
      if (state.forfeitRanks.keys.any(
            (c) => !players.any((p) => p.color == c),
          ) ||
          state.forfeitRanks.values.any((v) => v < 1 || v > players.length) ||
          state.forfeitRanks.values.toSet().length !=
              state.forfeitRanks.length ||
          state.missedTurns.entries.any(
            (e) =>
                !players.any((p) => p.color == e.key) ||
                e.value < 0 ||
                e.value > 3,
          )) {
        throw const FormatException();
      }
      return state;
    } catch (_) {
      throw const FormatException(
        'Saved match is invalid or uses an unsupported rules version.',
      );
    }
  }
}
