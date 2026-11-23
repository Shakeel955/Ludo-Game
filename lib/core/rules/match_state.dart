import 'board_geometry.dart';

enum TurnPhase { rolling, movement, bonuses, turnComplete, finished }

enum MatchMode { individual, sathi }

enum SeatType { human, ai }

enum AiDifficulty { easy, medium, hard }

class PendingRoll {
  const PendingRoll(this.id, this.value);
  final int id;
  final int value;
  Map<String, int> toJson() => {'id': id, 'value': value};
}

class PlayerState {
  PlayerState({
    required this.color,
    required this.name,
    List<int> progress = const [-1, -1, -1, -1],
    this.hasCaptured = false,
    this.assistanceUnlocked = false,
    this.seatType = SeatType.human,
    this.difficulty = AiDifficulty.easy,
  }) : progress = List.unmodifiable(progress) {
    if (progress.length != 4 || progress.any((p) => p < -1 || p > 56)) {
      throw ArgumentError('Exactly four valid token positions are required.');
    }
    if (!hasCaptured && progress.any((p) => p > 50)) {
      throw ArgumentError('Home requires a personal capture.');
    }
  }
  final PlayerColor color;
  final String name;

  /// -1 yard; 0..50 own outer route; 51..55 home lane; 56 finished.
  final List<int> progress;
  final bool hasCaptured;
  final bool assistanceUnlocked;
  final SeatType seatType;
  final AiDifficulty difficulty;
  int get finishedCount => progress.where((p) => p == 56).length;
  String tokenId(int index) => '${color.name[0].toUpperCase()}${index + 1}';
  PlayerState copyWith({
    List<int>? progress,
    bool? hasCaptured,
    bool? assistanceUnlocked,
  }) => PlayerState(
    color: color,
    name: name,
    progress: progress ?? this.progress,
    hasCaptured: hasCaptured ?? this.hasCaptured,
    assistanceUnlocked: assistanceUnlocked ?? this.assistanceUnlocked,
    seatType: seatType,
    difficulty: difficulty,
  );
  Map<String, Object> toJson() => {
    'color': color.name,
    'name': name,
    'progress': progress,
    'hasCaptured': hasCaptured,
    'assistanceUnlocked': assistanceUnlocked,
    'seatType': seatType.name,
    'difficulty': difficulty.name,
  };
}

class RuleEvent {
  const RuleEvent(this.sequence, this.type, this.player, this.detail);
  final int sequence;
  final String type;
  final PlayerColor player;
  final String detail;
  Map<String, Object> toJson() => {
    'sequence': sequence,
    'type': type,
    'player': player.name,
    'detail': detail,
  };
}

class MatchState {
  MatchState({
    required List<PlayerState> players,
    this.mode = MatchMode.individual,
    this.unlockingRollId = -1,
    this.winningTeam = -1,
    Map<String, int> arrivals = const {},
    this.isDraw = false,
    this.requiresHandoff = true,
    Map<PlayerColor, int> forfeitRanks = const {},
    Map<PlayerColor, int> missedTurns = const {},
    this.activeSeat = 0,
    this.phase = TurnPhase.rolling,
    List<PendingRoll> pending = const [],
    this.rollsRemaining = 1,
    this.earnedBonuses = 0,
    this.sixStreak = 0,
    this.lastRoll = 0,
    this.nextRollId = 0,
    this.batch = 0,
    this.turn = 1,
    this.version = 0,
    List<PlayerColor> ranks = const [],
    List<RuleEvent> events = const [],
    this.message = 'Roll to begin.',
  }) : players = List.unmodifiable(players),
       arrivals = Map.unmodifiable(arrivals),
       forfeitRanks = Map.unmodifiable(forfeitRanks),
       missedTurns = Map.unmodifiable(missedTurns),
       pending = List.unmodifiable(pending),
       ranks = List.unmodifiable(ranks),
       events = List.unmodifiable(events) {
    if (players.length < 2 ||
        players.length > 4 ||
        players.map((p) => p.color).toSet().length != players.length ||
        players.indexed.any(
          (entry) =>
              entry.$1 > 0 &&
              players[entry.$1 - 1].color.index >= entry.$2.color.index,
        ) ||
        activeSeat < 0 ||
        activeSeat >= players.length ||
        ranks.toSet().length != ranks.length ||
        ranks.any((color) => !players.any((p) => p.color == color))) {
      throw ArgumentError(
        'Use 2–4 distinct occupied colors in clockwise order and valid ranks.',
      );
    }
    if (mode == MatchMode.sathi &&
        (players.length != 4 ||
            players.any((p) => p.seatType == SeatType.ai))) {
      throw ArgumentError('Sathi requires four humans.');
    }
  }
  static const ruleset = 'owner-2026-11-21-offline-v4';
  final List<PlayerState> players;
  final MatchMode mode;
  final int unlockingRollId, winningTeam;
  final Map<String, int> arrivals;
  final bool isDraw;
  final bool requiresHandoff;
  final Map<PlayerColor, int> forfeitRanks, missedTurns;
  final int activeSeat;
  final TurnPhase phase;
  final List<PendingRoll> pending;
  final int rollsRemaining, earnedBonuses, sixStreak, lastRoll;
  final int nextRollId, batch, turn, version;
  final List<PlayerColor> ranks;
  final List<RuleEvent> events;
  final String message;
  PlayerState get active => players[activeSeat];
  PlayerState get movementOwner =>
      mode == MatchMode.sathi &&
          active.finishedCount == 4 &&
          active.assistanceUnlocked
      ? players.firstWhere((p) => p.color.index == (active.color.index + 2) % 4)
      : active;
  bool get canRoll => phase == TurnPhase.rolling || phase == TurnPhase.bonuses;
  MatchState copyWith({
    List<PlayerState>? players,
    MatchMode? mode,
    int? unlockingRollId,
    int? winningTeam,
    Map<String, int>? arrivals,
    bool? isDraw,
    bool? requiresHandoff,
    Map<PlayerColor, int>? forfeitRanks,
    Map<PlayerColor, int>? missedTurns,
    int? activeSeat,
    TurnPhase? phase,
    List<PendingRoll>? pending,
    int? rollsRemaining,
    int? earnedBonuses,
    int? sixStreak,
    int? lastRoll,
    int? nextRollId,
    int? batch,
    int? turn,
    int? version,
    List<PlayerColor>? ranks,
    List<RuleEvent>? events,
    String? message,
  }) => MatchState(
    players: players ?? this.players,
    mode: mode ?? this.mode,
    unlockingRollId: unlockingRollId ?? this.unlockingRollId,
    winningTeam: winningTeam ?? this.winningTeam,
    arrivals: arrivals ?? this.arrivals,
    isDraw: isDraw ?? this.isDraw,
    requiresHandoff: requiresHandoff ?? this.requiresHandoff,
    forfeitRanks: forfeitRanks ?? this.forfeitRanks,
    missedTurns: missedTurns ?? this.missedTurns,
    activeSeat: activeSeat ?? this.activeSeat,
    phase: phase ?? this.phase,
    pending: pending ?? this.pending,
    rollsRemaining: rollsRemaining ?? this.rollsRemaining,
    earnedBonuses: earnedBonuses ?? this.earnedBonuses,
    sixStreak: sixStreak ?? this.sixStreak,
    lastRoll: lastRoll ?? this.lastRoll,
    nextRollId: nextRollId ?? this.nextRollId,
    batch: batch ?? this.batch,
    turn: turn ?? this.turn,
    version: version ?? this.version,
    ranks: ranks ?? this.ranks,
    events: events ?? this.events,
    message: message ?? this.message,
  );
  Map<String, Object> toJson() => {
    'ruleset': ruleset,
    'mode': mode.name,
    'unlockingRollId': unlockingRollId,
    'winningTeam': winningTeam,
    'arrivals': arrivals,
    'isDraw': isDraw,
    'requiresHandoff': requiresHandoff,
    'forfeitRanks': {for (final e in forfeitRanks.entries) e.key.name: e.value},
    'missedTurns': {for (final e in missedTurns.entries) e.key.name: e.value},
    'players': players.map((p) => p.toJson()).toList(),
    'activeSeat': activeSeat,
    'phase': phase.name,
    'pending': pending.map((r) => r.toJson()).toList(),
    'rollsRemaining': rollsRemaining,
    'earnedBonuses': earnedBonuses,
    'sixStreak': sixStreak,
    'lastRoll': lastRoll,
    'nextRollId': nextRollId,
    'batch': batch,
    'turn': turn,
    'version': version,
    'ranks': ranks.map((r) => r.name).toList(),
    'events': events.map((e) => e.toJson()).toList(),
    'message': message,
  };
}
