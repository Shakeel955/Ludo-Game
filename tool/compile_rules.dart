import 'dart:convert';
import 'dart:js_interop';

import 'package:ludo_mobile/core/rules/board_geometry.dart';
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
            ),
        ],
      );
    } else {
      final state = MatchCodec.decode(
        jsonEncode({'schema': 1, 'state': input['state']}),
      );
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
