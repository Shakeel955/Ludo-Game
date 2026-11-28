import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_codec.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

/// AT-39 (local half): a mid-match snapshot round-trips through the codec
/// and the match continues under exactly the same ruleset — versions keep
/// incrementing by one per transition, the ruleset string never drifts,
/// and a snapshot claiming a foreign ruleset is rejected outright instead
/// of being migrated silently. (A live server-side migration run stays
/// MANUAL; this covers the local freeze/continue behaviour.)
void main() {
  test('mid-match serialize/decode continues with no rule drift', () {
    // Build a genuinely mid-match state: Red rolled [6, 1] and moved once.
    var s = LudoRules.start(startingSeat: 0);
    s = LudoRules.roll(s, 6, actor: PlayerColor.red);
    s = LudoRules.roll(s, 1, actor: PlayerColor.red);
    s = LudoRules.move(s, actor: PlayerColor.red, rollId: 0, token: 0);
    expect(s.version, 3);
    expect(s.pending.single.value, 1);

    // Freeze and thaw: the decoded state is byte-equivalent.
    final decoded = MatchCodec.decode(MatchCodec.encode(s));
    expect(decoded.toJson(), s.toJson());
    expect(decoded.toJson()['ruleset'], MatchState.ruleset);

    // Continue from the thawed state: the remaining pending 1 moves the
    // same token, the turn passes, and the next player readies and rolls.
    var continued = LudoRules.move(
      decoded,
      actor: decoded.active.color,
      rollId: decoded.pending.single.id,
      token: 0,
    );
    expect(continued.version, decoded.version + 1);
    expect(continued.players[0].progress[0], 1);
    expect(continued.phase, TurnPhase.turnComplete);
    expect(continued.active.color, PlayerColor.yellow);

    continued = LudoRules.ready(continued, actor: PlayerColor.yellow);
    expect(continued.version, decoded.version + 2);
    continued = LudoRules.roll(continued, 6, actor: PlayerColor.yellow);
    expect(continued.version, decoded.version + 3);
    expect(continued.pending.single.value, 6);

    // No rule drift: same ruleset, contiguous event sequences, and the
    // continued state still round-trips through the codec.
    expect(continued.toJson()['ruleset'], MatchState.ruleset);
    expect(
      continued.events.map((e) => e.sequence),
      List.generate(continued.events.length, (i) => i),
    );
    expect(MatchCodec.decode(MatchCodec.encode(continued)).toJson(),
        continued.toJson());
  });

  test('foreign ruleset snapshots are rejected, never silently migrated', () {
    final s = LudoRules.roll(
      LudoRules.start(startingSeat: 0),
      6,
      actor: PlayerColor.red,
    );
    final source = MatchCodec.encode(s);
    for (final foreign in [
      'owner-2026-11-21-offline-v3',
      'owner-2026-11-21-offline-v5',
      'some-other-ruleset',
      '',
    ]) {
      final data = jsonDecode(source) as Map<String, dynamic>;
      (data['state'] as Map<String, dynamic>)['ruleset'] = foreign;
      expect(
        () => MatchCodec.decode(jsonEncode(data)),
        throwsFormatException,
        reason: 'ruleset "$foreign" must be rejected',
      );
    }
    // The untouched snapshot still decodes under the current ruleset.
    expect(MatchCodec.decode(source).toJson(), s.toJson());
  });

  test('a thawed match still enforces turn and version checks', () {
    var s = LudoRules.start(startingSeat: 0);
    s = LudoRules.roll(s, 6, actor: PlayerColor.red);
    final decoded = MatchCodec.decode(MatchCodec.encode(s));
    // Out-of-turn and stale-version actions on the thawed state fail the
    // same way as on a never-serialized state.
    expect(
      () => LudoRules.roll(decoded, 1, actor: PlayerColor.yellow),
      throwsA(
        isA<RuleViolation>().having((e) => e.code, 'code', 'NOT_YOUR_TURN'),
      ),
    );
    expect(
      () => LudoRules.roll(
        decoded,
        1,
        actor: PlayerColor.red,
        expectedVersion: decoded.version + 9,
      ),
      throwsA(
        isA<RuleViolation>().having((e) => e.code, 'code', 'STALE_VERSION'),
      ),
    );
    expect(decoded.version, s.version);
  });
}
