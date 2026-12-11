import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
// ignore: depend_on_referenced_packages
import 'package:shared_preferences_platform_interface/in_memory_shared_preferences_async.dart';
// ignore: depend_on_referenced_packages
import 'package:shared_preferences_platform_interface/shared_preferences_async_platform_interface.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/settings_store.dart';

import 'offline_flow_test.dart' show tap, stateOf;
import 'settings_test.dart' show MemorySettingsBackend;

/// Offline bug-fix coverage: Settings wiring (FR-043), Vs Computer
/// header, handoff privacy cue, selectable-order feedback, Sathi
/// result counts (FR-041), held-pass lifecycle handling, multi-victim
/// capture animation, finished-token drawing, avatar initials and the
/// FR-049 splash.
void main() {
  // ------------------------------------------------------------ B1
  testWidgets(
    'Production path: saved settings reach the game with no injection at all',
    (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(360, 800);
      addTearDown(tester.view.reset);
      // Only the platform storage is faked (as the OS would provide
      // it); GameScreen, GameFeedback and SettingsStore are all the
      // real production objects with nothing injected.
      SharedPreferencesAsyncPlatform.instance =
          InMemorySharedPreferencesAsync.withData({
        SettingsStore.reducedMotionKey: true,
        SettingsStore.vibrationKey: false,
      });
      addTearDown(() => SharedPreferencesAsyncPlatform.instance = null);
      final fixture = LudoRules.start(startingSeat: 0);
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: fixture,
            newMatch: () => fixture,
            rollDice: () => 1,
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 200));
      expect(
        tester.widget<BoardView>(find.byType(BoardView)).reducedMotion,
        isTrue,
        reason: 'Saved reduced-motion must reach the board in production.',
      );
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );

  testWidgets(
    'Saved settings reach the game without an injected GameFeedback',
    (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(360, 800);
      addTearDown(tester.view.reset);
      final backend = MemorySettingsBackend();
      final store = SettingsStore(backend: backend);
      await store.save(const AppSettings(reducedMotion: true));
      final fixture = LudoRules.start(startingSeat: 0);
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: fixture,
            newMatch: () => fixture,
            rollDice: () => 1,
            // No feedback injected: the screen must build its own from
            // the saved settings (production wiring).
            settingsStore: store,
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));
      expect(
        tester.widget<BoardView>(find.byType(BoardView)).reducedMotion,
        isTrue,
        reason: 'Saved reduced-motion must reach the board.',
      );
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );

  testWidgets('Settings changed while away are reloaded on resume',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final backend = MemorySettingsBackend();
    final store = SettingsStore(backend: backend);
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 1,
          settingsStore: store,
        ),
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    expect(
      tester.widget<BoardView>(find.byType(BoardView)).reducedMotion,
      isFalse,
    );
    // Player turns reduced motion on in Settings while the game is away.
    await store.save(const AppSettings(reducedMotion: true));
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    expect(
      tester.widget<BoardView>(find.byType(BoardView)).reducedMotion,
      isTrue,
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ------------------------------------------------------------ B3
  testWidgets('Vs Computer header; Same Phone header unchanged',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 1,
          computer: true,
        ),
      ),
    );
    await tester.pump();
    expect(find.text('VS COMPUTER  •  INDIVIDUAL'), findsOneWidget);
    expect(find.text('SAME PHONE  •  INDIVIDUAL'), findsNothing);
    await tester.pumpWidget(const SizedBox());

    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 1,
        ),
      ),
    );
    await tester.pump();
    expect(find.text('SAME PHONE  •  INDIVIDUAL'), findsOneWidget);
    expect(find.text('VS COMPUTER  •  INDIVIDUAL'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ------------------------------------------------------------ B4
  testWidgets('Privacy cue hidden when the next seat is AI', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final aiNext = MatchState(
      players: [
        PlayerState(color: PlayerColor.red, name: 'Human'),
        PlayerState(
          color: PlayerColor.yellow,
          name: 'Computer',
          seatType: SeatType.ai,
        ),
      ],
      activeSeat: 1,
      phase: TurnPhase.turnComplete,
      message: 'Turn complete.',
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: aiNext,
          newMatch: () => aiNext,
          rollDice: () => 1,
          aiThinkingDelay: const Duration(seconds: 10),
        ),
      ),
    );
    await tester.pump();
    expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
    expect(find.byKey(const ValueKey('handoff-privacy-cue')), findsNothing);
    expect(find.textContaining('Pass the phone'), findsNothing);
    await tester.pumpWidget(const SizedBox());

    final humanNext = MatchState(
      players: [
        PlayerState(color: PlayerColor.red, name: 'Red'),
        PlayerState(color: PlayerColor.yellow, name: 'Yellow'),
      ],
      activeSeat: 1,
      phase: TurnPhase.turnComplete,
      message: 'Turn complete.',
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: humanNext,
          newMatch: () => humanNext,
          rollDice: () => 1,
        ),
      ),
    );
    await tester.pump();
    expect(find.byKey(const ValueKey('handoff-privacy-cue')), findsNothing);
    expect(find.textContaining('Pass the phone'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ------------------------------------------------------------ B5
  testWidgets('Token legal for one pending number auto-selects and moves',
      (tester) async {
    final dice = [6, 3].iterator;
    final base = LudoRules.start(startingSeat: 0);
    final fixture = base.copyWith(
      players: [
        base.players[0].copyWith(progress: [0, -1, -1, -1]),
        base.players[1],
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () {
            dice.moveNext();
            return dice.current;
          },
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).pending.map((r) => r.value), [6, 3]);
    // R2 is in the yard: only the 6 can move it, so tapping it with no
    // number picked auto-selects the 6 and brings it out.
    await tap(tester, find.byKey(const ValueKey('board-token-R2')));
    expect(stateOf(tester).players[0].progress, [0, 0, -1, -1]);
    expect(stateOf(tester).pending.map((r) => r.value), [3]);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Token legal for several numbers shows the numbers on it',
      (tester) async {
    final dice = [6, 3].iterator;
    final base = LudoRules.start(startingSeat: 0);
    final fixture = base.copyWith(
      players: [
        base.players[0].copyWith(progress: [0, -1, -1, -1]),
        base.players[1],
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () {
            dice.moveNext();
            return dice.current;
          },
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).pending.map((r) => r.value), [6, 3]);
    // R1 can move with either number: nothing is auto-spent — the
    // numbers pop up ON the token and the player picks one.
    await tap(tester, find.byKey(const ValueKey('board-token-R1')));
    expect(stateOf(tester).players[0].progress, [0, -1, -1, -1]);
    expect(stateOf(tester).pending.map((r) => r.value), [6, 3]);
    final picker = find.byKey(const ValueKey('token-choice'));
    expect(picker, findsOneWidget);
    expect(
      find.descendant(of: picker, matching: find.text('6')),
      findsOneWidget,
    );
    final three = stateOf(tester).pending.firstWhere((r) => r.value == 3);
    await tap(tester, find.byKey(ValueKey('token-choice-${three.id}')));
    expect(stateOf(tester).players[0].progress, [3, -1, -1, -1]);
    expect(stateOf(tester).pending.map((r) => r.value), [6]);
    expect(picker, findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ---------------------------------------------------- Sathi counts
  testWidgets('Sathi result cards show each member finished count',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final base = LudoRules.start(
      startingSeat: 0,
      mode: MatchMode.sathi,
      players: [
        for (final c in PlayerColor.values)
          PlayerState(
            color: c,
            name: c.name,
            progress: c == PlayerColor.red
                ? [56, 56, 56, 56]
                : c == PlayerColor.yellow
                ? [56, 56, 56, 55]
                : [-1, -1, -1, -1],
            hasCaptured: c == PlayerColor.red || c == PlayerColor.yellow,
          ),
      ],
    );
    final dice = [6, 1].iterator;
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: base,
          newMatch: () => base,
          rollDice: () {
            expect(dice.moveNext(), isTrue);
            return dice.current;
          },
        ),
      ),
    );
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('board-token-Y4')));
    expect(find.text('red + yellow — WINNER'), findsOneWidget);
    expect(find.textContaining('red 4/4'), findsOneWidget);
    expect(find.textContaining('yellow 4/4'), findsOneWidget);
    expect(find.textContaining('green 0/4'), findsOneWidget);
    expect(find.textContaining('blue 0/4'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ------------------------------------------------------------ B8
  testWidgets('Held pass is applied on suspend; nothing fires while away',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          // A 3 with every token in the yard: held instant pass.
          rollDice: () => 3,
          tumbleDuration: const Duration(milliseconds: 300),
          passHoldDelay: const Duration(milliseconds: 300),
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tester.pump(const Duration(milliseconds: 100));
    // Still held on Red's die.
    expect(stateOf(tester).active.name, 'Red');
    expect(find.byKey(const ValueKey('held-pass-banner')), findsOneWidget);

    // App goes away mid-hold: the pass is applied (and saved) at once
    // instead of being lost with the in-memory hold.
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
    await tester.pump();
    expect(stateOf(tester).active.name, 'Yellow');
    expect(stateOf(tester).phase, TurnPhase.turnComplete);

    // Time passing while suspended changes nothing further.
    await tester.pump(const Duration(seconds: 3));
    expect(stateOf(tester).active.name, 'Yellow');
    expect(stateOf(tester).phase, TurnPhase.turnComplete);

    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump();
    expect(stateOf(tester).active.name, 'Yellow');
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // --------------------------------------------------------- B6 / B7
  test('describe collects every captured victim', () {
    MatchState state(List<int> red, List<int> yellow, int version) =>
        MatchState(
          players: [
            PlayerState(
              color: PlayerColor.red,
              name: 'Red',
              progress: red,
              hasCaptured: true,
            ),
            PlayerState(
              color: PlayerColor.yellow,
              name: 'Yellow',
              progress: yellow,
            ),
          ],
          version: version,
        );
    // Red steps 5 -> 6 onto outer square 6, where two Yellow tokens sit
    // (progress 32: (26 + 32) % 52 == 6). Both are captured (OD-13).
    final before = state([5, -1, -1, -1], [32, 32, -1, -1], 7);
    final after = state([6, -1, -1, -1], [-1, -1, -1, -1], 8);
    final anim = TokenMoveAnimation.describe(before: before, after: after);
    expect(anim, isNotNull);
    expect(anim!.capturedVictims, hasLength(2));
    expect(
      anim.capturedVictims.map((v) => v.token).toSet(),
      {0, 1},
    );
    expect(anim.captured, isNotNull);
    expect(anim.captured!.color, PlayerColor.yellow);
  });

  test('Finished tokens are placed small in their centre triangle', () {
    final state = MatchState(
      players: [
        PlayerState(
          color: PlayerColor.red,
          name: 'Red',
          progress: const [56, 56, 10, -1],
          hasCaptured: true,
        ),
        PlayerState(color: PlayerColor.yellow, name: 'Yellow'),
      ],
    );
    const size = Size(300, 300);
    final u = size.shortestSide / 15;
    final placements = BoardArtPainter.tokenPlacements(state, const {}, size);
    final r1 = placements.firstWhere((p) => p.id == 'R1');
    final r2 = placements.firstWhere((p) => p.id == 'R2');
    // Red triangle centroid is (6.5, 7.5) board units; finished tokens
    // stack around it at the small finished radius.
    expect(r1.center.dx, closeTo(6.32 * u, .01));
    expect(r1.center.dy, closeTo(7.32 * u, .01));
    expect(r2.center.dx, closeTo(6.68 * u, .01));
    expect(r1.radius, closeTo(u * .20, .01));
    expect(r1.legal, isFalse);
    expect(r1.cell, isNull);
  });

  test('Pair shield scales down on crowded cells, never omitted', () {
    expect(BoardArtPainter.shieldScale(2), 1);
    expect(BoardArtPainter.shieldScale(4), 1);
    expect(BoardArtPainter.shieldScale(6), lessThan(1));
    expect(
      BoardArtPainter.shieldScale(12),
      lessThan(BoardArtPainter.shieldScale(6)),
    );
    expect(BoardArtPainter.shieldScale(16), greaterThan(0));
  });

  // ------------------------------------------------------------ B9
  test('Avatar initials use up to two words, like the profile screen', () {
    expect(avatarInitials('Muhammad Shakeel'), 'MS');
    expect(avatarInitials('Abdul Rehman'), 'AR');
    expect(avatarInitials('Red'), 'R');
    expect(avatarInitials('  Abdul   Rehman  '), 'AR');
    expect(avatarInitials(''), 'P');
    expect(avatarInitials('one two three'), 'OT');
  });

  testWidgets('Game avatars show two initials', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final fixture = MatchState(
      players: [
        PlayerState(color: PlayerColor.red, name: 'Muhammad Shakeel'),
        PlayerState(color: PlayerColor.yellow, name: 'Abdul Rehman'),
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 1,
        ),
      ),
    );
    await tester.pump();
    expect(find.text('MS'), findsOneWidget);
    expect(find.text('AR'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ----------------------------------------------------------- Splash
  testWidgets('Splash covers Welcome briefly, then fades away',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MainApp(nextInt: (_) => 0));
    await tester.pump();
    expect(find.byKey(const ValueKey('splash-screen')), findsOneWidget);
    // Welcome is built underneath, ready as soon as the splash fades.
    expect(find.text('Play as Guest'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 1100));
    await tester.pump();
    expect(find.byKey(const ValueKey('splash-screen')), findsNothing);
    expect(find.text('Play as Guest'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
