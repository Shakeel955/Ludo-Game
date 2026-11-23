import 'board_geometry.dart';
import 'match_state.dart';

class RuleViolation implements Exception {
  const RuleViolation(this.code);
  final String code;
  @override
  String toString() => code;
}

/// Pure transitions: no widgets, random generator, clock, storage or network.
abstract final class LudoRules {
  /// A bounded uniform draw over occupied seats; no inactive seat can start.
  static int chooseStarter(
    int Function(int upperBound) nextInt, {
    int playerCount = 2,
  }) {
    if (playerCount < 2 || playerCount > 4) {
      throw ArgumentError('Use 2–4 seats.');
    }
    final seat = nextInt(playerCount);
    if (seat < 0 || seat >= playerCount) {
      throw ArgumentError('Invalid starting-seat draw.');
    }
    return seat;
  }

  static MatchState start({
    required int startingSeat,
    String redName = 'Red',
    String yellowName = 'Yellow',
    List<PlayerState>? players,
    MatchMode mode = MatchMode.individual,
    bool requiresHandoff = true,
  }) => MatchState(
    players: players == null
        ? [
            PlayerState(
              color: PlayerColor.red,
              name: redName.trim().isEmpty ? 'Red' : redName.trim(),
            ),
            PlayerState(
              color: PlayerColor.yellow,
              name: yellowName.trim().isEmpty ? 'Yellow' : yellowName.trim(),
            ),
          ]
        : (List<PlayerState>.of(players)
            ..sort((a, b) => a.color.index.compareTo(b.color.index))),
    activeSeat: startingSeat,
    mode: mode,
    requiresHandoff: requiresHandoff,
    message: 'Roll to begin.',
  );

  static void _check(
    MatchState state,
    PlayerColor actor,
    int? expectedVersion, {
    bool movement = false,
  }) {
    if (state.phase == TurnPhase.finished) {
      throw const RuleViolation('MATCH_FINISHED');
    }
    if (actor != (movement ? state.movementOwner.color : state.active.color)) {
      throw const RuleViolation('NOT_YOUR_TURN');
    }
    if (expectedVersion != null && expectedVersion != state.version) {
      throw const RuleViolation('STALE_VERSION');
    }
  }

  static MatchState ready(
    MatchState state, {
    required PlayerColor actor,
    int? expectedVersion,
  }) {
    _check(state, actor, expectedVersion);
    if (state.phase != TurnPhase.turnComplete) {
      throw const RuleViolation('NOT_HANDOFF');
    }
    final change = _Change(state);
    change.state = state.copyWith(
      phase: TurnPhase.rolling,
      rollsRemaining: 1,
      sixStreak: 0,
      batch: 0,
      lastRoll: 0,
      message: 'Roll to begin.',
    );
    change.emit('TURN_STARTED', state.active.name);
    return change.finish();
  }

  static MatchState roll(
    MatchState state,
    int value, {
    required PlayerColor actor,
    int? expectedVersion,
  }) {
    _check(state, actor, expectedVersion);
    if (!state.canRoll || state.rollsRemaining < 1) {
      throw const RuleViolation('NOT_ROLLING');
    }
    if (value < 1 || value > 6) throw const RuleViolation('INVALID_DIE');
    final change = _Change(state);
    final streak = value == 6 ? state.sixStreak + 1 : 0;
    change.state = state.copyWith(
      lastRoll: value,
      sixStreak: streak,
      pending: [...state.pending, PendingRoll(state.nextRollId, value)],
      nextRollId: state.nextRollId + 1,
      rollsRemaining: state.rollsRemaining - 1 + (value == 6 ? 1 : 0),
    );
    change.emit('DIE_ROLLED', '$value');
    if (state.mode == MatchMode.sathi &&
        state.active.finishedCount == 4 &&
        !state.active.assistanceUnlocked &&
        state.unlockingRollId < 0 &&
        value == 6) {
      change.state = change.state.copyWith(unlockingRollId: state.nextRollId);
    }
    if (streak == 3) {
      change.emit(
        'BATCH_CANCELLED',
        'Three consecutive sixes; current batch cancelled.',
      );
      _endTurn(change, 'Three sixes: this batch was cancelled.');
    } else if (change.state.rollsRemaining == 0) {
      if (change.state.unlockingRollId >= 0) {
        final players = [...change.state.players];
        players[state.activeSeat] = state.active.copyWith(
          assistanceUnlocked: true,
        );
        final unlockId = change.state.unlockingRollId;
        change.state = change.state.copyWith(
          players: players,
          pending: change.state.pending.where((r) => r.id > unlockId).toList(),
          unlockingRollId: -1,
        );
        change.emit(
          'ASSISTANCE_UNLOCKED',
          'Unlocking six $unlockId consumed; later batch results may assist.',
        );
      }
      change.state = change.state.copyWith(
        phase: TurnPhase.movement,
        message: 'Choose a pending number, then a legal token.',
      );
      _settle(change);
    } else {
      change.state = change.state.copyWith(
        message: value == 6
            ? 'Six! Finish rolling before moving.'
            : 'Finish the bonus rolls before moving.',
      );
    }
    return change.finish();
  }

  static int? destination(PlayerState player, int token, int value) {
    if (token < 0 || token >= 4 || value < 1 || value > 6) return null;
    final from = player.progress[token];
    if (from == 56) return null;
    if (from == -1) return value == 6 ? 0 : null;
    final to = from + value;
    if (to > 56 || (!player.hasCaptured && to > 50)) return null;
    return to;
  }

  static List<int> legalTokens(MatchState state, int rollId) {
    if (state.phase != TurnPhase.movement) return const [];
    final matching = state.pending.where((r) => r.id == rollId);
    if (matching.isEmpty) return const [];
    final value = matching.first.value;
    return [
      for (var t = 0; t < 4; t++)
        if (destination(state.movementOwner, t, value) != null) t,
    ];
  }

  static MatchState move(
    MatchState state, {
    required PlayerColor actor,
    required int rollId,
    required int token,
    int? expectedVersion,
  }) {
    _check(state, actor, expectedVersion, movement: true);
    if (!legalTokens(state, rollId).contains(token)) {
      throw const RuleViolation('ILLEGAL_MOVE');
    }
    final result = state.pending.firstWhere((r) => r.id == rollId);
    final to = destination(state.movementOwner, token, result.value)!;
    final change = _Change(state);
    final players = [...state.players];
    final moverSeat = players.indexWhere(
      (p) => p.color == state.movementOwner.color,
    );
    var mover = players[moverSeat];
    final from = mover.progress[token];
    final arrivals = {...state.arrivals}..remove(mover.tokenId(token));
    final positions = [...mover.progress]..[token] = to;
    var captured = false;
    change.emit(
      'TOKEN_MOVED',
      '${mover.tokenId(token)}:${mover.progress[token]}->$to',
    );
    // Commit movement before resolving source-square protection loss.
    players[moverSeat] = mover.copyWith(progress: positions);
    if (to <= 50) arrivals[mover.tokenId(token)] = state.version + 1;
    if (state.mode == MatchMode.sathi && from >= 0 && from <= 50) {
      _pairBreak(
        change,
        players,
        arrivals,
        BoardGeometry.outerIndex(mover.color, from),
      );
    }
    if (to <= 50) {
      final square = BoardGeometry.outerIndex(mover.color, to);
      if (!BoardGeometry.safe.contains(square)) {
        for (var enemySeat = 0; enemySeat < players.length; enemySeat++) {
          if (enemySeat == moverSeat ||
              (state.mode == MatchMode.sathi &&
                  _team(players[enemySeat].color) == _team(mover.color))) {
            continue;
          }
          final enemy = players[enemySeat];
          if (state.mode == MatchMode.sathi &&
              _protected(players, enemy.color, square)) {
            continue;
          }
          final victims = [...enemy.progress];
          for (var t = 0; t < 4; t++) {
            if (victims[t] >= 0 &&
                victims[t] <= 50 &&
                BoardGeometry.outerIndex(enemy.color, victims[t]) == square) {
              victims[t] = -1;
              arrivals.remove(enemy.tokenId(t));
              captured = true;
              change.emit('TOKEN_CAPTURED', enemy.tokenId(t));
            }
          }
          players[enemySeat] = enemy.copyWith(progress: victims);
        }
      }
    }
    if (captured && !mover.hasCaptured) {
      change.emit('HOME_UNLOCKED', mover.name);
    }
    mover = mover.copyWith(
      progress: positions,
      hasCaptured: mover.hasCaptured || captured,
    );
    players[moverSeat] = mover;
    final bonuses = (captured ? 1 : 0) + (to == 56 ? 1 : 0);
    if (to == 56) change.emit('TOKEN_FINISHED', mover.tokenId(token));
    if (bonuses > 0) change.emit('BONUS_EARNED', '$bonuses');
    change.state = state.copyWith(
      players: players,
      arrivals: arrivals,
      pending: state.pending.where((r) => r.id != rollId).toList(),
      earnedBonuses: state.earnedBonuses + bonuses,
      message: captured
          ? 'Capture! ${mover.name} has unlocked Home.'
          : to == 56
          ? 'Token finished. A bonus roll is earned.'
          : '${mover.tokenId(token)} moved ${result.value}.',
    );
    if (state.mode == MatchMode.sathi) {
      final team = _team(mover.color);
      if (players
          .where((p) => _team(p.color) == team)
          .every((p) => p.finishedCount == 4)) {
        change.state = change.state.copyWith(
          phase: TurnPhase.finished,
          winningTeam: team,
          pending: [],
          rollsRemaining: 0,
          earnedBonuses: 0,
          sixStreak: 0,
          message: 'Both teammates finished. Team victory.',
        );
        change.emit('MATCH_FINISHED', 'team:$team');
      } else {
        _settle(change);
      }
    } else if (mover.finishedCount == 4) {
      final ranks = [...state.ranks, mover.color];
      change.state = change.state.copyWith(ranks: ranks);
      change.emit('RANK_ASSIGNED', '${mover.color.name}:${ranks.length}');
      final unfinished = players
          .where(
            (p) =>
                !ranks.contains(p.color) &&
                !state.forfeitRanks.containsKey(p.color),
          )
          .toList();
      if (unfinished.length == 1) {
        final loser = unfinished.single;
        change.state = change.state.copyWith(
          phase: TurnPhase.finished,
          ranks: [...ranks, loser.color, ..._orderedForfeits(state)],
          pending: [],
          rollsRemaining: 0,
          earnedBonuses: 0,
          sixStreak: 0,
          message:
              '${players.firstWhere((p) => p.color == ranks.first).name} wins. ${loser.name} is LOSER.',
        );
        change.emit(
          'RANK_ASSIGNED',
          '${loser.color.name}:${players.length}:LOSER',
        );
        change.emit('MATCH_FINISHED', ranks.first.name);
      } else {
        // Individual finishers stop rolling; their remaining results/bonuses
        // cannot be donated to another seat. The ranking race continues.
        _endTurn(change, '${mover.name} finished in place ${ranks.length}.');
      }
    } else {
      _settle(change);
    }
    return change.finish();
  }

  static void _settle(_Change change) {
    final state = change.state;
    if (state.pending.any((r) => legalTokens(state, r.id).isNotEmpty)) return;
    if (state.pending.isNotEmpty) {
      change.emit(
        'ROLLS_DISCARDED',
        state.pending.map((r) => r.value).join(','),
      );
    }
    if (state.earnedBonuses > 0) {
      change.state = state.copyWith(
        phase: TurnPhase.bonuses,
        pending: [],
        rollsRemaining: state.earnedBonuses,
        earnedBonuses: 0,
        sixStreak: 0,
        lastRoll: 0,
        batch: state.batch + 1,
        message: 'Roll all earned bonuses before moving.',
      );
      change.emit('BONUS_BATCH_STARTED', '${state.earnedBonuses}');
    } else {
      _endTurn(
        change,
        state.pending.isNotEmpty
            ? 'No legal movement remains. Unusable numbers discarded.'
            : state.message,
      );
    }
  }

  static void _endTurn(_Change change, String reason, {bool missed = false}) {
    change.emit('TURN_ENDED', reason);
    if (_permanentlyBlocked(change.state)) {
      change.state = change.state.copyWith(
        phase: TurnPhase.finished,
        isDraw: true,
        pending: [],
        rollsRemaining: 0,
        earnedBonuses: 0,
        sixStreak: 0,
        unlockingRollId: -1,
        message: 'DRAW — No remaining player can ever move.',
      );
      change.emit('MATCH_DRAWN', 'No possible movement for any result.');
      return;
    }
    var next = change.state.activeSeat;
    for (var offset = 1; offset <= change.state.players.length; offset++) {
      final candidate =
          (change.state.activeSeat + offset) % change.state.players.length;
      if (!change.state.forfeitRanks.containsKey(
            change.state.players[candidate].color,
          ) &&
          (change.state.mode == MatchMode.sathi ||
              !change.state.ranks.contains(
                change.state.players[candidate].color,
              ))) {
        next = candidate;
        break;
      }
    }
    change.state = change.state.copyWith(
      activeSeat: next,
      phase: change.state.requiresHandoff
          ? TurnPhase.turnComplete
          : TurnPhase.rolling,
      pending: [],
      rollsRemaining: change.state.requiresHandoff ? 0 : 1,
      earnedBonuses: 0,
      sixStreak: 0,
      lastRoll: 0,
      unlockingRollId: -1,
      missedTurns: missed
          ? change.state.missedTurns
          : {...change.state.missedTurns, change.state.active.color: 0},
      turn: change.state.turn + 1,
      message: reason,
    );
  }

  static List<PlayerColor> _orderedForfeits(MatchState s) {
    final entries = s.forfeitRanks.entries.toList()
      ..sort((a, b) => a.value.compareTo(b.value));
    return entries.map((e) => e.key).toList();
  }

  static bool _permanentlyBlocked(MatchState s) {
    final remaining = s.players.where(
      (p) => !s.forfeitRanks.containsKey(p.color) && p.finishedCount < 4,
    );
    return remaining.isNotEmpty &&
        !remaining.any(
          (p) => List.generate(
            4,
            (t) => List.generate(
              6,
              (n) => destination(p, t, n + 1) != null,
            ).any((v) => v),
          ).any((v) => v),
        );
  }

  /// Trusted authority timeout; offline UI never schedules a turn timer.
  static MatchState timeout(MatchState state, {int? expectedVersion}) {
    _check(state, state.active.color, expectedVersion);
    if (state.phase == TurnPhase.turnComplete) {
      throw const RuleViolation('NOT_ACTIONABLE');
    }
    final change = _Change(state);
    final misses = (state.missedTurns[state.active.color] ?? 0) + 1;
    change.state = state.copyWith(
      missedTurns: {...state.missedTurns, state.active.color: misses},
    );
    change.emit(
      'ACTION_TIMEOUT',
      'Current batch cancelled; scheduled turn missed.',
    );
    if (misses >= 3) {
      _forfeit(change, state.active.color);
    } else {
      _endTurn(change, 'Action timed out.', missed: true);
    }
    return change.finish();
  }

  /// Trusted authority operation; a client cannot submit its own forfeit ranking.
  static MatchState forfeit(
    MatchState state,
    PlayerColor player, {
    int? expectedVersion,
  }) {
    _check(state, state.active.color, expectedVersion);
    if (!state.players.any((p) => p.color == player) ||
        state.ranks.contains(player) ||
        state.forfeitRanks.containsKey(player)) {
      throw const RuleViolation('INVALID_FORFEIT');
    }
    final change = _Change(state);
    _forfeit(change, player);
    return change.finish();
  }

  static void _forfeit(_Change change, PlayerColor color) {
    final state = change.state;
    var place = state.players.length;
    while (state.forfeitRanks.containsValue(place)) {
      place--;
    }
    final forfeits = {...state.forfeitRanks, color: place};
    change.emit('PLAYER_FORFEITED', '${color.name}:$place');
    if (state.mode == MatchMode.sathi) {
      change.state = state.copyWith(
        forfeitRanks: forfeits,
        winningTeam: 1 - _team(color),
        phase: TurnPhase.finished,
        pending: [],
        rollsRemaining: 0,
        earnedBonuses: 0,
        sixStreak: 0,
        unlockingRollId: -1,
        message: 'Team loses by forfeit.',
      );
      return;
    }
    final players = [
      for (final p in state.players)
        p.color == color
            ? p.copyWith(
                progress: const [-1, -1, -1, -1],
                assistanceUnlocked: false,
              )
            : p,
    ];
    final arrivals = {...state.arrivals}
      ..removeWhere((key, _) => key.startsWith(color.name[0].toUpperCase()));
    change.state = state.copyWith(
      players: players,
      forfeitRanks: forfeits,
      arrivals: arrivals,
    );
    final remaining = players
        .where(
          (p) =>
              !state.ranks.contains(p.color) && !forfeits.containsKey(p.color),
        )
        .toList();
    if (remaining.length == 1) {
      change.state = change.state.copyWith(
        phase: TurnPhase.finished,
        ranks: [
          ...state.ranks,
          remaining.single.color,
          ..._orderedForfeits(change.state),
        ],
        pending: [],
        rollsRemaining: 0,
        earnedBonuses: 0,
        sixStreak: 0,
        unlockingRollId: -1,
        message: 'Remaining player placed by forfeit.',
      );
    } else if (state.active.color == color) {
      _endTurn(change, 'Player forfeited.', missed: true);
    } else if (_permanentlyBlocked(change.state)) {
      change.state = change.state.copyWith(
        phase: TurnPhase.finished,
        isDraw: true,
        pending: [],
        rollsRemaining: 0,
        earnedBonuses: 0,
        sixStreak: 0,
        unlockingRollId: -1,
        message: 'DRAW — No remaining player can ever move.',
      );
    }
  }

  static int _team(PlayerColor color) => color.index % 2;
  static bool _onSquare(PlayerState p, int token, int square) =>
      p.progress[token] >= 0 &&
      p.progress[token] <= 50 &&
      BoardGeometry.outerIndex(p.color, p.progress[token]) == square;
  static bool _protected(
    List<PlayerState> players,
    PlayerColor color,
    int square,
  ) => players
      .where((p) => _team(p.color) == _team(color))
      .every(
        (p) => List.generate(4, (t) => _onSquare(p, t, square)).any((v) => v),
      );

  static void _pairBreak(
    _Change change,
    List<PlayerState> players,
    Map<String, int> arrivals,
    int square,
  ) {
    // Only a group protected before this movement can suffer the safe override.
    for (var team = 0; team < 2; team++) {
      final colors = players.where((p) => _team(p.color) == team).toList();
      if (!_protected(change.state.players, colors.first.color, square) ||
          _protected(players, colors.first.color, square)) {
        continue;
      }
      final enemies = <(int, int, int)>[];
      for (var seat = 0; seat < players.length; seat++) {
        if (_team(players[seat].color) == team) continue;
        for (var token = 0; token < 4; token++) {
          if (_onSquare(players[seat], token, square)) {
            enemies.add((
              seat,
              token,
              arrivals[players[seat].tokenId(token)] ?? 0,
            ));
          }
        }
      }
      if (enemies.isEmpty) continue;
      enemies.sort((a, b) {
        final age = a.$3.compareTo(b.$3);
        return age != 0
            ? age
            : players[a.$1].color.index.compareTo(players[b.$1].color.index);
      });
      final credited = enemies.first.$1;
      for (var seat = 0; seat < players.length; seat++) {
        if (_team(players[seat].color) != team) continue;
        final p = players[seat], positions = [...players[seat].progress];
        for (var t = 0; t < 4; t++) {
          if (_onSquare(p, t, square)) {
            positions[t] = -1;
            arrivals.remove(p.tokenId(t));
            change.emit(
              'PAIR_BREAK_CAPTURE',
              '${p.tokenId(t)} credited:${players[credited].color.name}; bonus:false',
            );
          }
        }
        players[seat] = p.copyWith(progress: positions);
      }
      players[credited] = players[credited].copyWith(hasCaptured: true);
    }
  }
}

class _Change {
  _Change(this.state) : version = state.version + 1, events = [...state.events];
  MatchState state;
  final int version;
  final List<RuleEvent> events;
  void emit(String type, String detail) =>
      events.add(RuleEvent(events.length, type, state.active.color, detail));
  MatchState finish() => state.copyWith(version: version, events: events);
}
