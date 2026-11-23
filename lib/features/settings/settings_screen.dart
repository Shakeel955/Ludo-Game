import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart' show PageShell;
import '../game_board/board_view.dart' show ivory;
import '../../services/settings_store.dart';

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
        setState(
          () => message = 'Could not save your settings. Please retry.',
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) => PageShell(
    title: 'Settings',
    child: loading
        ? const Center(child: CircularProgressIndicator())
        : SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _toggle(
                  key: const ValueKey('settings-sound'),
                  title: 'Sound',
                  subtitle: 'Dice, moves and captures play sounds.',
                  value: settings.sound,
                  onChanged: (value) =>
                      _change(settings.copyWith(sound: value)),
                ),
                _toggle(
                  key: const ValueKey('settings-music'),
                  title: 'Music',
                  subtitle: 'Background music during play.',
                  value: settings.music,
                  onChanged: (value) =>
                      _change(settings.copyWith(music: value)),
                ),
                _toggle(
                  key: const ValueKey('settings-vibration'),
                  title: 'Vibration',
                  subtitle: 'Vibrate on dice rolls and captures.',
                  value: settings.vibration,
                  onChanged: (value) =>
                      _change(settings.copyWith(vibration: value)),
                ),
                _toggle(
                  key: const ValueKey('settings-reduced-motion'),
                  title: 'Reduced motion',
                  subtitle:
                      'Reduce board animations and movement effects.',
                  value: settings.reducedMotion,
                  onChanged: (value) =>
                      _change(settings.copyWith(reducedMotion: value)),
                ),
                _toggle(
                  key: const ValueKey('settings-microphone'),
                  title: 'Microphone',
                  subtitle:
                      'Allow the microphone in online rooms with voice.',
                  value: settings.microphone,
                  onChanged: (value) =>
                      _change(settings.copyWith(microphone: value)),
                ),
                if (message != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 16),
                    child: Semantics(
                      liveRegion: true,
                      child: Text(message!),
                    ),
                  ),
              ],
            ),
          ),
  );

  Widget _toggle({
    required Key key,
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) =>
      // The ListTile paints its background and ink splashes on its nearest
      // Material ancestor. PageShell paints the screen background with a
      // DecoratedBox (ivory), which sits between the Scaffold's Material
      // and this tile and would hide those effects — Flutter 3.44+ reports
      // that as "ListTile background color or ink splashes may be
      // invisible." Giving each toggle its own Material in the same ivory
      // keeps the premium look identical and gives the ink a surface.
      Material(
        color: ivory,
        child: SwitchListTile(
          key: key,
          title: Text(title),
          subtitle: Text(subtitle),
          value: value,
          onChanged: onChanged,
        ),
      );
}
