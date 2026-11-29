import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/game_feedback.dart';
import 'package:ludo_mobile/services/settings_store.dart';

import 'offline_flow_test.dart' show stateOf, tap;

/// Owner rule (2026-11-29, SRS GR-15/GR-20/GR-21 + §3.7/§4.10
/// G-PLACEMENT endgame): in a 2-player Individual match, when one
/// player takes all four gotis home while the opponent has killed
/// none (so the opponent can never enter Home — GR-19), the match
/// ends immediately and the finisher is the winner. In 3–4 player
/// matches the SRS placement race continues instead (AT-53/AT-54).
PlayerState seat(
  PlayerColor color,
  String name,
  List<int> progress, {
  bool kill = false,
  SeatType type = SeatType.human,
}) => PlayerState(
  color: color,
  name: name,
  progress: progress,
  hasCaptured: kill,
  seatType: type,
);

MatchState finishLastGoti(MatchState s, PlayerColor actor, int token) {
  final rolled = LudoRules.roll(s, 1, actor: actor);
  return LudoRules.move(
    rolled,
    actor: actor,
    rollId: rolled.pending.first.id,
    token: token,
  );
}

MatchState twoPlayerFinished({bool yellowKill = false}) => finishLastGoti(
  MatchState(
    players: [
      seat(PlayerColor.red, 'Red', [56, 56, 56, 55], kill: true),
      seat(PlayerColor.yellow, 'Yellow', [10, -1, -1, -1], kill: yellowKill),
    ],
  ),
  PlayerColor.red,
  3,
);

void main() {
  test(
    'Owner case: 2P all-home vs opponent with no kill ends match at once',
    () {
      final s = twoPlayerFinished();
      expect(s.phase, TurnPhase.finished);
      expect(s.ranks, [PlayerColor.red, PlayerColor.yellow]);
      expect(s.message, contains('Red wins'));
      // Opponent state is preserved honestly: no fabricated kill/finish.
      expect(s.players[1].progress, [10, -1, -1, -1]);
      expect(s.players[1].hasCaptured, isFalse);
      expect(s.events.any((e) => e.type == 'MATCH_FINISHED'), isTrue);
      expect(
        () => LudoRules.roll(s, 6, actor: PlayerColor.yellow),
        throwsA(
          isA<RuleViolation>().having((e) => e.code, 'code', 'MATCH_FINISHED'),
        ),
      );
    },
  );

  test('2P: AI-side finisher also ends the match immediately', () {
    final s = finishLastGoti(
      MatchState(
        players: [
          seat(PlayerColor.red, 'Red', [3, -1, -1, -1]),
          seat(
            PlayerColor.yellow,
            'Yellow',
            [56, 56, 56, 55],
            kill: true,
            type: SeatType.ai,
          ),
        ],
        activeSeat: 1,
      ),
      PlayerColor.yellow,
      3,
    );
    expect(s.phase, TurnPhase.finished);
    expect(s.ranks, [PlayerColor.yellow, PlayerColor.red]);
    expect(s.message, contains('Yellow wins'));
  });

  test('2P: opponent with a kill — first finisher still wins at once '
      '(existing G-PLACEMENT last-place finalization)', () {
    final s = twoPlayerFinished(yellowKill: true);
    expect(s.phase, TurnPhase.finished);
    expect(s.ranks.first, PlayerColor.red);
    expect(s.players[1].hasCaptured, isTrue);
  });

  test('3P: first finisher gets 1st, race continues, finished seat '
      'never rolls again (GR-20/AT-54)', () {
    var s = MatchState(
      players: [
        seat(PlayerColor.red, 'Red', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.green, 'Green', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.yellow, 'Yellow', [5, -1, -1, -1]),
      ],
    );
    s = finishLastGoti(s, PlayerColor.red, 3);
    expect(s.phase, isNot(TurnPhase.finished));
    expect(s.ranks, [PlayerColor.red]);
    // Handoff to the next unfinished seat; Red is skipped forever.
    s = LudoRules.ready(s, actor: s.active.color);
    expect(s.active.color, PlayerColor.green);
    expect(
      () => LudoRules.roll(s, 1, actor: PlayerColor.red),
      throwsA(
        isA<RuleViolation>().having((e) => e.code, 'code', 'NOT_YOUR_TURN'),
      ),
    );
    // Second finisher leaves one unfinished seat: match ends, last is LOSER.
    s = finishLastGoti(s, PlayerColor.green, 3);
    expect(s.phase, TurnPhase.finished);
    expect(s.ranks, [
      PlayerColor.red,
      PlayerColor.green,
      PlayerColor.yellow,
    ]);
    expect(s.message, contains('LOSER'));
  });

  test('4P: placements in finish order, fourth is LOSER (AT-53)', () {
    var s = MatchState(
      players: [
        seat(PlayerColor.red, 'Red', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.green, 'Green', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.yellow, 'Yellow', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.blue, 'Blue', [2, -1, -1, -1]),
      ],
    );
    s = finishLastGoti(s, PlayerColor.red, 3);
    expect(s.phase, isNot(TurnPhase.finished));
    s = LudoRules.ready(s, actor: s.active.color);
    s = finishLastGoti(s, PlayerColor.green, 3);
    expect(s.phase, isNot(TurnPhase.finished));
    expect(s.ranks, [PlayerColor.red, PlayerColor.green]);
    s = LudoRules.ready(s, actor: s.active.color);
    expect(s.active.color, PlayerColor.yellow);
    s = finishLastGoti(s, PlayerColor.yellow, 3);
    expect(s.phase, TurnPhase.finished);
    expect(s.ranks, [
      PlayerColor.red,
      PlayerColor.green,
      PlayerColor.yellow,
      PlayerColor.blue,
    ]);
    expect(s.message, contains('Blue is LOSER'));
  });

  testWidgets('2P results: winner celebrated, loser muted, real stats, '
      'confetti plays once', (tester) async {
    final finished = twoPlayerFinished().copyWith(
      events: [
        ...twoPlayerFinished().events,
        const RuleEvent(900, 'TOKEN_CAPTURED', PlayerColor.red, 'Y1'),
        const RuleEvent(901, 'TOKEN_CAPTURED', PlayerColor.red, 'Y2'),
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: finished,
          newMatch: () => LudoRules.start(startingSeat: 0),
          rollDice: () => 1,
        ),
      ),
    );
    await tester.pump();
    expect(find.text('RollDice'), findsOneWidget);
    expect(find.text('Match Results'), findsOneWidget);
    expect(find.byKey(const ValueKey('results-winner-banner')), findsOneWidget);
    expect(find.text('Red wins the match!'), findsOneWidget);
    expect(find.text('1. Red — WINNER'), findsOneWidget);
    expect(find.text('2. Yellow — LOSER'), findsOneWidget);
    expect(
      find.byKey(const ValueKey('result-card-red')),
      findsOneWidget,
    );
    expect(
      find.byKey(const ValueKey('result-card-yellow')),
      findsOneWidget,
    );
    expect(find.text('Gotis home 4/4 • Kills 2'), findsOneWidget);
    expect(find.text('Gotis home 0/4 • Kills 0'), findsOneWidget);
    expect(find.byKey(const ValueKey('results-confetti')), findsOneWidget);
    expect(find.byKey(const ValueKey('roll-die')), findsNothing);
    // Let the one-shot confetti finish, then Play Again starts a new match.
    await tester.pump(const Duration(seconds: 2));
    await tap(tester, find.text('Play Again'));
    expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
    expect(stateOf(tester).phase, isNot(TurnPhase.finished));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Reduced motion: results confetti is static, never animates', (
    tester,
  ) async {
    final feedback = GameFeedback(
      playSound: () {},
      vibrate: () {},
      vibrateHeavy: () {},
    )..updateSettings(const AppSettings(reducedMotion: true));
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: twoPlayerFinished(),
          newMatch: () => LudoRules.start(startingSeat: 0),
          rollDice: () => 1,
          feedback: feedback,
        ),
      ),
    );
    await tester.pump();
    expect(
      find.byKey(const ValueKey('results-confetti-static')),
      findsOneWidget,
    );
    expect(find.byKey(const ValueKey('results-confetti')), findsNothing);
    expect(find.text('1. Red — WINNER'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('4P results: placements ordered 1st-4th with LOSER last', (
    tester,
  ) async {
    var s = MatchState(
      players: [
        seat(PlayerColor.red, 'Red', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.green, 'Green', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.yellow, 'Yellow', [56, 56, 56, 55], kill: true),
        seat(PlayerColor.blue, 'Blue', [2, -1, -1, -1]),
      ],
    );
    s = finishLastGoti(s, PlayerColor.red, 3);
    s = LudoRules.ready(s, actor: s.active.color);
    s = finishLastGoti(s, PlayerColor.green, 3);
    s = LudoRules.ready(s, actor: s.active.color);
    s = finishLastGoti(s, PlayerColor.yellow, 3);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: s,
          newMatch: () => LudoRules.start(startingSeat: 0),
          rollDice: () => 1,
        ),
      ),
    );
    await tester.pump();
    expect(find.text('1. Red — WINNER'), findsOneWidget);
    expect(find.text('2. Green — 2nd PLACE'), findsOneWidget);
    expect(find.text('3. Yellow — 3rd PLACE'), findsOneWidget);
    expect(find.text('4. Blue — LOSER'), findsOneWidget);
    final redY = tester.getTopLeft(find.text('1. Red — WINNER')).dy;
    final blueY = tester.getTopLeft(find.text('4. Blue — LOSER')).dy;
    expect(redY, lessThan(blueY));
    await tester.pump(const Duration(seconds: 2));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Home button leaves results to the modes route', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        initialRoute: '/modes',
        routes: {
          '/modes': (context) => Scaffold(
            body: Center(
              child: TextButton(
                onPressed: () => Navigator.pushNamed(context, '/game'),
                child: const Text('Open Game'),
              ),
            ),
          ),
          '/game': (_) => GameScreen(
            initial: twoPlayerFinished(),
            newMatch: () => LudoRules.start(startingSeat: 0),
            rollDice: () => 1,
          ),
        },
      ),
    );
    await tester.pump();
    await tap(tester, find.text('Open Game'));
    await tester.pump(const Duration(seconds: 2));
    await tap(tester, find.text('Home'));
    await tester.pumpAndSettle();
    expect(find.text('Open Game'), findsOneWidget);
    expect(find.text('Match Results'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
