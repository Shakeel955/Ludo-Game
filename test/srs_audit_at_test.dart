import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/app/ludo_app.dart' show LudogameCard;
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/features/game_board/match_chat_sheet.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/services/match_communication.dart';
import 'package:ludo_mobile/services/room_gateway.dart';
import 'package:ludo_mobile/services/social_session.dart';
import 'package:ludo_mobile/services/voice_transport.dart';

import 'offline_flow_test.dart' show boardToken, openGame, stateOf, tap;
import 'room_flow_test.dart' show RoomFixture;

/// SRS audit 2026-11-27 (Master SRS v1.6, AT-01..70). Buildable items
/// only — no live keys, no paid service, no owner-gated decision.
///
/// Genuinely closed here (PASS): AT-48, AT-51, AT-61, AT-67, AT-68.
/// Partial evidence only (stay PARTIAL in the record): AT-35 semantics
/// labels (a screen-reader run is still MANUAL, and board tokens are not
/// individually labelled nodes yet), AT-49 mic badge/trio placement (live
/// two-device sync is MANUAL), AT-63 chat sheet open/close (the SRS asks
/// for a right-side drawer; the build uses a modal bottom sheet, and live
/// messages need the backend), AT-69 crowded-cell footprint (the shield
/// graphic itself is painter-only and stays a visual MANUAL check).

Matcher _violation(String code) =>
    throwsA(isA<RuleViolation>().having((e) => e.code, 'code', code));

MatchState _seed({
  List<int> red = const [-1, -1, -1, -1],
  List<int> yellow = const [-1, -1, -1, -1],
  int active = 0,
}) => MatchState(
  players: [
    PlayerState(color: PlayerColor.red, name: 'Red', progress: red),
    PlayerState(color: PlayerColor.yellow, name: 'Yellow', progress: yellow),
  ],
  activeSeat: active,
);

MatchState _roll(MatchState s, int value) =>
    LudoRules.roll(s, value, actor: s.active.color);

class _AuditTransport implements VoiceTransport {
  bool connected = false;
  @override
  Future<void> connect(VoiceGrant grant) async => connected = true;
  @override
  Future<void> microphone(bool enabled) async {}
  @override
  Future<void> speaker(bool enabled) async {}
  @override
  Future<void> mute(Set<String> ids) async {}
  @override
  Future<void> close() async => connected = false;
}

class _AuditCommunication implements MatchCommunication {
  @override
  Future<List<ChatMessage>> chat() async => const [];
  @override
  Future<void> send(String text, String actionId) async {}
  @override
  Future<void> report(
    String messageId,
    String category,
    String actionId,
  ) async {}
  @override
  Future<void> block(String userId) async {}
  @override
  Future<VoiceGrant> voice() async =>
      const VoiceGrant('wss://fixture', 'token', {});
  @override
  Future<void> micStatus(bool enabled) async {}
  @override
  Future<void> leaveVoice() async {}
  @override
  Future<Set<String>> mutedIds() async => const {};
  @override
  Stream<void> watchBlocks() => const Stream.empty();
}

Future<void> _pumpOnlineBoard(WidgetTester tester, {String user = 'red-user'}) async {
  final rooms = RoomFixture(userId: user);
  final session = RoomSession(rooms, rooms.snapshot());
  final social = SocialSession(
    _AuditCommunication(),
    transport: _AuditTransport(),
  );
  await tester.pumpWidget(
    MaterialApp(
      home: GameScreen(
        initial: rooms.current,
        newMatch: () => throw StateError('No local rematch'),
        rollDice: () => throw StateError('Client dice forbidden'),
        online: session,
        social: social,
      ),
    ),
  );
  await tester.pump(const Duration(milliseconds: 400));
}

void main() {
  // ---------------------------------------------------------------- AT-67
  test('AT-67 unit: die 5, three yard pieces — only the track token is legal',
      () {
    var s = _seed(red: [10, -1, -1, -1]);
    s = _roll(s, 5);
    expect(s.phase, TurnPhase.movement);
    expect(s.pending.single.value, 5);
    final rollId = s.pending.single.id;
    // Exactly one legal token: the one already on the track (index 0).
    expect(LudoRules.legalTokens(s, rollId), [0]);
    final red = s.players[0];
    expect(LudoRules.destination(red, 0, 5), 15);
    for (var yard = 1; yard < 4; yard++) {
      expect(
        LudoRules.destination(red, yard, 5),
        isNull,
        reason: 'yard token $yard must not be movable with a 5',
      );
      expect(
        () => LudoRules.move(
          s,
          actor: PlayerColor.red,
          rollId: rollId,
          token: yard,
        ),
        _violation('ILLEGAL_MOVE'),
      );
    }
    // The opponent has no legal tokens on Red's turn at all.
    expect(
      () => LudoRules.move(
        s,
        actor: PlayerColor.yellow,
        rollId: rollId,
        token: 0,
      ),
      _violation('NOT_YOUR_TURN'),
    );
    // Every legal token id belongs to the movement owner.
    for (final t in LudoRules.legalTokens(s, rollId)) {
      expect(s.movementOwner.tokenId(t), startsWith('R'));
    }
  });

  // ---------------------------------------------------------------- AT-68
  test('AT-68 unit: die 6 frees yard tokens; die 2 does not; opponents never',
      () {
    // All four in the yard: the 6 (first pending) frees every yard token,
    // the 2 (second pending) frees none of them.
    var s = _seed();
    s = _roll(_roll(s, 6), 2);
    expect(s.phase, TurnPhase.movement);
    expect(s.pending.map((r) => r.value), [6, 2]);
    final sixId = s.pending[0].id;
    final twoId = s.pending[1].id;
    expect(LudoRules.legalTokens(s, sixId), [0, 1, 2, 3]);
    expect(LudoRules.legalTokens(s, twoId), isEmpty);
    // Spend the 6 on token 3: it enters at progress 0, and only it can
    // use the remaining 2.
    s = LudoRules.move(
      s,
      actor: PlayerColor.red,
      rollId: sixId,
      token: 2,
    );
    expect(s.players[0].progress, [-1, -1, 0, -1]);
    expect(LudoRules.legalTokens(s, twoId), [2]);

    // Mixed board: one track token + three yard tokens. The 6 frees all
    // four (track token may move 6, yard tokens may enter); the 2 frees
    // only the track token.
    var mixed = _seed(red: [10, -1, -1, -1]);
    mixed = _roll(_roll(mixed, 6), 2);
    expect(LudoRules.legalTokens(mixed, mixed.pending[0].id), [0, 1, 2, 3]);
    expect(LudoRules.legalTokens(mixed, mixed.pending[1].id), [0]);

    // Yellow's yard tokens would be enterable on Yellow's own 6, but on
    // Red's turn Yellow cannot move anything.
    expect(
      () => LudoRules.move(
        mixed,
        actor: PlayerColor.yellow,
        rollId: mixed.pending[0].id,
        token: 0,
      ),
      _violation('NOT_YOUR_TURN'),
    );
  });

  // ---------------------------------------------------------------- AT-69
  test('AT-69 unit (partial): crowded pair cell keeps tokens in one cell',
      () {
    // Red + Yellow (Team A pair) and Blue (enemy) share outer square 5.
    const target = 5;
    int progressFor(PlayerColor color) =>
        (target - BoardGeometry.starts[color]! + 52) % 52;
    final state = MatchState(
      mode: MatchMode.sathi,
      players: [
        PlayerState(
          color: PlayerColor.red,
          name: 'Red',
          progress: [progressFor(PlayerColor.red), -1, -1, -1],
        ),
        PlayerState(color: PlayerColor.green, name: 'Green'),
        PlayerState(
          color: PlayerColor.yellow,
          name: 'Yellow',
          progress: [progressFor(PlayerColor.yellow), -1, -1, -1],
        ),
        PlayerState(
          color: PlayerColor.blue,
          name: 'Blue',
          progress: [progressFor(PlayerColor.blue), -1, -1, -1],
        ),
      ],
    );
    const size = Size(300, 300);
    final u = size.shortestSide / 15;
    final cell = BoardGeometry.outer[target];
    final placements = BoardArtPainter.tokenPlacements(state, const {}, size)
        .where((p) => p.cell == cell)
        .toList();
    // All three tokens are placed, with distinct identities.
    expect(placements.map((p) => p.id).toSet(), {'R1', 'Y1', 'B1'});
    for (final p in placements) {
      // Every center stays inside the single cell footprint...
      expect(p.center.dx, inInclusiveRange(cell.col * u, (cell.col + 1) * u));
      expect(p.center.dy, inInclusiveRange(cell.row * u, (cell.row + 1) * u));
      // ...and each token shrinks below the single-token radius so the
      // group fits the cell (columns = 2 for three tokens). Single-token
      // radius is .44u since owner 2026-11-29 (gotis nearly fill cell).
      expect(p.radius, lessThan(u * .44));
      expect(p.radius, closeTo(u * .44 / 2, .001));
    }
  });

  // ---------------------------------------------------------------- AT-67
  testWidgets('AT-67 widget: die 5 glows only the track token, hitboxes fixed',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final fixture = _seed(red: [10, -1, -1, -1]);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 5,
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).phase, TurnPhase.movement);
    expect(stateOf(tester).pending.single.value, 5);

    // Only R1 (on the track) glows; the three yard tokens do not.
    expect(find.byKey(const ValueKey('legal-ring-R1')), findsOneWidget);
    for (final id in ['R2', 'R3', 'R4', 'Y1', 'Y2', 'Y3', 'Y4']) {
      expect(
        find.byKey(ValueKey('legal-ring-$id')),
        findsNothing,
        reason: '$id must not glow on a 5',
      );
    }
    // Only R1 is tappable.
    expect(boardToken(tester, 'R1').onTap, isNotNull);
    for (final id in ['R2', 'R3', 'R4', 'Y1']) {
      expect(boardToken(tester, id).onTap, isNull, reason: '$id inert');
    }
    // FR-070: legality grows the drawn token, never its hitbox — the
    // legal and illegal tap targets are the same size.
    final legalHit = tester.getSize(find.byKey(const ValueKey('board-token-R1')));
    final yardHit = tester.getSize(find.byKey(const ValueKey('board-token-R2')));
    expect(legalHit.width, yardHit.width);
    expect(legalHit.height, yardHit.height);
    // The drawn legal token is ~18% larger than a yard token.
    final boardSize = tester.getSize(find.byType(BoardView));
    final placements = BoardArtPainter.tokenPlacements(
      stateOf(tester),
      {0},
      boardSize,
    );
    final r1 = placements.firstWhere((p) => p.id == 'R1');
    final r2 = placements.firstWhere((p) => p.id == 'R2');
    expect(r1.radius / r2.radius, closeTo(BoardArtPainter.legalScale, .01));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ---------------------------------------------------------------- AT-68
  testWidgets('AT-68 widget: the 6 highlights yard tokens, the 2 does not',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final dice = [6, 2].iterator;
    final fixture = _seed(red: [10, -1, -1, -1]);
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
    expect(stateOf(tester).pending.map((r) => r.value), [6, 2]);

    // With 6 and 2 waiting, every Red token glows (the 6 can bring the
    // yard tokens out); no opponent token ever glows.
    for (final id in ['R1', 'R2', 'R3', 'R4']) {
      expect(find.byKey(ValueKey('legal-ring-$id')), findsOneWidget);
      expect(boardToken(tester, id).onTap, isNotNull);
    }
    for (final id in ['Y1', 'Y2', 'Y3', 'Y4']) {
      expect(find.byKey(ValueKey('legal-ring-$id')), findsNothing);
      expect(boardToken(tester, id).onTap, isNull);
    }
    // A yard goti can only use the 6: one tap brings it out.
    await tap(tester, find.byKey(const ValueKey('board-token-R2')));
    expect(stateOf(tester).players[0].progress, [10, 0, -1, -1]);
    expect(stateOf(tester).pending.map((r) => r.value), [2]);
    // Only the 2 is left: the yard-entry highlight is gone.
    for (final id in ['R3', 'R4']) {
      expect(find.byKey(ValueKey('legal-ring-$id')), findsNothing);
      expect(boardToken(tester, id).onTap, isNull);
    }
    // And the 2 really moves the track token by two.
    await tap(tester, find.byKey(const ValueKey('board-token-R1')));
    expect(stateOf(tester).players[0].progress, [12, 0, -1, -1]);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ---------------------------------------------------------------- AT-48
  testWidgets(
      'AT-48 widget: Human to AI to Human, one die beside each active player',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    final fixture = LudoRules.start(
      startingSeat: 0,
      players: [
        PlayerState(
          color: PlayerColor.red,
          name: 'Ali',
          progress: const [0, -1, -1, -1],
        ),
        PlayerState(
          color: PlayerColor.green,
          name: 'Bot',
          seatType: SeatType.ai,
          progress: const [0, -1, -1, -1],
        ),
        PlayerState(
          color: PlayerColor.yellow,
          name: 'Coco',
          progress: const [0, -1, -1, -1],
        ),
      ],
    );
    final dice = [1, 2, 3].iterator;
    var rolls = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          aiDelay: const Duration(milliseconds: 1),
          aiThinkingDelay: const Duration(milliseconds: 200),
          aiReadDelay: const Duration(milliseconds: 100),
          aiNoMoveDelay: const Duration(milliseconds: 500),
          tumbleDuration: const Duration(milliseconds: 300),
          aiNextInt: (_) => 0,
          rollDice: () {
            rolls++;
            dice.moveNext();
            return dice.current;
          },
        ),
      ),
    );
    await tester.pump();
    final dieFinder = find.byKey(const ValueKey('roll-die'));
    FilledButton dieButton() => tester.widget<FilledButton>(dieFinder);
    Rect boardRect() => tester.getRect(find.byType(BoardView));

    // --- Human (Ali, Red) to roll: one die, tappable, beside Red's Home
    // (above the board, left half).
    expect(stateOf(tester).active.name, 'Ali');
    expect(dieFinder, findsOneWidget);
    expect(dieButton().onPressed, isNotNull);
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      'Tap to roll',
    );
    final redDie = tester.getCenter(dieFinder);
    expect(redDie.dy, lessThan(boardRect().top));
    expect(redDie.dx, lessThan(boardRect().center.dx));

    // Ali rolls 1 and moves his track token; the turn passes to the AI.
    await tap(tester, dieFinder);
    expect(stateOf(tester).phase, TurnPhase.movement);
    await tap(tester, find.byKey(const ValueKey('board-token-R1')));
    expect(stateOf(tester).players[0].progress[0], 1);
    expect(stateOf(tester).active.name, 'Bot');
    expect(stateOf(tester).phase, TurnPhase.turnComplete);

    // --- AI (Bot, Green): the die sits beside Green's Home (above the
    // board, right half) and cannot be tapped by a human.
    expect(dieFinder, findsOneWidget);
    expect(dieButton().onPressed, isNull);
    final greenDie = tester.getCenter(dieFinder);
    expect(greenDie.dy, lessThan(boardRect().top));
    expect(greenDie.dx, greaterThan(boardRect().center.dx));
    expect(greenDie, isNot(redDie));
    expect(rolls, 1);

    // The AI thinks, rolls 2, moves its only legal token, and hands over.
    for (var i = 0; i < 60; i++) {
      await tester.pump(const Duration(milliseconds: 100));
      final s = stateOf(tester);
      if (s.active.name == 'Coco' && s.phase == TurnPhase.turnComplete) break;
    }
    expect(stateOf(tester).active.name, 'Coco');
    expect(stateOf(tester).players[1].progress[0], 2);
    expect(rolls, 2);

    // --- Human (Coco, Yellow) again: the same single die is now beside
    // Yellow's Home (below the board) and tappable again.
    expect(dieFinder, findsOneWidget);
    expect(dieButton().onPressed, isNotNull);
    final yellowDie = tester.getCenter(dieFinder);
    expect(yellowDie.dy, greaterThan(boardRect().bottom));
    expect(yellowDie, isNot(redDie));
    expect(yellowDie, isNot(greenDie));

    await tap(tester, dieFinder);
    expect(rolls, 3);
    expect(stateOf(tester).active.name, 'Coco');
    expect(stateOf(tester).phase, TurnPhase.movement);
    expect(stateOf(tester).pending.single.value, 3);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ---------------------------------------------------------------- AT-51
  testWidgets('AT-51 widget: offline board shows no mic/chat/speaker controls',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);

    void expectNoSocialControls() {
      for (final tooltip in [
        'Open Match Chat',
        'Close Match Chat',
        'Mic Off',
        'Mic On',
        'Speaker Off',
        'Speaker On',
      ]) {
        expect(find.byTooltip(tooltip), findsNothing, reason: tooltip);
      }
      for (final icon in [
        Icons.mic,
        Icons.mic_off,
        Icons.chat_bubble_outline,
        Icons.volume_up,
        Icons.volume_off,
      ]) {
        expect(find.byIcon(icon), findsNothing, reason: '$icon');
      }
      for (final color in PlayerColor.values) {
        expect(
          find.byKey(ValueKey('mic-status-${color.name}')),
          findsNothing,
        );
        expect(
          find.byKey(ValueKey('local-controls-${color.name}')),
          findsNothing,
        );
      }
      expect(find.byType(MatchChatSheet), findsNothing);
      expect(find.textContaining('Mic'), findsNothing);
      expect(find.textContaining('Chat'), findsNothing);
    }

    // Direct offline GameScreen, rolling phase then movement phase.
    final fixture = _seed(red: [0, -1, -1, -1]);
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
    expectNoSocialControls();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).phase, TurnPhase.movement);
    expectNoSocialControls();
    await tester.pumpWidget(const SizedBox());

    // The real Same Phone entry flow (guest, offline) is equally silent.
    await openGame(tester, MainApp(nextInt: (_) => 0, rollDice: () => 6));
    expectNoSocialControls();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expectNoSocialControls();
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ---------------------------------------------------------------- AT-61
  testWidgets(
      'AT-61 widget: four round portraits, names beneath, no player cards',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    final fixture = LudoRules.start(
      startingSeat: 0,
      players: [
        PlayerState(color: PlayerColor.red, name: 'Ali'),
        PlayerState(color: PlayerColor.green, name: 'Bibi'),
        PlayerState(color: PlayerColor.yellow, name: 'Coco'),
        PlayerState(color: PlayerColor.blue, name: 'Dada'),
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

    // Exactly four circular avatar chips (no uploaded pictures, so each
    // shows the name initial as fallback).
    final avatars = find.byWidgetPredicate((widget) {
      if (widget is! Container) return false;
      final decoration = widget.decoration;
      return decoration is BoxDecoration &&
          decoration.shape == BoxShape.circle;
    });
    expect(avatars, findsNWidgets(4));
    final centers = [
      for (var i = 0; i < 4; i++) tester.getCenter(avatars.at(i)),
    ]..sort((a, b) {
        final row = a.dy.compareTo(b.dy);
        return row != 0 ? row : a.dx.compareTo(b.dx);
      });
    final board = tester.getRect(find.byType(BoardView));
    // Red upper-left, Green upper-right (above the board)...
    expect(centers[0].dy, lessThan(board.top));
    expect(centers[1].dy, lessThan(board.top));
    expect(centers[0].dx, lessThan(board.center.dx));
    expect(centers[1].dx, greaterThan(board.center.dx));
    // ...Blue lower-left, Yellow lower-right (below the board).
    expect(centers[2].dy, greaterThan(board.bottom));
    expect(centers[3].dy, greaterThan(board.bottom));
    expect(centers[2].dx, lessThan(board.center.dx));
    expect(centers[3].dx, greaterThan(board.center.dx));

    // Every username sits directly beneath its own round chip, and no
    // name is wrapped in a rectangular player-profile card.
    final byPosition = {
      'Ali': centers[0],
      'Bibi': centers[1],
      'Dada': centers[2],
      'Coco': centers[3],
    };
    for (final entry in byPosition.entries) {
      final name = find.text(entry.key);
      expect(name, findsOneWidget, reason: entry.key);
      final nameCenter = tester.getCenter(name);
      expect(
        nameCenter.dy,
        greaterThan(entry.value.dy),
        reason: '${entry.key} name must be beneath its portrait',
      );
      expect(
        (nameCenter.dx - entry.value.dx).abs(),
        lessThan(48),
        reason: '${entry.key} name must sit under its own portrait',
      );
      expect(
        find.ancestor(of: name, matching: find.byType(Card)),
        findsNothing,
      );
      expect(
        find.ancestor(of: name, matching: find.byType(LudogameCard)),
        findsNothing,
      );
    }
    // Initials fallback inside the circles (FR-060/AT-59 surface).
    for (final initial in ['A', 'B', 'C', 'D']) {
      expect(find.text(initial), findsOneWidget);
    }
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ------------------------------------------------- AT-35 (partial only)
  testWidgets('AT-35 widget (partial): die, board and number semantics labels',
      (tester) async {
    final semantics = tester.ensureSemantics();
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final dice = [6, 2].iterator;
    final fixture = _seed(red: [10, -1, -1, -1]);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          // Short tumble so the die label has settled on "Rolled N" by
          // the time the semantics tree is checked below.
          tumbleDuration: const Duration(milliseconds: 10),
          rollDice: () {
            dice.moveNext();
            return dice.current;
          },
        ),
      ),
    );
    await tester.pump();
    // The die announces whose roll it is; the board announces itself.
    expect(
      find.bySemanticsLabel('Tap the die to roll for Red'),
      findsOneWidget,
    );
    expect(
      find.bySemanticsLabel(RegExp(r'15 by 15 Ludo board')),
      findsOneWidget,
    );
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).phase, TurnPhase.movement);
    // The turn instruction and each pending number are labelled for
    // assistive tech (live-region text + chip semantics labels).
    expect(
      find.bySemanticsLabel(RegExp(r'Choose a number')),
      findsOneWidget,
    );
    expect(find.bySemanticsLabel('Pending 6, result 1'), findsOneWidget);
    expect(find.bySemanticsLabel('Pending 2, result 2'), findsOneWidget);
    expect(find.bySemanticsLabel('Rolled 2'), findsOneWidget);
    expect(tester.takeException(), isNull);
    semantics.dispose();
    await tester.pumpWidget(const SizedBox());
  });

  // ------------------------------------------------- AT-49 (partial only)
  testWidgets(
      'AT-49 widget (partial): local trio under local name, remote badge only',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    await _pumpOnlineBoard(tester);
    // Local player is Red (Shakeel): exactly one Mic/Chat/Speaker trio,
    // under Red's name, and no duplicate mic badge by Red's own photo.
    expect(find.byKey(const ValueKey('local-controls-red')), findsOneWidget);
    expect(
      find.byKey(const ValueKey('local-controls-yellow')),
      findsNothing,
    );
    expect(find.byKey(const ValueKey('mic-status-red')), findsNothing);
    // find.byTooltip('Mic Off') also matches the remote badge's tooltip,
    // so match the local trio's mic button itself.
    expect(
      find.byWidgetPredicate(
        (widget) => widget is IconButton && widget.tooltip == 'Mic Off',
      ),
      findsOneWidget,
    );
    expect(find.byTooltip('Open Match Chat'), findsOneWidget);
    expect(find.byTooltip('Speaker Off'), findsOneWidget);
    // The remote player (Yellow/Adeel) has exactly one read-only mic
    // badge beside their portrait — it is not a button.
    final badge = find.byKey(const ValueKey('mic-status-yellow'));
    expect(badge, findsOneWidget);
    // The badge sits on the avatar, inside the screen, even for a seat
    // at the right edge (it used to be drawn past the edge).
    final badgeRect = tester.getRect(badge);
    expect(badgeRect.right, lessThanOrEqualTo(390));
    expect(badgeRect.left, greaterThanOrEqualTo(0));
    expect(
      find.ancestor(of: badge, matching: find.byType(IconButton)),
      findsNothing,
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  // ------------------------------------------------- AT-63 (partial only)
  testWidgets(
      'AT-63 widget (partial): chat sheet opens over board, close restores it',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    await _pumpOnlineBoard(tester);
    final versionBefore = stateOf(tester).version;

    await tester.tap(find.byTooltip('Open Match Chat'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.byType(MatchChatSheet), findsOneWidget);
    expect(find.byTooltip('Close Match Chat'), findsOneWidget);
    expect(find.text('Match Chat'), findsOneWidget);
    expect(find.text('No messages yet.'), findsOneWidget);

    // Tapping on the sheet itself must not reach the die or a token:
    // the committed state is untouched while chat is open.
    await tester.tap(find.text('Match Chat'));
    await tester.pump(const Duration(milliseconds: 100));
    expect(stateOf(tester).version, versionBefore);
    expect(find.byType(MatchChatSheet), findsOneWidget);

    await tester.tap(find.byTooltip('Close Match Chat'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.byType(MatchChatSheet), findsNothing);
    expect(stateOf(tester).version, versionBefore);
    // The board is usable again: the local player's die is tappable.
    expect(
      tester
          .widget<FilledButton>(find.byKey(const ValueKey('roll-die')))
          .onPressed,
      isNotNull,
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Online: Your turn shows only on the phone whose turn it is', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    // Red (Shakeel) is to roll. On Red's phone it is 'Your turn' ...
    await _pumpOnlineBoard(tester);
    expect(find.textContaining('Your turn'), findsOneWidget);
    expect(find.textContaining('Playing'), findsNothing);
    await tester.pumpWidget(const SizedBox());
    // ... and on Yellow's phone Red is just 'Playing'.
    await _pumpOnlineBoard(tester, user: 'yellow-user');
    expect(find.textContaining('Your turn'), findsNothing);
    expect(find.textContaining('Playing'), findsOneWidget);
    await tester.pumpWidget(const SizedBox());
  });
}
