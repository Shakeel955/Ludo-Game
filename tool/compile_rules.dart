import 'dart:convert';
import 'dart:js_interop';

import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/ludo_ai.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/match_codec.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';

@JS('globalThis.ludoCommand')
external set command(JSFunction function);

/// The same Dart authority runs offline and, compiled to JS, in the Edge worker.
String transition(String encoded) {
  try {
    final input = jsonDecode(encoded) as Map<String, dynamic>;
    final action = input['action'] as String;
    MatchState result;
    if (action == 'start') {
      result = LudoRules.start(
        startingSeat: input['starter'] as int,
        requiresHandoff: false,
        mode: MatchMode.values.byName(input['mode'] as String),
        players: [
          for (final p in input['players'] as List)
            PlayerState(
              color: PlayerColor.values.byName(p['color'] as String),
              name: p['name'] as String,
              // Matchmaking seats may be server bots (AI). Private rooms
              // never send these fields and stay all-human, as before.
              seatType: p['seatType'] == null
                  ? SeatType.human
                  : SeatType.values.byName(p['seatType'] as String),
              difficulty: p['difficulty'] == null
                  ? AiDifficulty.easy
                  : AiDifficulty.values.byName(p['difficulty'] as String),
            ),
        ],
      );
    } else {
      final state = MatchCodec.decode(
        jsonEncode({'schema': 1, 'state': input['state']}),
      );
      if (action == 'ai') {
        // Server-bot move choice: the same LudoAi tiers as on-device.
        // The caller supplies one random draw for the easy tier; the
        // choice itself is computed here, never in JS. Returns
        // {ok:true, move:{rollId,token}|null} — null when the bot has
        // no legal move (the engine settles that case itself).
        final draw = input['draw'] as int? ?? 0;
        final move = LudoAi.choose(
          state,
          AiDifficulty.values.byName(
            input['difficulty'] as String? ?? 'easy',
          ),
          nextInt: (bound) => draw % bound,
        );
        return jsonEncode({
          'ok': true,
          'move': move == null
              ? null
              : {'rollId': move.rollId, 'token': move.token},
        });
      }
      final expected = input['expectedVersion'] as int;
      final actor = PlayerColor.values.byName(input['actor'] as String);
      result = switch (action) {
        'roll' => LudoRules.roll(
          state,
          input['value'] as int,
          actor: actor,
          expectedVersion: expected,
        ),
        'move' => LudoRules.move(
          state,
          actor: actor,
          rollId: input['rollId'] as int,
          token: input['token'] as int,
          expectedVersion: expected,
        ),
        'timeout' => LudoRules.timeout(state, expectedVersion: expected),
        'forfeit' => LudoRules.forfeit(state, actor, expectedVersion: expected),
        _ => throw const RuleViolation('INVALID_ACTION'),
      };
    }
    return jsonEncode({'ok': true, 'state': result.toJson()});
  } on RuleViolation catch (error) {
    return jsonEncode({'ok': false, 'code': error.code});
  } catch (_) {
    return jsonEncode({'ok': false, 'code': 'INVALID_STATE'});
  }
}

void main() {
  command = ((JSString input) => transition(input.toDart).toJS).toJS;
}
