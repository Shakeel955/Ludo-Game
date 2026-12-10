import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/services/matchmaking_gateway.dart';

void main() {
  test('ALREADY_IN_ROOM tells the player to finish the other game', () {
    expect(matchmakingErrorMessage('ALREADY_IN_ROOM'), contains('another game'));
  });
  test('unknown codes fall back to the retry message', () {
    expect(matchmakingErrorMessage(null), contains('retry'));
    expect(matchmakingErrorMessage('WHATEVER'), contains('retry'));
  });
}
