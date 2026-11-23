import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/match_codec.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/services/local_match_store.dart';

import 'offline_flow_test.dart' show tap, stateOf;

class MemoryBackend implements SnapshotBackend {
  final values = <String, String>{};
  @override
  Future<String?> read(String key) async => values[key];
  @override
  Future<void> write(String key, String value) async {
    values[key] = value;
  }

  @override
  Future<void> remove(String key) async {
    values.remove(key);
  }
}

MatchState rolling() =>
    LudoRules.roll(LudoRules.start(startingSeat: 0), 6, actor: PlayerColor.red);

void main() {
  test(
    'Rolling and pending-movement snapshots round-trip without rerolling',
    () {
      var s = rolling();
      expect(MatchCodec.decode(MatchCodec.encode(s)).toJson(), s.toJson());
      s = LudoRules.roll(s, 1, actor: s.active.color);
      s = LudoRules.move(s, actor: s.active.color, rollId: 0, token: 0);
      expect(MatchCodec.decode(MatchCodec.encode(s)).toJson(), s.toJson());
      expect(s.pending.single.value, 1);
    },
  );
  test(
    'Invalid schema/ruleset, tokens, ranks, rolls and phase are rejected',
    () {
      final source = MatchCodec.encode(rolling());
      for (final mutate in <void Function(Map<String, dynamic>)>[
        (j) => j['schema'] = 99,
        (j) => j['state']['ruleset'] = 'unknown',
        (j) => j['state']['players'][0]['progress'] = [56, -1, -1, -1],
        (j) => j['state']['pending'] = [
          {'id': 0, 'value': 9},
        ],
        (j) => j['state']['activeSeat'] = 9,
        (j) => j['state']['ranks'] = ['red'],
        (j) => j['state']['rollsRemaining'] = 0,
        (j) => j['state']['arrivals'] = {'R8': 1},
      ]) {
        final data = jsonDecode(source) as Map<String, dynamic>;
        mutate(data);
        expect(
          () => MatchCodec.decode(jsonEncode(data)),
          throwsFormatException,
        );
      }
    },
  );
  test(
    'Concurrent saves serialize; corrupt primary recovers last valid backup',
    () async {
      final memory = MemoryBackend(),
          store = LocalMatchStore(backend: MemoryBackend());
      final saved = LocalMatchStore(backend: memory);
      final first = rolling(),
          second = LudoRules.roll(rolling(), 1, actor: PlayerColor.red);
      await Future.wait([saved.save(first), saved.save(second)]);
      expect((await saved.load())!.toJson(), second.toJson());
      memory.values[LocalMatchStore.primary] = 'corrupt';
      final recovered = await saved.load();
      expect(recovered!.toJson(), first.toJson());
      expect(saved.recoveredBackup, isTrue);
      expect(
        MatchCodec.decode(memory.values[LocalMatchStore.primary]!).toJson(),
        first.toJson(),
      );
      expect(await store.load(), isNull);
    },
  );
  test(
    'Unsupported saves are not fabricated; explicit clear removes both copies',
    () async {
      final memory = MemoryBackend()..values[LocalMatchStore.primary] = 'bad';
      final store = LocalMatchStore(backend: memory);
      expect(await store.load(), isNull);
      expect(store.corrupt, isTrue);
      await store.save(rolling());
      await store.save(LudoRules.roll(rolling(), 1, actor: PlayerColor.red));
      await store.clear();
      expect(memory.values, isEmpty);
    },
  );
  testWidgets(
    'App restart resumes exact pending numbers and already completed movement',
    (tester) async {
      final memory = MemoryBackend(),
          store = LocalMatchStore(backend: MemoryBackend());
      final saved = LocalMatchStore(backend: memory);
      var s = LudoRules.roll(rolling(), 1, actor: PlayerColor.red);
      s = LudoRules.move(s, actor: PlayerColor.red, rollId: 0, token: 0);
      await saved.save(s);
      await tester.pumpWidget(
        MainApp(
          snapshotStore: saved,
          rollDice: () => throw StateError('Resume cannot reroll'),
        ),
      );
      await tester.pump();
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Resume Match'));
      expect(stateOf(tester).toJson(), s.toJson());
      // The resumed state has one pending number, already selected, so the
      // token itself is the only control needed.
      await tap(tester, find.byKey(const ValueKey('board-token-R1')));
      expect(stateOf(tester).players[0].progress.first, 1);
      await tester.pumpWidget(const SizedBox());
      await tester.pump();
      expect((await saved.load())!.players[0].progress.first, 1);
      expect(await store.load(), isNull);
    },
  );
}
