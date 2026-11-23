import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

MatchState seed({
  int seat = 0,
  List<List<int>>? positions,
  Set<int> kills = const {},
  Set<int> help = const {},
  Map<String, int> arrivals = const {},
}) => LudoRules.start(
  startingSeat: seat,
  mode: MatchMode.sathi,
  players: [
    for (var i = 0; i < 4; i++)
      PlayerState(
        color: PlayerColor.values[i],
        name: PlayerColor.values[i].name,
        progress: positions?[i] ?? [-1, -1, -1, -1],
        hasCaptured: kills.contains(i),
        assistanceUnlocked: help.contains(i),
      ),
  ],
).copyWith(arrivals: arrivals);
MatchState roll(MatchState s, int n) =>
    LudoRules.roll(s, n, actor: s.active.color);
MatchState move(MatchState s, int id, int token) =>
    LudoRules.move(s, actor: s.movementOwner.color, rollId: id, token: token);

void main() {
  test('Sathi requires four occupied seats', () {
    expect(
      () => LudoRules.start(startingSeat: 0, mode: MatchMode.sathi),
      throwsArgumentError,
    );
  });
  for (final safe in [false, true]) {
    final square = safe ? 47 : 11;
    List<int> at(int color, {int copies = 1}) => [
      for (var i = 0; i < 4; i++)
        i < copies
            ? (square - BoardGeometry.starts[PlayerColor.values[color]]! + 52) %
                  52
            : -1,
    ];
    test(
      'Protected pair coexists with landing enemy on ${safe ? 'safe' : 'ordinary'} cell',
      () {
        var s = seed(
          seat: 1,
          positions: [
            at(0),
            [(square - 14 + 52) % 52, -1, -1, -1],
            at(2),
            [-1, -1, -1, -1],
          ],
        );
        s = move(roll(s, 1), 0, 0);
        expect(s.players[0].progress.first, at(0).first);
        expect(s.players[2].progress.first, at(2).first);
        expect(s.players[1].hasCaptured, isFalse);
        expect(s.events.where((e) => e.type == 'TOKEN_CAPTURED'), isEmpty);
      },
    );
    test(
      'Pair break captures exposed ally on ${safe ? 'safe' : 'ordinary'} cell, never off-turn bonus',
      () {
        var s = seed(
          positions: [
            at(0),
            at(1),
            at(2),
            [-1, -1, -1, -1],
          ],
        );
        s = move(roll(s, 1), 0, 0);
        expect(s.players[2].progress, [-1, -1, -1, -1]);
        expect(s.players[1].hasCaptured, isTrue);
        expect(s.players[0].hasCaptured, isFalse);
        expect(s.players[2].hasCaptured, isFalse);
        expect(s.events.where((e) => e.type == 'PAIR_BREAK_CAPTURE').length, 1);
        expect(s.phase, TurnPhase.turnComplete);
        expect(s.earnedBonuses, 0);
      },
    );
    test(
      'One allied color remains represented: multi-token protection survives',
      () {
        var s = seed(
          positions: [
            at(0, copies: 2),
            at(1),
            at(2),
            [-1, -1, -1, -1],
          ],
        );
        s = move(roll(s, 1), 0, 0);
        expect(s.players[2].progress.first, at(2).first);
        expect(s.players[0].progress[1], at(0).first);
        expect(s.events.where((e) => e.type == 'PAIR_BREAK_CAPTURE'), isEmpty);
      },
    );
    test(
      'Last allied representative leaves: all exposed allied tokens captured',
      () {
        var s = seed(
          positions: [
            at(0),
            at(1),
            at(2, copies: 3),
            [-1, -1, -1, -1],
          ],
          kills: {2},
        );
        s = move(roll(s, 1), 0, 0);
        expect(s.players[2].progress, [-1, -1, -1, -1]);
        expect(s.players[2].hasCaptured, isTrue);
        expect(s.events.where((e) => e.type == 'PAIR_BREAK_CAPTURE').length, 3);
        expect(s.players[1].hasCaptured, isTrue);
      },
    );
  }
  test('Teammates cannot be captured; joining creates protection instead', () {
    var s = seed(
      positions: [
        [10, -1, -1, -1],
        [-1, -1, -1, -1],
        [37, -1, -1, -1],
        [-1, -1, -1, -1],
      ],
    );
    s = move(roll(s, 1), 0, 0);
    expect(s.players[2].progress.first, 37);
    expect(s.players[0].hasCaptured, isFalse);
  });
  test('Intact enemy pair is protected even if the landing player forms its own pair', () {
    var s = seed(
      positions: [
        [10, -1, -1, -1],
        [50, -1, -1, -1],
        [37, -1, -1, -1],
        [24, -1, -1, -1],
      ],
    );
    s = move(roll(s, 1), 0, 0);
    expect(s.players[1].progress.first, 50);
    expect(s.players[3].progress.first, 24);
    expect(s.players[0].hasCaptured, isFalse);
  });
  test('Earliest enemy still present gets pair-break credit; fixture tie uses clockwise order', () {
    for (final blueFirst in [false, true]) {
      var s = seed(
        positions: [
          [11, -1, -1, -1],
          [50, -1, -1, -1],
          [37, -1, -1, -1],
          [24, -1, -1, -1],
        ],
        arrivals: blueFirst ? {'G1': 8, 'B1': 3} : {},
      );
      s = move(roll(s, 1), 0, 0);
      expect(s.players[blueFirst ? 3 : 1].hasCaptured, isTrue);
      expect(s.players[blueFirst ? 1 : 3].hasCaptured, isFalse);
    }
  });
  test(
    'Leaving discards prior arrival; yard re-entry gets a fresh arrival order',
    () {
      var s = seed(
        seat: 1,
        positions: [
          [-1, -1, -1, -1],
          [3, -1, -1, -1],
          [-1, -1, -1, -1],
          [-1, -1, -1, -1],
        ],
        arrivals: {'G1': 1},
      );
      s = move(roll(s, 1), 0, 0);
      expect(s.arrivals['G1'], greaterThan(1));
      s = s.copyWith(
        activeSeat: 1,
        phase: TurnPhase.rolling,
        rollsRemaining: 1,
        players: [
          s.players[0],
          s.players[1].copyWith(progress: [-1, -1, -1, -1]),
          s.players[2],
          s.players[3],
        ],
        arrivals: {},
        pending: [],
      );
      s = roll(roll(s, 6), 1);
      s = move(s, s.pending.first.id, 0);
      expect(s.arrivals['G1'], s.version);
    },
  );
  test(
    'Unlocking [6,6,6] cancels new assistance and the entire unconsumed batch',
    () {
      var s = seed(
        positions: [
          [56, 56, 56, 56],
          [-1, -1, -1, -1],
          [3, -1, -1, -1],
          [-1, -1, -1, -1],
        ],
        kills: {0},
      );
      for (final n in [6, 6, 6]) {
        s = roll(s, n);
      }
      expect(s.players[0].assistanceUnlocked, isFalse);
      expect(s.pending, isEmpty);
      expect(s.unlockingRollId, -1);
      expect(s.activeSeat, 1);
    },
  );
  test('Unlocking six consumed; same-batch later results belong to teammate, not roller', () {
    var s = seed(
      positions: [
        [56, 56, 56, 56],
        [-1, -1, -1, -1],
        [3, -1, -1, -1],
        [-1, -1, -1, -1],
      ],
      kills: {0},
    );
    s = roll(s, 6);
    expect(s.players[0].assistanceUnlocked, isFalse);
    expect(s.phase, TurnPhase.rolling);
    s = roll(s, 2);
    expect(s.players[0].assistanceUnlocked, isTrue);
    expect(s.pending.map((r) => r.value), [2]);
    expect(s.active.color, PlayerColor.red);
    expect(s.movementOwner.color, PlayerColor.yellow);
    expect(
      () => LudoRules.move(
        s,
        actor: PlayerColor.red,
        rollId: s.pending.single.id,
        token: 0,
      ),
      throwsA(isA<RuleViolation>()),
    );
    s = move(s, s.pending.single.id, 0);
    expect(s.players[2].progress.first, 5);
    expect(s.players[0].progress, [56, 56, 56, 56]);
  });
  test('Unlock commits at batch completion; later bonus [6,6,6] preserves it and earlier capture', () {
    var s = seed(
      positions: [
        [56, 56, 56, 56],
        [24, -1, -1, -1],
        [10, -1, -1, -1],
        [-1, -1, -1, -1],
      ],
      kills: {0},
    );
    s = roll(roll(s, 6), 1);
    s = move(s, s.pending.single.id, 0);
    expect(s.phase, TurnPhase.bonuses);
    expect(s.active.color, PlayerColor.red);
    expect(s.players[2].hasCaptured, isTrue);
    expect(s.players[0].assistanceUnlocked, isTrue);
    final prior = s.players.map((p) => p.toJson()).toList();
    for (final n in [6, 6, 6]) {
      s = roll(s, n);
    }
    expect(s.players.map((p) => p.toJson()).toList(), prior);
    expect(s.activeSeat, 1);
  });
  test('Already unlocked helper may spend a six normally; no repeated unlocking cost', () {
    var s = seed(
      positions: [
        [56, 56, 56, 56],
        [-1, -1, -1, -1],
        [-1, -1, -1, -1],
        [-1, -1, -1, -1],
      ],
      kills: {0},
      help: {0},
    );
    s = roll(roll(s, 6), 1);
    expect(s.pending.map((r) => r.value), [6, 1]);
    s = move(s, s.pending.first.id, 0);
    expect(s.players[2].progress.first, 0);
    s = move(s, s.pending.single.id, 0);
    expect(s.players[2].progress.first, 1);
  });
  test('Finishing own four does not win or skip future Sathi dice turns', () {
    var s = seed(
      positions: [
        [56, 56, 56, 55],
        [-1, -1, -1, -1],
        [-1, -1, -1, -1],
        [-1, -1, -1, -1],
      ],
      kills: {0},
    );
    s = move(roll(s, 1), 0, 3);
    expect(s.phase, TurnPhase.bonuses);
    expect(s.ranks, isEmpty);
    s = roll(s, 1);
    for (var n = 0; n < 3; n++) {
      s = LudoRules.ready(s, actor: s.active.color);
      s = roll(s, 1);
    }
    expect(s.activeSeat, 0);
  });
  test('Both teammates finish: terminal team victory, no fake loser finishes or extra bonus', () {
    var s = seed(
      seat: 2,
      positions: [
        [56, 56, 56, 56],
        [-1, -1, -1, -1],
        [56, 56, 56, 55],
        [-1, -1, -1, -1],
      ],
      kills: {0, 2},
    );
    s = move(roll(s, 1), 0, 3);
    expect(s.phase, TurnPhase.finished);
    expect(s.winningTeam, 0);
    expect(s.ranks, isEmpty);
    expect(s.earnedBonuses, 0);
    expect(s.players[1].progress, [-1, -1, -1, -1]);
  });
}
