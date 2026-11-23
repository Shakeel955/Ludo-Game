import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart' show PageShell;
import '../../core/rules/match_state.dart';
import '../../services/room_gateway.dart';
import '../../services/result_ads.dart';
import '../game_board/game_screen.dart';

class PrivateRoomScreen extends StatefulWidget {
  const PrivateRoomScreen({super.key, required this.rooms, this.resultAds});
  final RoomGateway rooms;
  final ResultAds? resultAds;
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
          Text(
            'Create Private Room',
            style: Theme.of(context).textTheme.headlineSmall,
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
                  label: Text('Sathi Sathi'),
                ),
              ],
              selected: {mode},
              onSelectionChanged: busy
                  ? null
                  : (value) => setState(() => mode = value.single),
            ),
          ],
          const SizedBox(height: 16),
          const Text(
            'You are included in the player count. All seats require real players.',
          ),
          const SizedBox(height: 20),
          FilledButton(
            onPressed: busy ? null : () => open(join: false),
            child: const Text('Create Room'),
          ),
          const SizedBox(height: 32),
          Text(
            'Join Private Room',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 16),
          TextField(
            controller: code,
            textCapitalization: TextCapitalization.characters,
            autocorrect: false,
            decoration: const InputDecoration(labelText: 'Room Code'),
            maxLength: 6,
            enabled: !busy,
          ),
          const SizedBox(height: 16),
          OutlinedButton(
            onPressed: busy ? null : () => open(join: true),
            child: const Text('Join Room'),
          ),
          if (busy)
            const Padding(
              padding: EdgeInsets.all(16),
              child: Center(child: CircularProgressIndicator()),
            ),
          if (error != null) Semantics(liveRegion: true, child: Text(error!)),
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
    } else {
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
              SelectableText(
                room.code,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 4,
                ),
              ),
              TextButton.icon(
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
              Text(
                '${room.members.length} of ${room.count} real players joined',
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 20),
              for (final member in room.members)
                ListTile(
                  leading: CircleAvatar(
                    child: Text(member.username.characters.first.toUpperCase()),
                  ),
                  title: Text(member.username),
                  subtitle: Text(
                    '${member.color.name} • ${member.connected ? 'Connected' : 'Seat reserved'}${member.id == room.hostId ? ' • Host' : ''}',
                  ),
                ),
              if (session.reconnecting)
                const Text(
                  'Reconnecting… Your reserved seat is held for up to 90 seconds.',
                ),
              if (room.mode == MatchMode.individual)
                const Text(
                  'The match starts automatically when every required player joins.',
                ),
              if (room.mode == MatchMode.sathi) ...[
                const Text('Teams: Red + Yellow • Green + Blue'),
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
                            !session.busy
                        ? () => session.confirmTeams([red!, yellow!])
                        : null,
                    child: const Text('Confirm Teams & Start'),
                  ),
                ] else
                  const Text(
                    'Waiting for four players and host team confirmation.',
                  ),
              ],
              if (error != null || session.error != null)
                Text(error ?? session.error!),
            ],
          ),
        ),
      ),
    );
  }
}
