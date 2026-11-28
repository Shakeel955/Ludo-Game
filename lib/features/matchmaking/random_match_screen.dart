import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart'
    show
        PageShell,
        LudogameCard,
        LudogameErrorBanner,
        LudogameInfoBanner,
        LudogameSectionTitle;
import '../../core/rules/board_geometry.dart';
import '../../core/rules/match_state.dart';
import '../../services/matchmaking_gateway.dart';
import '../../services/matchmaking_service.dart';
import '../game_board/board_view.dart' show gold, navy, playerColors;

/// Random Match search (FR-010/017/018, UI-09).
///
/// Individual: pick 2/3/4 seats with an explicit human/AI split (2H+1AI and
/// 3H+1AI are the SRS-confirmed mixes). Sathi 2v2: Invite Friend (existing
/// private-room flow) or Find Random Sathi — four humans, never AI; an
/// invited friend stays on the inviter's team (FR-011).
///
/// Guests never reach this screen: the '/random' route sends them to
/// sign-in first and returns them here after auth (FR-058 / AT-58, same
/// pattern as With Friends). Leaving or cancelling cancels the one active
/// ticket (FR-018). In dev the gateway is local: a match found here starts
/// as a local preview on this device; the live online start needs the
/// deployed matchmaking function (see STATUS.md).
class RandomMatchScreen extends StatefulWidget {
  const RandomMatchScreen({
    super.key,
    required this.gateway,
    required this.onStartMatch,
    this.onStartOnlineMatch,
    this.partyFriendId,
    this.partyFriendName,
  });
  final MatchmakingGateway gateway;

  /// Starts the matched roster. Receives the exact seats from the match
  /// plus the mode, so the caller can push GameScreen on the existing
  /// match-start path.
  final void Function(List<PlayerState> roster, MatchMode mode) onStartMatch;

  /// Starts a bridged online match by room id (live matchmaking only).
  /// When the matched game carries a room id and this is set, Start
  /// opens the online RoomSession instead of the local preview.
  final void Function(String roomId)? onStartOnlineMatch;

  /// Sathi party already formed (inviter + invited friend). When set, the
  /// search fills only the remaining requested HUMAN seats (SRS §4.5).
  final String? partyFriendId;
  final String? partyFriendName;
  @override
  State<RandomMatchScreen> createState() => _RandomMatchScreenState();
}

class _RandomMatchScreenState extends State<RandomMatchScreen> {
  MatchMode mode = MatchMode.individual;
  int seatCount = 3;
  int humanSeats = 2;
  MatchmakingTicket? ticket;
  MatchedGame? matched;
  StreamSubscription<MatchmakingTicket>? _watch;
  bool busy = false;
  String? error;

  bool get searching => ticket?.status == TicketStatus.searching;
  bool get hasParty => widget.partyFriendId != null;

  List<int> get humanOptions => switch (seatCount) {
    2 => [1, 2],
    3 => [2, 3],
    _ => [2, 3, 4],
  };
  int get aiSeats => seatCount - humanSeats;

  @override
  void dispose() {
    _watch?.cancel();
    // FR-018: leaving the search cancels the one active ticket.
    if (searching) {
      unawaited(widget.gateway.cancel(ticket!.id).catchError((_) {}));
    }
    super.dispose();
  }

  MatchmakingRequest get _request => mode == MatchMode.sathi
      ? MatchmakingRequest(
          mode: MatchMode.sathi,
          seatCount: 4,
          humanSeats: 4,
          aiSeats: 0,
          friendId: widget.partyFriendId,
          friendName: widget.partyFriendName,
        )
      : MatchmakingRequest(
          mode: MatchMode.individual,
          seatCount: seatCount,
          humanSeats: humanSeats,
          aiSeats: aiSeats,
        );

  Future<void> _search() async {
    if (busy) return;
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final created = await widget.gateway.enqueue(_request);
      if (!mounted) return;
      setState(() {
        ticket = created;
        matched = created.matchedGame;
      });
      await _watch?.cancel();
      _watch = widget.gateway.watch(created.id).listen((updated) {
        if (!mounted) return;
        setState(() {
          ticket = updated;
          matched = updated.matchedGame;
          if (updated.status == TicketStatus.timedOut) {
            error =
                'No match was found in time. Your search was cancelled — try again.';
          }
        });
      });
    } on StateError catch (e) {
      if (mounted) setState(() => error = e.message);
    } catch (_) {
      if (mounted) {
        setState(
          () => error = 'Could not start the search. Check your connection and retry.',
        );
      }
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> _cancel() async {
    if (ticket == null || busy) return;
    setState(() => busy = true);
    try {
      await widget.gateway.cancel(ticket!.id);
    } catch (_) {
      if (mounted) {
        setState(() => error = 'Could not cancel the search. Please retry.');
      }
    } finally {
      if (mounted) {
        setState(() {
          busy = false;
          ticket = null;
          matched = null;
        });
      }
    }
  }

  void _pickSeatCount(int count) {
    setState(() {
      seatCount = count;
      // Keep the SRS-confirmed mixes as the defaults: 2H+1AI at 3 seats,
      // 3H+1AI at 4 seats, 2 humans at 2 seats.
      humanSeats = count == 2 ? 2 : count - 1;
    });
  }

  @override
  Widget build(BuildContext context) => PageShell(
    title: 'Random Match',
    child: SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (matched != null) ...[
            _matchedCard(),
          ] else if (searching) ...[
            _searchingCard(),
          ] else ...[
            _individualCard(),
            const SizedBox(height: 20),
            _sathiCard(),
            if (error != null) ...[
              const SizedBox(height: 16),
              LudogameErrorBanner(error!),
            ],
          ],
        ],
      ),
    ),
  );

  Widget _individualCard() => LudogameCard(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const LudogameSectionTitle('Individual', icon: Icons.person_outline),
        const SizedBox(height: 12),
        const Text(
          'How many seats at the table?',
          style: TextStyle(fontSize: 15, color: navy),
        ),
        const SizedBox(height: 8),
        SegmentedButton<int>(
          key: const ValueKey('random-seat-count'),
          segments: [
            for (final count in [2, 3, 4])
              ButtonSegment(value: count, label: Text('$count')),
          ],
          selected: {seatCount},
          onSelectionChanged: busy
              ? null
              : (value) => _pickSeatCount(value.single),
        ),
        const SizedBox(height: 16),
        const Text(
          'How many human players?',
          style: TextStyle(fontSize: 15, color: navy),
        ),
        const SizedBox(height: 8),
        SegmentedButton<int>(
          key: const ValueKey('random-human-seats'),
          segments: [
            for (final count in humanOptions)
              ButtonSegment(value: count, label: Text('$count')),
          ],
          selected: {humanSeats},
          onSelectionChanged: busy
              ? null
              : (value) => setState(() => humanSeats = value.single),
        ),
        const SizedBox(height: 12),
        LudogameInfoBanner(
          aiSeats == 0
              ? '$humanSeats human players. No AI seats.'
              : '$humanSeats human players • $aiSeats AI seat${aiSeats == 1 ? '' : 's'} (server bot).',
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          key: const ValueKey('find-match'),
          onPressed: busy ? null : _search,
          icon: const Icon(Icons.shuffle),
          label: const Text('Find Match'),
        ),
      ],
    ),
  );

  Widget _sathiCard() => LudogameCard(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const LudogameSectionTitle('Sathi 2v2', icon: Icons.group_outlined),
        const SizedBox(height: 12),
        const LudogameInfoBanner(
          'Sathi needs four humans. No AI seats — your partner and your opponents are always real players.',
        ),
        if (hasParty) ...[
          const SizedBox(height: 12),
          LudogameCard(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 20,
                  backgroundColor: playerColors[PlayerColor.red],
                  child: Text(
                    (widget.partyFriendName ?? 'F').characters.first
                        .toUpperCase(),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Playing with ${widget.partyFriendName ?? 'your friend'} — Team A',
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: navy,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
        const SizedBox(height: 16),
        OutlinedButton.icon(
          key: const ValueKey('invite-friend'),
          onPressed: () => Navigator.pushNamed(context, '/friends'),
          icon: const Icon(Icons.person_add_outlined),
          label: const Text('Invite Friend'),
        ),
        const SizedBox(height: 12),
        FilledButton.icon(
          key: const ValueKey('find-random-sathi'),
          onPressed: busy
              ? null
              : () {
                  setState(() => mode = MatchMode.sathi);
                  _search();
                },
          icon: const Icon(Icons.group_add_outlined),
          label: const Text('Find Random Sathi'),
        ),
      ],
    ),
  );

  Widget _searchingCard() {
    final request = ticket!.request;
    return LudogameCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const LudogameSectionTitle(
            'Searching…',
            icon: Icons.search_outlined,
          ),
          const SizedBox(height: 16),
          const Center(child: CircularProgressIndicator()),
          const SizedBox(height: 16),
          Text(
            request.mode == MatchMode.sathi
                ? hasParty
                      ? 'Searching for two human opponents — your friend stays on your team.'
                      : 'Searching for one human teammate and two human opponents.'
                : 'Searching for ${request.humanSeats} human player${request.humanSeats == 1 ? '' : 's'}'
                      '${request.aiSeats > 0 ? ' • ${request.aiSeats} AI seat${request.aiSeats == 1 ? '' : 's'}' : ''}.',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 16, color: navy),
          ),
          const SizedBox(height: 8),
          Text(
            request.mode == MatchMode.sathi
                ? 'Sathi 2v2 • 4 humans • No AI'
                : 'Individual • ${request.seatCount} seats • ${request.humanSeats} human • ${request.aiSeats} AI',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 14, color: navy),
          ),
          if (hasParty && request.mode == MatchMode.sathi) ...[
            const SizedBox(height: 12),
            LudogameInfoBanner(
              'Pending friend party: ${widget.partyFriendName ?? 'your friend'} is on Team A with you.',
            ),
          ],
          const SizedBox(height: 16),
          const LudogameInfoBanner(
            'Leaving this screen cancels your search (FR-018).',
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            key: const ValueKey('cancel-search'),
            onPressed: busy ? null : _cancel,
            icon: const Icon(Icons.close),
            label: const Text('Cancel Search'),
          ),
        ],
      ),
    );
  }

  Widget _matchedCard() {
    final game = matched!;
    return LudogameCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const LudogameSectionTitle(
            'Match Found!',
            icon: Icons.check_circle_outline,
          ),
          const SizedBox(height: 12),
          Text(
            game.mode == MatchMode.sathi
                ? 'Sathi 2v2 • Teams are set — Red + Yellow vs Green + Blue.'
                : 'Individual • ${game.seatCount} seats • ${game.humanSeats} human • ${game.aiSeats} AI.',
            style: const TextStyle(fontSize: 15, color: navy),
          ),
          const SizedBox(height: 16),
          if (game.mode == MatchMode.sathi) ...[
            _teamRow('Team A', [PlayerColor.red, PlayerColor.yellow], game),
            const SizedBox(height: 12),
            _teamRow('Team B', [PlayerColor.green, PlayerColor.blue], game),
          ] else ...[
            for (final seat in game.seats) ...[
              _seatRow(seat),
              const SizedBox(height: 8),
            ],
          ],
          const SizedBox(height: 16),
          const LudogameInfoBanner('Everyone is ready. Start when you are.'),
          const SizedBox(height: 16),
          FilledButton.icon(
            key: const ValueKey('start-match'),
            onPressed: () {
              final roomId = game.roomId;
              if (roomId != null && widget.onStartOnlineMatch != null) {
                widget.onStartOnlineMatch!(roomId);
              } else {
                widget.onStartMatch(game.toPlayerStates(), game.mode);
              }
            },
            icon: const Icon(Icons.play_arrow),
            label: const Text('Start Match'),
          ),
          const SizedBox(height: 12),
          Text(
            game.roomId != null
                ? 'Online match: you play on this device, everyone else on theirs.'
                : 'Local preview: this starts the matched seats on this device. '
                      'Online rooms start from the live matchmaking service once it is deployed.',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 13, color: navy),
          ),
        ],
      ),
    );
  }

  Widget _teamRow(String label, List<PlayerColor> colors, MatchedGame game) =>
      Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w800,
              color: navy,
            ),
          ),
          const SizedBox(height: 8),
          for (final color in colors)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: _seatRow(
                game.seats.firstWhere((s) => s.color == color),
              ),
            ),
        ],
      );

  Widget _seatRow(MatchedSeat seat) => Row(
    children: [
      CircleAvatar(
        radius: 20,
        backgroundColor: playerColors[seat.color],
        child: Text(
          seat.displayName.characters.first.toUpperCase(),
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
              seat.displayName,
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: navy,
              ),
            ),
            Text(
              '${seat.color.name[0].toUpperCase()}${seat.color.name.substring(1)}'
              '${seat.playerId == widget.gateway.userId ? ' • You' : ''}'
              '${seat.isFriendParty ? ' • Friend' : ''}',
              style: const TextStyle(fontSize: 14, color: navy),
            ),
          ],
        ),
      ),
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: seat.isAi
              ? const Color(0xFFF6EEDD)
              : const Color(0xFFE6F4EA),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: gold),
        ),
        child: Text(
          seat.isAi ? 'AI' : 'Human',
          style: const TextStyle(
            color: navy,
            fontSize: 13,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
    ],
  );
}
