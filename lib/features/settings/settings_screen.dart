import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart'
    show PageShell, LudogameErrorBanner, LudogameSectionTitle;
import '../game_board/board_view.dart' show gold, navy;
import '../../services/settings_store.dart';
import '../profile/privacy_screen.dart';

/// Persistent Settings screen (FR-043 / UI-14).
///
/// Reached from the mode hub and the welcome screen via the '/settings'
/// route. Each preference is saved as soon as it changes, and reloaded
/// when the screen opens again.
class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key, this.store});

  final SettingsStore? store;

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  late final SettingsStore store = widget.store ?? SettingsStore();
  AppSettings settings = const AppSettings();
  bool loading = true;
  String? message;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final saved = await store.load();
    if (!mounted) return;
    setState(() {
      settings = saved;
      loading = false;
    });
  }

  Future<void> _change(AppSettings updated) async {
    setState(() {
      settings = updated;
      message = null;
    });
    try {
      await store.save(updated);
    } catch (_) {
      if (mounted) {
        setState(() => message = 'Could not save your settings. Please retry.');
      }
    }
  }

  @override
  Widget build(BuildContext context) => PageShell(
    title: 'Settings',
    child: loading
        ? const Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                CircularProgressIndicator(),
                SizedBox(height: 16),
                Text('Loading your settings…'),
              ],
            ),
          )
        : SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Changes save straight away.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 15, color: navy),
                ),
                const SizedBox(height: 20),
                const LudogameSectionTitle(
                  'Game',
                  icon: Icons.sports_esports_outlined,
                ),
                const SizedBox(height: 12),
                _group([
                  _toggle(
                    key: const ValueKey('settings-sound'),
                    icon: Icons.volume_up_outlined,
                    title: 'Sound',
                    subtitle: 'Dice, moves and captures play sounds.',
                    value: settings.sound,
                    onChanged: (value) =>
                        _change(settings.copyWith(sound: value)),
                  ),
                  _toggle(
                    key: const ValueKey('settings-music'),
                    icon: Icons.music_note_outlined,
                    title: 'Music',
                    subtitle: 'Background music during play.',
                    value: settings.music,
                    onChanged: (value) =>
                        _change(settings.copyWith(music: value)),
                  ),
                  _toggle(
                    key: const ValueKey('settings-vibration'),
                    icon: Icons.vibration_outlined,
                    title: 'Vibration',
                    subtitle: 'Vibrate on dice rolls and captures.',
                    value: settings.vibration,
                    onChanged: (value) =>
                        _change(settings.copyWith(vibration: value)),
                  ),
                  _toggle(
                    key: const ValueKey('settings-reduced-motion'),
                    icon: Icons.animation_outlined,
                    title: 'Reduced motion',
                    subtitle: 'Reduce board animations and movement effects.',
                    value: settings.reducedMotion,
                    onChanged: (value) =>
                        _change(settings.copyWith(reducedMotion: value)),
                  ),
                ]),
                const SizedBox(height: 24),
                const LudogameSectionTitle('Online', icon: Icons.wifi_outlined),
                const SizedBox(height: 12),
                _group([
                  _toggle(
                    key: const ValueKey('settings-microphone'),
                    icon: Icons.mic_outlined,
                    title: 'Microphone',
                    subtitle:
                        'Allow the microphone in online rooms with voice.',
                    value: settings.microphone,
                    onChanged: (value) =>
                        _change(settings.copyWith(microphone: value)),
                  ),
                ]),
                if (message != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 16),
                    child: LudogameErrorBanner(message!),
                  ),
                const SizedBox(height: 24),
                const LudogameSectionTitle(
                  'Privacy & Data',
                  icon: Icons.privacy_tip_outlined,
                ),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: () => Navigator.push(
                    context,
                    MaterialPageRoute<void>(
                      builder: (_) => const PrivacyScreen(),
                    ),
                  ),
                  icon: const Icon(Icons.privacy_tip_outlined),
                  label: const Text('Privacy Notice'),
                ),
              ],
            ),
          ),
  );

  /// One white card with a gold edge holding a group of toggles, divided
  /// by hairlines — the Prototype #2 card style.
  Widget _group(List<Widget> toggles) => Material(
    color: Colors.white,
    elevation: 2,
    shadowColor: const Color(0x2210233F),
    clipBehavior: Clip.antiAlias,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(18),
      side: const BorderSide(color: gold, width: 1.5),
    ),
    child: Column(
      children: [
        for (var i = 0; i < toggles.length; i++) ...[
          toggles[i],
          if (i < toggles.length - 1)
            const Divider(height: 1, indent: 56, color: Color(0xFFE5DFD5)),
        ],
      ],
    ),
  );

  Widget _toggle({
    required Key key,
    required IconData icon,
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) =>
      // The ListTile paints its background and ink splashes on its nearest
      // Material ancestor. PageShell paints the screen background with a
      // Material now (see ludo_app.dart), and each toggle keeps its own
      // white Material so the ink always has a surface — Flutter 3.44+
      // reports "ListTile background color or ink splashes may be
      // invisible" otherwise.
      Material(
        color: Colors.white,
        child: SwitchListTile(
          key: key,
          secondary: Icon(icon, color: navy, size: 26),
          title: Text(title),
          subtitle: Text(subtitle),
          value: value,
          onChanged: onChanged,
        ),
      );
}
