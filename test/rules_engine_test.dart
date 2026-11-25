import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

MatchState seed({
  List<int> red = const [0, -1, -1, -1],
  List<int> yellow = const [-1, -1, -1, -1],
  bool redKill = false,
  bool yellowKill = false,
  int active = 0,
}) => MatchState(
  players: [
    PlayerState(
      color: PlayerColor.red,
      name: 'Red',
      progress: red,
      hasCaptured: redKill,
    ),
    PlayerState(
      color: PlayerColor.yellow,
      name: 'Yellow',
      progress: yellow,
      hasCaptured: yellowKill,
    ),
  ],
  activeSeat: active,
);
MatchState roll(MatchState s, int value) =>
    LudoRules.roll(s, value, actor: s.active.color);
MatchState move(MatchState s, int id, int token) =>
    LudoRules.move(s, actor: s.active.color, rollId: id, token: token);
Matcher violation(String code) =>
    throwsA(isA<RuleViolation>().having((e) => e.code, 'code', code));

void main() {
  test(
    'OD-35 both starting draws map one-to-one to Red/Yellow, bound exactly 2',
    () {
      for (final outcome in [0, 1]) {
        var calls = 0;
        final starter = LudoRules.chooseStarter((bound) {
          expect(bound, 2);
          calls++;
          return outcome;
        });
        final state = LudoRules.start(startingSeat: starter);
        expect(
          state.active.color,
          [PlayerColor.red, PlayerColor.yellow][outcome],
        );
        expect(calls, 1);
      }
      expect(() => LudoRules.chooseStarter((_) => 2), throwsArgumentError);
    },
  );
  test(
    'OD-04 exactly eight tokens, both players in yard, immutable initial state',
    () {
      final s = LudoRules.start(startingSeat: 0);
      expect(s.players.map((p) => p.progress), [
        [-1, -1, -1, -1],
        [-1, -1, -1, -1],
      ]);
      expect(s.players.every((p) => !p.hasCaptured), isTrue);
      expect(() => s.players[0].progress[0] = 2, throwsUnsupportedError);
      expect(() => s.players.clear(), throwsUnsupportedError);
    },
  );
  test(
    'AT-66/70 geometry matches frozen source fixture and partitions every cell',
    () {
      final json = jsonDecode(
        File('test/fixtures/ludo_board_v1.json').readAsStringSync(),
      ) as Map<String, dynamic>;
      expect(
        BoardGeometry.outer.map((c) => [c.row, c.col]).toList(),
        json['outerTrackCoordinates'],
      );
      expect(BoardGeometry.outer.toSet().length, 52);
      expect(BoardGeometry.safe, json['safeOuterIndices']);
      expect(BoardGeometry.stars, json['starOuterIndices']);
      final cells = <Cell>{};
      void add(Cell c) {
        expect(c.row, inInclusiveRange(0, 14));
        expect(c.col, inInclusiveRange(0, 14));
        expect(cells.add(c), isTrue);
      }

      for (final c in BoardGeometry.outer) {
        add(c);
      }
      for (final color in PlayerColor.values) {
        expect(BoardGeometry.starts[color], json['starts'][color.name]);
        expect(
          BoardGeometry.lanes[color]!.map((c) => [c.row, c.col]).toList(),
          json['homeLaneCoordinates'][color.name],
        );
        expect(
          BoardGeometry.outerIndex(color, 50),
          json['homeEntryOuterIndex'][color.name],
        );
        for (final c in BoardGeometry.lanes[color]!) {
          add(c);
        }
      }
      for (var r = 0; r < 15; r++) {
        for (var c = 0; c < 15; c++) {
          if (((r < 6 || r >= 9) && (c < 6 || c >= 9)) ||
              (r >= 6 && r <= 8 && c >= 6 && c <= 8)) {
            add((row: r, col: c));
          }
        }
      }
      expect(cells.length, 225);
      expect(BoardGeometry.cell(PlayerColor.red, 56), (row: 7, col: 7));
    },
  );
  test('OD-09 no movement until all initial rolling completes', () {
    final s = roll(LudoRules.start(startingSeat: 0), 6);
    expect(s.phase, TurnPhase.rolling);
    expect(s.pending.single.value, 6);
    expect(() => move(s, 0, 0), violation('ILLEGAL_MOVE'));
    expect(s.players[0].progress, [-1, -1, -1, -1]);
  });
  test('R-02 [6,1] retains unusable 1 until six introduces token, same token twice', () {
    var s = roll(roll(LudoRules.start(startingSeat: 0), 6), 1);
    expect(s.pending.map((r) => r.value), [6, 1]);
    expect(LudoRules.legalTokens(s, 1), isEmpty);
    expect(() => move(s, 1, 0), violation('ILLEGAL_MOVE'));
    s = move(s, 0, 0);
    expect(s.players[0].progress[0], 0);
    expect(s.pending.single.value, 1);
    expect(LudoRules.legalTokens(s, 1), [0]);
    s = move(s, 1, 0);
    expect(s.players[0].progress[0], 1);
    expect(s.phase, TurnPhase.turnComplete);
    expect(s.active.color, PlayerColor.yellow);
  });
  test(
    'OD-09 player-selected pending order and different-token allocation',
    () {
      var s = roll(roll(seed(), 6), 2);
      s = move(s, 1, 0);
      expect(s.players[0].progress[0], 2);
      s = move(s, 0, 1);
      expect(s.players[0].progress, [2, 0, -1, -1]);
      expect(
        s.events.where((e) => e.type == 'TOKEN_MOVED').map((e) => e.detail),
        ['R1:0->2', 'R2:-1->0'],
      );
    },
  );
  test(
    'OD-11 third six cancels entire unconsumed batch before any movement',
    () {
      var s = LudoRules.start(startingSeat: 0);
      for (final n in [6, 6, 6]) {
        s = roll(s, n);
      }
      expect(s.phase, TurnPhase.turnComplete);
      expect(s.pending, isEmpty);
      expect(s.rollsRemaining, 0);
      expect(s.players[0].progress, [-1, -1, -1, -1]);
      expect(s.events.where((e) => e.type == 'BATCH_CANCELLED').length, 1);
    },
  );
  test(
    'GR-04 two sixes keep the same turn rolling; only the third cancels',
    () {
      var s = LudoRules.start(startingSeat: 0);
      s = roll(s, 6);
      expect(s.phase, TurnPhase.rolling);
      expect(s.active.color, PlayerColor.red);
      expect(s.rollsRemaining, 1);
      expect(s.sixStreak, 1);
      // Owner bug report: "do bar 6 ay tou bari khtm" — two sixes must
      // NOT end the turn. The same player keeps rolling.
      s = roll(s, 6);
      expect(s.phase, TurnPhase.rolling);
      expect(s.active.color, PlayerColor.red);
      expect(s.rollsRemaining, 1);
      expect(s.sixStreak, 2);
      expect(s.pending.map((r) => r.value), [6, 6]);
      expect(s.events.where((e) => e.type == 'BATCH_CANCELLED'), isEmpty);
      expect(s.events.where((e) => e.type == 'TURN_ENDED'), isEmpty);
      // A non-six completes the batch: all three results stay pending
      // for movement, still Red's turn.
      s = roll(s, 3);
      expect(s.phase, TurnPhase.movement);
      expect(s.active.color, PlayerColor.red);
      expect(s.pending.map((r) => r.value), [6, 6, 3]);
    },
  );
  test(
    'OD-12 bonus batch restarts the streak: 6,6 there does not cancel',
    () {
      // Red on 22 captures Yellow on outer 28 with a 6, earning a bonus.
      var s = seed(red: [22, -1, -1, -1], yellow: [2, -1, -1, -1]);
      s = roll(roll(s, 6), 1);
      expect(s.phase, TurnPhase.movement);
      s = move(s, 0, 0); // the 6: capture, bonus earned
      expect(s.earnedBonuses, 1);
      s = move(s, 1, 0); // the 1: batch spent, bonus batch begins
      expect(s.phase, TurnPhase.bonuses);
      expect(s.sixStreak, 0);
      s = roll(s, 6);
      expect(s.sixStreak, 1);
      s = roll(s, 6);
      // Still the same player's bonus batch — not cancelled, not passed.
      expect(s.phase, TurnPhase.bonuses);
      expect(s.active.color, PlayerColor.red);
      expect(s.sixStreak, 2);
      expect(s.events.where((e) => e.type == 'BATCH_CANCELLED'), isEmpty);
      s = roll(s, 2);
      expect(s.phase, TurnPhase.movement);
      expect(s.pending.map((r) => r.value), [6, 6, 2]);
    },
  );
  test('R-01 non-six resets streak inside a multiple-entitlement batch', () {
    var s = seed().copyWith(phase: TurnPhase.bonuses, rollsRemaining: 2);
    for (final n in [6, 6, 2, 6, 6, 1]) {
      s = roll(s, n);
    }
    expect(s.phase, TurnPhase.movement);
    expect(s.sixStreak, 0);
    expect(s.pending.map((r) => r.value), [6, 6, 2, 6, 6, 1]);
  });
  test(
    'OD-10 no-legal-result turn discards that batch and needs human handoff',
    () {
      final s = roll(LudoRules.start(startingSeat: 1), 3);
      expect(s.phase, TurnPhase.turnComplete);
      expect(s.active.color, PlayerColor.red);
      expect(
        s.events.where((e) => e.type == 'ROLLS_DISCARDED').single.detail,
        '3',
      );
      expect(() => roll(s, 6), violation('NOT_ROLLING'));
      expect(
        LudoRules.ready(s, actor: PlayerColor.red).phase,
        TurnPhase.rolling,
      );
    },
  );
  test('OD-10 unusable result cannot undo a prior valid move', () {
    var s = roll(roll(seed(red: [49, 50, 50, 50]), 6), 1);
    s = move(s, 1, 0);
    expect(s.players[0].progress[0], 50);
    expect(s.pending, isEmpty);
    expect(
      s.events.where((e) => e.type == 'ROLLS_DISCARDED').single.detail,
      '6',
    );
  });
  test(
    'OD-07 Home lock stops at junction, no truncation and no second lap',
    () {
      final locked = seed(red: [49, -1, -1, -1]).players[0];
      expect(LudoRules.destination(locked, 0, 1), 50);
      expect(LudoRules.destination(locked, 0, 2), isNull);
      final atEntrance = locked.copyWith(progress: [50, -1, -1, -1]);
      for (var n = 1; n <= 6; n++) {
        expect(LudoRules.destination(atEntrance, 0, n), isNull);
      }
      expect(
        LudoRules.destination(atEntrance.copyWith(hasCaptured: true), 0, 1),
        51,
      );
    },
  );
  test('OD-06 exact finish, overshoot, no movement after finished', () {
    final player = seed(red: [54, 56, -1, -1], redKill: true).players[0];
    expect(LudoRules.destination(player, 0, 2), 56);
    expect(LudoRules.destination(player, 0, 3), isNull);
    expect(LudoRules.destination(player, 1, 1), isNull);
    expect(
      () => PlayerState(
        color: PlayerColor.red,
        name: 'Invalid',
        progress: [51, -1, -1, -1],
      ),
      throwsArgumentError,
    );
  });
  test('OD-13 exact landing captures all exposed victims, one bonus and one unlock', () {
    final s = move(
      roll(seed(red: [10, -1, -1, -1], yellow: [37, 37, -1, -1]), 1),
      0,
      0,
    );
    expect(s.players[1].progress, [-1, -1, -1, -1]);
    expect(s.players[0].hasCaptured, isTrue);
    expect(s.phase, TurnPhase.bonuses);
    expect(s.rollsRemaining, 1);
    expect(s.events.where((e) => e.type == 'TOKEN_CAPTURED').length, 2);
    expect(s.events.where((e) => e.type == 'HOME_UNLOCKED').length, 1);
  });
  test('GR-07 passing over enemy is not capture', () {
    final s = move(
      roll(seed(red: [10, -1, -1, -1], yellow: [37, -1, -1, -1]), 2),
      0,
      0,
    );
    expect(s.players[1].progress[0], 37);
    expect(s.players[0].hasCaptured, isFalse);
    expect(s.phase, TurnPhase.turnComplete);
  });
  test('OD-08 safe star and safe start protect opposing tokens, no safe bonus', () {
    for (final square in BoardGeometry.safe) {
      // Avoid the Red route's excluded step 51; use an exact valid predecessor.
      if (square == 0) continue;
      final enemy = (square - 26 + 52) % 52;
      if (enemy > 50) continue;
      final s = move(
        roll(
          seed(red: [square - 1, -1, -1, -1], yellow: [enemy, -1, -1, -1]),
          1,
        ),
        0,
        0,
      );
      expect(s.players[1].progress[0], enemy);
      expect(s.players[0].hasCaptured, isFalse);
      expect(s.phase, TurnPhase.turnComplete);
    }
    // Red's start is also safe when an active Red token lands there via entry.
    var s = roll(
      roll(seed(red: [-1, -1, -1, -1], yellow: [26, -1, -1, -1]), 6),
      1,
    );
    s = move(s, 0, 0);
    expect(s.players[1].progress[0], 26);
  });
  test(
    'OD-17 own-color stack neither captures self nor blocks enemy passage',
    () {
      var s = move(roll(seed(red: [10, 11, -1, -1]), 1), 0, 0);
      expect(s.players[0].progress, [11, 11, -1, -1]);
      expect(s.players[0].hasCaptured, isFalse);
      s = LudoRules.ready(s, actor: s.active.color);
      s = s.copyWith(
        players: [
          s.players[0],
          s.players[1].copyWith(progress: [36, -1, -1, -1]),
        ],
      );
      s = move(roll(s, 1), 1, 0);
      expect(s.players[0].progress, [-1, -1, -1, -1]);
    },
  );
  test('GR-19 previously earned personal kill survives being captured', () {
    final s = move(
      roll(
        seed(
          red: [11, -1, -1, -1],
          yellow: [36, -1, -1, -1],
          redKill: true,
          active: 1,
        ),
        1,
      ),
      0,
      0,
    );
    expect(s.players[0].progress[0], -1);
    expect(s.players[0].hasCaptured, isTrue);
    expect(s.players[1].hasCaptured, isTrue);
  });
  test('OD-14 each nonterminal finish earns a bonus, cannot finish twice', () {
    var s = move(roll(seed(red: [55, -1, -1, -1], redKill: true), 1), 0, 0);
    expect(s.players[0].finishedCount, 1);
    expect(s.phase, TurnPhase.bonuses);
    expect(s.rollsRemaining, 1);
    s = roll(roll(s, 6), 1);
    expect(LudoRules.legalTokens(s, 1), isNot(contains(0)));
    expect(s.events.where((e) => e.type == 'TOKEN_FINISHED').length, 1);
  });
  test(
    'OD-15/16 collect multiple bonuses, finish rolling all before movement',
    () {
      var s = roll(roll(seed(red: [50, 55, -1, -1], redKill: true), 6), 1);
      s = move(s, 0, 0);
      expect(s.phase, TurnPhase.movement);
      expect(s.earnedBonuses, 1);
      s = move(s, 1, 1);
      expect(s.phase, TurnPhase.bonuses);
      expect(s.rollsRemaining, 2);
      s = roll(s, 6);
      expect(s.rollsRemaining, 2);
      expect(LudoRules.legalTokens(s, 2), isEmpty);
      s = roll(s, 3);
      expect(s.canRoll, isTrue);
      s = roll(s, 4);
      expect(s.phase, TurnPhase.movement);
      expect(s.pending.map((r) => r.value), [6, 3, 4]);
      expect(s.sixStreak, 0);
    },
  );
  test(
    'OD-15/16 six and capture are independent and bonus moves earn new chains',
    () {
      var s = move(
        roll(seed(red: [10, -1, -1, -1], yellow: [37, 43, -1, -1]), 1),
        0,
        0,
      );
      s = roll(roll(s, 6), 1);
      s = move(s, 1, 0);
      expect(s.earnedBonuses, 1);
      expect(s.phase, TurnPhase.movement);
      s = move(s, 2, 0);
      expect(s.phase, TurnPhase.bonuses);
      expect(s.rollsRemaining, 1);
      s = move(roll(s, 1), 3, 0);
      expect(s.players[0].progress[0], 19);
      expect(s.phase, TurnPhase.turnComplete);
      expect(s.events.where((e) => e.type == 'TOKEN_CAPTURED').length, 2);
      expect(
        s.events
            .where((e) => e.type == 'BONUS_BATCH_STARTED')
            .map((e) => e.detail),
        ['1', '1'],
      );
    },
  );
  test(
    'R-01 bonus cancellation preserves earlier capture, unlock and positions',
    () {
      var s = move(
        roll(seed(red: [10, -1, -1, -1], yellow: [37, -1, -1, -1]), 1),
        0,
        0,
      );
      for (final n in [6, 6, 6]) {
        s = roll(s, n);
      }
      expect(s.players[0].progress[0], 11);
      expect(s.players[1].progress[0], -1);
      expect(s.players[0].hasCaptured, isTrue);
      expect(s.phase, TurnPhase.turnComplete);
      expect(s.events.where((e) => e.type == 'BONUS_EARNED').length, 1);
    },
  );
  test('R-01 cancellation drops other unconsumed results and remaining entitlements', () {
    var s = seed().copyWith(phase: TurnPhase.bonuses, rollsRemaining: 2);
    for (final n in [2, 6, 6, 6]) {
      s = roll(s, n);
    }
    expect(s.pending, isEmpty);
    expect(s.rollsRemaining, 0);
    expect(s.phase, TurnPhase.turnComplete);
    expect(s.players[0].progress[0], 0);
  });
  test('OD-19 final rank never fabricates a kill/finish or playable terminal bonus', () {
    var s = move(roll(seed(red: [56, 56, 56, 55], redKill: true), 1), 0, 3);
    expect(s.phase, TurnPhase.finished);
    expect(s.ranks, [PlayerColor.red, PlayerColor.yellow]);
    expect(s.players[1].progress, [-1, -1, -1, -1]);
    expect(s.players[1].hasCaptured, isFalse);
    expect(s.earnedBonuses, 0);
    expect(s.message, contains('LOSER'));
    expect(() => roll(s, 6), violation('MATCH_FINISHED'));
    expect(
      () => LudoRules.ready(s, actor: s.active.color),
      violation('MATCH_FINISHED'),
    );
    s = LudoRules.start(startingSeat: 1);
    expect(s.ranks, isEmpty);
  });
  test('invalid actors, stale actions, dice and consumed results preserve original state', () {
    var s = seed();
    final original = jsonEncode(s.toJson());
    expect(
      () => LudoRules.roll(s, 1, actor: PlayerColor.yellow),
      violation('NOT_YOUR_TURN'),
    );
    expect(
      () => LudoRules.roll(s, 1, actor: PlayerColor.red, expectedVersion: 99),
      violation('STALE_VERSION'),
    );
    for (final invalid in [0, 7, -1]) {
      expect(() => roll(s, invalid), violation('INVALID_DIE'));
    }
    expect(jsonEncode(s.toJson()), original);
    s = roll(roll(s, 6), 1);
    final version = s.version;
    s = move(s, 0, 0);
    expect(s.version, version + 1);
    expect(() => move(s, 0, 0), violation('ILLEGAL_MOVE'));
    expect(() => move(s, 1, 4), violation('ILLEGAL_MOVE'));
  });
  test('same action fixture produces byte-equivalent state and ordered unique events', () {
    MatchState replay() {
      var s = LudoRules.start(startingSeat: 0);
      s = roll(roll(s, 6), 1);
      s = move(s, 0, 0);
      return move(s, 1, 0);
    }

    final a = replay(), b = replay();
    expect(jsonEncode(a.toJson()), jsonEncode(b.toJson()));
    expect(
      a.events.map((e) => e.sequence),
      List.generate(a.events.length, (i) => i),
    );
    expect(a.version, 4);
    expect(a.toJson()['ruleset'], MatchState.ruleset);
  });
  test('deterministic complete match from yards conserves every token and kill flag', () {
    final rng = Random(157);
    var s = LudoRules.start(startingSeat: 1);
    var actions = 0;
    while (s.phase != TurnPhase.finished && actions++ < 12000) {
      final old = s;
      if (s.phase == TurnPhase.turnComplete) {
        s = LudoRules.ready(s, actor: s.active.color);
      } else if (s.canRoll) {
        s = roll(s, rng.nextInt(6) + 1);
      } else {
        final options = <(int, int, int)>[];
        for (final r in s.pending) {
          for (final t in LudoRules.legalTokens(s, r.id)) {
            final dest = LudoRules.destination(s.active, t, r.value)!;
            var score = dest;
            if (dest == 56) score += 1000;
            if (dest <= 50 &&
                !BoardGeometry.safe.contains(
                  BoardGeometry.outerIndex(s.active.color, dest),
                )) {
              final enemy = s.players[1 - s.activeSeat];
              if (enemy.progress.any(
                (p) =>
                    p >= 0 &&
                    p <= 50 &&
                    BoardGeometry.outerIndex(enemy.color, p) ==
                        BoardGeometry.outerIndex(s.active.color, dest),
              )) {
                score += 2000;
              }
            }
            if (s.active.progress[t] == -1) score += 80;
            options.add((r.id, t, score));
          }
        }
        options.sort((a, b) => b.$3.compareTo(a.$3));
        s = move(s, options.first.$1, options.first.$2);
      }
      for (var p = 0; p < 2; p++) {
        expect(s.players[p].progress.length, 4);
        expect(s.players[p].progress.every((v) => v >= -1 && v <= 56), isTrue);
        if (old.players[p].hasCaptured) {
          expect(s.players[p].hasCaptured, isTrue);
        }
      }
    }
    expect(
      s.phase,
      TurnPhase.finished,
      reason: 'Fixed fixture must complete within budget, actions=$actions',
    );
    expect(
      s.players.firstWhere((p) => p.color == s.ranks.first).finishedCount,
      4,
    );
  });
}
