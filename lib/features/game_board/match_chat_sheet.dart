import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart' show LudogameInfoBanner;
import 'board_view.dart' show gold, ivory, navy;
import '../../services/match_communication.dart';
import '../../services/room_gateway.dart';
import '../../services/social_session.dart';

/// Match-wide text chat drawer (FR-035/036, UI-11): 280 characters, no
/// links, one message per 2 seconds, with Report / Block on every other
/// player's message. Messages are bubbles with the sender's initial;
/// your own messages are navy, everyone else's are white with a gold edge.
class MatchChatSheet extends StatefulWidget {
  const MatchChatSheet({
    super.key,
    required this.social,
    required this.room,
    required this.actionId,
  });
  final SocialSession social;
  final RoomSession room;
  final String Function() actionId;
  @override
  State<MatchChatSheet> createState() => _MatchChatSheetState();
}

class _MatchChatSheetState extends State<MatchChatSheet> {
  late final text = TextEditingController(text: widget.social.chatDraft);
  Timer? poll;
  SocialSession get social => widget.social;
  @override
  void initState() {
    super.initState();
    social.addListener(changed);
    social.loadChat();
    poll = Timer.periodic(const Duration(seconds: 2), (_) => social.loadChat());
  }

  void changed() {
    if (mounted) {
      setState(() {});
    }
  }

  @override
  void dispose() {
    poll?.cancel();
    social.removeListener(changed);
    // Keep the draft on the session (AT-64): closing the drawer must not
    // lose what was typed.
    social.chatDraft = text.text;
    text.dispose();
    super.dispose();
  }

  String name(String id) {
    for (final member in widget.room.snapshot.members) {
      if (member.id == id) {
        return member.username;
      }
    }
    return 'Player';
  }

  Future<void> report(ChatMessage message) async {
    String category = 'Abusive chat';
    final approved = await showDialog<bool>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Report message'),
          content: DropdownButtonFormField<String>(
            initialValue: category,
            decoration: const InputDecoration(labelText: 'Category'),
            items: [
              for (final value in [
                'Abusive chat',
                'Spam',
                'Cheating (suspected)',
                'Other',
              ])
                DropdownMenuItem(value: value, child: Text(value)),
            ],
            onChanged: (value) => setDialogState(() => category = value!),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Submit Report'),
            ),
          ],
        ),
      ),
    );
    if (approved == true) {
      await social.report(message, category, widget.actionId());
    }
  }

  Future<void> block(ChatMessage message) async {
    final approved = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Block ${name(message.senderId)}?'),
        content: const Text(
          'Their match messages and voice will be hidden. Gameplay and teams stay the same.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Block Player'),
          ),
        ],
      ),
    );
    if (approved == true) {
      await social.block(message.senderId);
    }
  }

  @override
  Widget build(BuildContext context) => SafeArea(
    child: Padding(
      padding: EdgeInsets.fromLTRB(
        16,
        8,
        16,
        MediaQuery.viewInsetsOf(context).bottom + 16,
      ),
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * .55,
        child: Column(
          children: [
            Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: const Color(0xFFC9C2B4),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Match Chat',
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const Text(
                        'Match-wide • No links',
                        style: TextStyle(fontSize: 13, color: navy),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  onPressed: () => Navigator.pop(context),
                  tooltip: 'Close Match Chat',
                  icon: const Icon(Icons.close),
                ),
              ],
            ),
            const Divider(color: gold, height: 20),
            Expanded(
              child: social.messages.isEmpty
                  ? const Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.chat_bubble_outline,
                            size: 40,
                            color: navy,
                          ),
                          SizedBox(height: 12),
                          Text(
                            'No messages yet.',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: navy,
                            ),
                          ),
                          SizedBox(height: 4),
                          Text(
                            'Say good luck — keep it friendly.',
                            style: TextStyle(fontSize: 14, color: navy),
                          ),
                        ],
                      ),
                    )
                  : ListView.builder(
                      itemCount: social.messages.length,
                      itemBuilder: (context, index) {
                        final message = social.messages[index];
                        final own =
                            message.senderId == widget.room.gateway.userId;
                        final sender = name(message.senderId);
                        final avatar = CircleAvatar(
                          radius: 18,
                          backgroundColor: own ? gold : const Color(0xFF285483),
                          child: Text(
                            sender.characters.first.toUpperCase(),
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        );
                        final bubble = Flexible(
                          child: Container(
                            decoration: BoxDecoration(
                              color: own ? navy : Colors.white,
                              borderRadius: BorderRadius.circular(16),
                              border: own
                                  ? null
                                  : Border.all(color: gold, width: 1.5),
                            ),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 14,
                              vertical: 10,
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  sender,
                                  style: TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 14,
                                    color: own ? gold : navy,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  message.text,
                                  style: TextStyle(
                                    fontSize: 16,
                                    color: own ? ivory : navy,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                        return Padding(
                          padding: const EdgeInsets.symmetric(vertical: 6),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: own
                                ? [
                                    const Spacer(),
                                    bubble,
                                    const SizedBox(width: 8),
                                    avatar,
                                  ]
                                : [
                                    avatar,
                                    const SizedBox(width: 8),
                                    bubble,
                                    PopupMenuButton<String>(
                                      tooltip: 'Message actions',
                                      onSelected: (value) {
                                        if (value == 'report') {
                                          report(message);
                                        } else {
                                          block(message);
                                        }
                                      },
                                      itemBuilder: (_) => const [
                                        PopupMenuItem(
                                          value: 'report',
                                          child: Text('Report'),
                                        ),
                                        PopupMenuItem(
                                          value: 'block',
                                          child: Text('Block Player'),
                                        ),
                                      ],
                                    ),
                                  ],
                          ),
                        );
                      },
                    ),
            ),
            if (social.notice != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: LudogameInfoBanner(social.notice!),
              ),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: TextField(
                    controller: text,
                    onChanged: (value) => social.chatDraft = value,
                    maxLength: 280,
                    minLines: 1,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Message',
                      helperText: 'No links • One message per 2 seconds',
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  onPressed: social.chatBusy
                      ? null
                      : () async {
                          if (await social.send(text.text, widget.actionId())) {
                            social.chatDraft = '';
                            text.clear();
                          }
                        },
                  tooltip: 'Send message',
                  icon: const Icon(Icons.send),
                  style: IconButton.styleFrom(minimumSize: const Size(48, 48)),
                ),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}
