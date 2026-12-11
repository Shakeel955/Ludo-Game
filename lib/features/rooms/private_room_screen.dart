import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart'
    show
        PageShell,
        LudogameCard,
        LudogameErrorBanner,
        LudogameInfoBanner,
        LudogameSectionTitle;
import '../game_board/board_view.dart'
    show avatarInitials, gold, navy, playerColors;
import '../../core/rules/match_state.dart';
import '../../services/room_gateway.dart';
import '../../services/pending_room_store.dart';
import '../../services/result_ads.dart';
import '../game_board/game_screen.dart';

class PrivateRoomScreen extends StatefulWidget {
  const PrivateRoomScreen({
    super.key,
    required this.rooms,
    this.resultAds,
    this.initialCode,
    this.onInitialCodeConsumed,
  });
  final RoomGateway rooms;
  final ResultAds? resultAds;

  /// AT-05: a pending invite code (from a deep link, kept across sign-in)
  /// to prefill in the Join form. [onInitialCodeConsumed] fires once the
  /// code has been prefilled so the caller can clear the pending store.
  final String? initialCode;
  final VoidCallback? onInitialCodeConsumed;
  @override
  State<PrivateRoomScreen> createState() => _PrivateRoomScreenState();
}

class _PrivateRoomScreenState extends State<PrivateRoomScreen> {
  int count = 2;
  MatchMode mode = MatchMode.individual;
  final code = TextEditingController();
  bool busy = false;
  String? error;
  @override
  void initState() {
    super.initState();
    final initial = normalizeRoomCode(widget.initialCode);
    if (initial != null) {
      code.text = initial;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        widget.onInitialCodeConsumed?.call();
      });
    }
    restore();
  }

  Future<void> restore() async {
    setState(() => busy = true);
    try {
      final previous = await widget.rooms.resume();
      if (!mounted || previous == null) return;
      await Navigator.push(
        context,
        MaterialPageRoute<void>(
          settings: const RouteSettings(name: '/lobby'),
          builder: (_) => _Lobby(
            session: RoomSession(widget.rooms, previous),
            resultAds: widget.resultAds,
          ),
        ),
      );
    } catch (_) {
      if (mounted) {
        setState(
          () => error = 'Could not check for an existing room. Please retry when connected.',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  void dispose() {
    code.dispose();
    super.dispose();
  }

  Future<void> open({required bool join}) async {
    if (busy) return;
    if (join &&
        !RegExp(r'^[A-Z0-9]{6}$').hasMatch(code.text.trim().toUpperCase())) {
      setState(() => error = 'Enter the six-character room code.');
      return;
    }
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final snapshot = join
          ? await widget.rooms.join(code.text)
          : await widget.rooms.create(count, mode);
      if (!mounted) return;
      await Navigator.push(
        context,
        MaterialPageRoute<void>(
          settings: const RouteSettings(name: '/lobby'),
          builder: (_) => _Lobby(
            session: RoomSession(widget.rooms, snapshot),
            resultAds: widget.resultAds,
          ),
        ),
      );
    } catch (_) {
      if (mounted) {
        setState(
          () => error = 'Could not open the room. Check your connection and room code, then retry.',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => PageShell(
    title: 'With Friends',
    child: SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const LudogameSectionTitle(
            'Create Private Room',
            icon: Icons.add_circle_outline,
          ),
          const SizedBox(height: 16),
          SegmentedButton<int>(
            segments: [
              for (final n in [2, 3, 4])
                ButtonSegment(value: n, label: Text('$n players')),
            ],
            selected: {count},
            onSelectionChanged: busy
                ? null
                : (value) => setState(() {
                    count = value.single;
                    if (count != 4) mode = MatchMode.individual;
                  }),
          ),
          if (count == 4) ...[
            const SizedBox(height: 16),
            SegmentedButton<MatchMode>(
              segments: const [
                ButtonSegment(
                  value: MatchMode.individual,
                  label: Text('Individual'),
                ),
                ButtonSegment(
                  value: MatchMode.sathi,
                  label: Text('Sathi 2v2'),
                ),
              ],
              selected: {mode},
              onSelectionChanged: busy
                  ? null
                  : (value) => setState(() => mode = value.single),
            ),
          ],
          const SizedBox(height: 16),
          const LudogameInfoBanner(
            'You are included in the player count. All seats require real players.',
          ),
          const SizedBox(height: 20),
          FilledButton.icon(
            onPressed: busy ? null : () => open(join: false),
            icon: const Icon(Icons.add),
            label: const Text('Create Room'),
          ),
          const SizedBox(height: 32),
          const LudogameSectionTitle(
            'Join Private Room',
            icon: Icons.group_add_outlined,
          ),
          const SizedBox(height: 16),
          TextField(
            key: const ValueKey('room-code'),
            controller: code,
            textCapitalization: TextCapitalization.characters,
            autocorrect: false,
            decoration: const InputDecoration(
              labelText: 'Room Code',
              hintText: 'ABC123',
              prefixIcon: Icon(Icons.meeting_room_outlined),
            ),
            style: const TextStyle(
              letterSpacing: 4,
              fontWeight: FontWeight.w800,
            ),
            maxLength: 6,
            enabled: !busy,
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: busy ? null : () => open(join: true),
            icon: const Icon(Icons.login_outlined),
            label: const Text('Join Room'),
          ),
          if (busy)
            const Padding(
              padding: EdgeInsets.all(16),
              child: Column(
                children: [
                  CircularProgressIndicator(),
                  SizedBox(height: 12),
                  Text('Opening room…'),
                ],
              ),
            ),
          if (error != null)
            Padding(
              padding: const EdgeInsets.only(top: 16),
              child: LudogameErrorBanner(error!),
            ),
        ],
      ),
    ),
  );
}

class _Lobby extends StatefulWidget {
  const _Lobby({required this.session, this.resultAds});
  final RoomSession session;
  final ResultAds? resultAds;
  @override
  State<_Lobby> createState() => _LobbyState();
}

class _LobbyState extends State<_Lobby> with WidgetsBindingObserver {
  bool opened = false, leaving = false;
  String? red, yellow, error;
  RoomSession get session => widget.session;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    session.addListener(changed);
    session.start();
    WidgetsBinding.instance.addPostFrameCallback((_) => changed());
  }

  void changed() {
    if (!mounted) return;
    if (session.state != null && !opened) {
      opened = true;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute<void>(
          settings: const RouteSettings(name: '/online-game'),
          builder: (_) => GameScreen(
            initial: session.state!,
            newMatch: () => session.state!,
            rollDice: () => throw StateError('Online dice are server-only'),
            online: session,
            resultAds: widget.resultAds,
          ),
        ),
      );
    } else {
      setState(() {});
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      session.start();
      session.reconnect();
    } else if (state != AppLifecycleState.inactive) {
      // Only a real background (hidden/paused/detached) stops presence.
      // `inactive` is a focus loss: a browser window blur, the
      // notification shade, a screenshot tool. Treating it as leaving
      // dropped the seat after 90 s although the player never left.
      session.pause();
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    session.removeListener(changed);
    if (!opened) session.dispose();
    super.dispose();
  }

  Future<void> leave() async {
    if (leaving) return;
    setState(() => leaving = true);
    try {
      await session.leave();
      if (mounted) Navigator.pop(context);
    } catch (_) {
      if (mounted) {
        setState(() => error = 'Could not leave the room. Please retry.');
      }
    } finally {
      if (mounted) setState(() => leaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final room = session.snapshot;
    final host = room.hostId == session.gateway.userId;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) leave();
      },
      child: PageShell(
        title: 'Private Room',
        leading: IconButton(
          onPressed: leaving ? null : leave,
          tooltip: 'Leave Room',
          icon: const Icon(Icons.arrow_back),
        ),
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              LudogameCard(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 20,
                ),
                child: Column(
                  children: [
                    const Text(
                      'Room Code',
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    SelectableText(
                      room.code,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 34,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 6,
                        color: navy,
                      ),
                    ),
                    const SizedBox(height: 12),
                    OutlinedButton.icon(
                      onPressed: () async {
                        await Clipboard.setData(ClipboardData(text: room.code));
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('Room code copied.')),
                          );
                        }
                      },
                      icon: const Icon(Icons.copy),
                      label: const Text('Copy Room Code'),
                    ),
                    const SizedBox(height: 8),
                    OutlinedButton.icon(
                      key: const ValueKey('copy-invite-link'),
                      onPressed: () async {
                        await Clipboard.setData(
                          ClipboardData(text: inviteLinkForCode(room.code)),
                        );
                        if (context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Invite link copied.'),
                            ),
                          );
                        }
                      },
                      icon: const Icon(Icons.link),
                      label: const Text('Copy Invite Link'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Text(
                '${room.members.length} of ${room.count} real players joined',
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 15, color: navy),
              ),
              const SizedBox(height: 20),
              const LudogameSectionTitle('Players', icon: Icons.people_outline),
              const SizedBox(height: 12),
              for (final member in room.members)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: LudogameCard(
                    child: Row(
                      children: [
                        CircleAvatar(
                          radius: 22,
                          backgroundColor: playerColors[member.color],
                          child: Text(
                            avatarInitials(member.username),
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                member.username,
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w800,
                                  color: navy,
                                ),
                              ),
                              Text(
                                '${member.color.name[0].toUpperCase()}${member.color.name.substring(1)}${member.id == room.hostId ? ' • Host' : ''}',
                                style: const TextStyle(
                                  fontSize: 14,
                                  color: navy,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 5,
                              ),
                              decoration: BoxDecoration(
                                color: member.connected
                                    ? const Color(0xFFE6F4EA)
                                    : const Color(0xFFF6EEDD),
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(color: gold),
                              ),
                              child: Text(
                                member.connected ? 'Connected' : 'Reserved',
                                style: const TextStyle(
                                  color: navy,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                            const SizedBox(height: 6),
                            Container(
                              key: ValueKey('ready-${member.id}'),
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 5,
                              ),
                              decoration: BoxDecoration(
                                color: member.ready
                                    ? const Color(0xFFD9EBD9)
                                    : const Color(0xFFF1EDE2),
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(color: gold),
                              ),
                              child: Text(
                                member.ready ? 'Ready' : 'Not ready',
                                style: const TextStyle(
                                  color: navy,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              if (session.reconnecting)
                const Padding(
                  padding: EdgeInsets.only(bottom: 12),
                  child: LudogameInfoBanner(
                    'Reconnecting… Your reserved seat is held for up to 90 seconds.',
                  ),
                ),
              Builder(
                builder: (context) {
                  final me = room.members.where(
                    (m) => m.id == session.gateway.userId,
                  );
                  final myReady = me.isNotEmpty && me.first.ready;
                  final full = room.members.length == room.count;
                  final allReady =
                      full && room.members.every((m) => m.ready);
                  return Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      FilledButton.icon(
                        key: const ValueKey('toggle-ready'),
                        onPressed: session.busy
                            ? null
                            : () => session.setReady(!myReady),
                        icon: Icon(
                          myReady ? Icons.check_circle : Icons.circle_outlined,
                        ),
                        label: Text(
                          myReady ? 'Ready — tap to undo' : "I'm Ready",
                        ),
                      ),
                      const SizedBox(height: 12),
                      if (room.mode == MatchMode.individual) ...[
                        if (host)
                          FilledButton.icon(
                            key: const ValueKey('start-match'),
                            onPressed: allReady && !session.busy
                                ? () => session.startMatch()
                                : null,
                            icon: const Icon(Icons.play_arrow),
                            label: const Text('Start Match'),
                          ),
                        const SizedBox(height: 12),
                        LudogameInfoBanner(
                          allReady
                              ? 'Everyone is Ready. The host can start the match.'
                              : 'The match starts when every player is Ready and the host taps Start.',
                        ),
                      ],
                    ],
                  );
                },
              ),
              if (room.mode == MatchMode.sathi) ...[
                const SizedBox(height: 12),
                const LudogameInfoBanner('Teams: Red + Yellow • Green + Blue'),
                if (host && room.members.length == 4) ...[
                  for (final isRed in [true, false])
                    Padding(
                      padding: const EdgeInsets.only(top: 16),
                      child: DropdownButtonFormField<String>(
                        decoration: InputDecoration(
                          labelText: isRed ? 'Red player' : 'Yellow teammate',
                        ),
                        items: [
                          for (final m in room.members)
                            DropdownMenuItem(
                              value: m.id,
                              child: Text(m.username),
                            ),
                        ],
                        onChanged: session.busy
                            ? null
                            : (value) => setState(() {
                                if (isRed) {
                                  red = value;
                                } else {
                                  yellow = value;
                                }
                              }),
                      ),
                    ),
                  const SizedBox(height: 20),
                  FilledButton(
                    onPressed:
                        red != null &&
                            yellow != null &&
                            red != yellow &&
                            room.members.every((m) => m.ready) &&
                            !session.busy
                        ? () => session.confirmTeams([red!, yellow!])
                        : null,
                    child: const Text('Confirm Teams & Start'),
                  ),
                  if (!room.members.every((m) => m.ready))
                    const Padding(
                      padding: EdgeInsets.only(top: 12),
                      child: LudogameInfoBanner(
                        'Every player must be Ready before the host can start.',
                      ),
                    ),
                ] else
                  const Padding(
                    padding: EdgeInsets.only(top: 12),
                    child: LudogameInfoBanner(
                      'Waiting for four players and host team confirmation.',
                    ),
                  ),
              ],
              if (error != null || session.error != null)
                Padding(
                  padding: const EdgeInsets.only(top: 16),
                  child: LudogameErrorBanner(error ?? session.error!),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
