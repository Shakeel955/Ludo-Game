import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_codec.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

/// AT-39 (local half, complementing ruleset_freeze_test.dart): every
/// snapshot explicitly carries its schema, ruleset and version; the
/// ruleset is a compile-time constant of the build, so a "ruleset
/// change" (an app update that bumps the constant) can never silently
/// re-rule an in-flight match — the old snapshot is rejected outright,
/// even if it claims a higher version. A decoded match continued across
/// several turns keeps the identical ruleset string and a version that
/// advances by exactly one per transition. (A live server-side
/// migration run while a match is active stays MANUAL.)
void main() {
  test('encoded snapshot explicitly carries schema, ruleset and version', () {
    var s = LudoRules.start(startingSeat: 0);
    s = LudoRules.roll(s, 6, actor: PlayerColor.red);
    final envelope =
        jsonDecode(MatchCodec.encode(s)) as Map<String, dynamic>;
    expect(envelope['schema'], 1);
    final state = envelope['state'] as Map<String, dynamic>;
    expect(state['ruleset'], MatchState.ruleset);
    expect(state['version'], s.version);
    expect(s.version, 1);
    // The ruleset is not per-match data: every state serialises the
    // same constant, whatever its contents.
    final fresh = LudoRules.start(startingSeat: 1);
    expect(fresh.toJson()['ruleset'], MatchState.ruleset);
  });

  test(
    'simulated ruleset change: a snapshot from another ruleset is '
    'rejected even with a higher version — never silently re-ruled',
    () {
      var s = LudoRules.start(startingSeat: 0);
      s = LudoRules.roll(s, 6, actor: PlayerColor.red);
      final source = MatchCodec.encode(s);
      for (final foreign in [
        'owner-2026-11-21-offline-v3', // older build's ruleset
        'owner-2026-11-21-offline-v5', // hypothetical future build
      ]) {
        final data = jsonDecode(source) as Map<String, dynamic>;
        final state = data['state'] as Map<String, dynamic>;
        state['ruleset'] = foreign;
        // Even inflating the version does not open a migration path.
        state['version'] = (state['version'] as int) + 100;
        expect(
          () => MatchCodec.decode(jsonEncode(data)),
          throwsFormatException,
          reason: 'ruleset "$foreign" must be rejected, not migrated',
        );
      }
      // The genuine snapshot is untouched by the attempts.
      expect(MatchCodec.decode(source).toJson(), s.toJson());
    },
  );

  test(
    'a thawed match continued across turns keeps one ruleset and '
    'advances version by exactly one per transition',
    () {
      // Mid-match: Red rolled [6, 1], moved with the 6, the 1 is pending.
      var s = LudoRules.start(startingSeat: 0);
      s = LudoRules.roll(s, 6, actor: PlayerColor.red);
      s = LudoRules.roll(s, 1, actor: PlayerColor.red);
      s = LudoRules.move(s, actor: PlayerColor.red, rollId: 0, token: 0);
      var current = MatchCodec.decode(MatchCodec.encode(s));
      expect(current.toJson(), s.toJson());

      void step(MatchState next) {
        expect(next.version, current.version + 1);
        expect(next.toJson()['ruleset'], MatchState.ruleset);
        current = next;
      }

      // Finish Red's turn with the pending 1.
      step(
        LudoRules.move(
          current,
          actor: current.active.color,
          rollId: current.pending.single.id,
          token: 0,
        ),
      );
      expect(current.phase, TurnPhase.turnComplete);
      expect(current.active.color, PlayerColor.yellow);

      // Yellow: ready, roll a 6 (extra roll), roll a 2, move twice.
      step(LudoRules.ready(current, actor: PlayerColor.yellow));
      step(LudoRules.roll(current, 6, actor: PlayerColor.yellow));
      step(LudoRules.roll(current, 2, actor: PlayerColor.yellow));
      step(
        LudoRules.move(
          current,
          actor: PlayerColor.yellow,
          rollId: current.pending.first.id,
          token: 0,
        ),
      );
      step(
        LudoRules.move(
          current,
          actor: PlayerColor.yellow,
          rollId: current.pending.single.id,
          token: 0,
        ),
      );
      expect(current.active.color, PlayerColor.red);

      // Red again: ready and roll — the ruleset still has not drifted,
      // event sequences stay contiguous, and the whole continued match
      // still round-trips byte-for-byte through the codec.
      step(LudoRules.ready(current, actor: PlayerColor.red));
      step(LudoRules.roll(current, 3, actor: PlayerColor.red));
      expect(
        current.events.map((e) => e.sequence),
        List.generate(current.events.length, (i) => i),
      );
      expect(
        MatchCodec.decode(MatchCodec.encode(current)).toJson(),
        current.toJson(),
      );
    },
  );
}
