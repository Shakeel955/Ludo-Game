import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/features/settings/settings_screen.dart';
import 'package:ludo_mobile/services/settings_store.dart';

import 'offline_flow_test.dart' show tap;

class MemorySettingsBackend implements SettingsBackend {
  final values = <String, bool>{};

  @override
  Future<bool?> readBool(String key) async => values[key];

  @override
  Future<void> writeBool(String key, bool value) async {
    values[key] = value;
  }
}

void main() {
  test('Settings load with defaults and save then reload saved values', () async {
    final backend = MemorySettingsBackend();
    final store = SettingsStore(backend: backend);
    expect(await store.load(), const AppSettings());
    await store.save(
      const AppSettings(sound: false, reducedMotion: true),
    );
    expect(
      await store.load(),
      const AppSettings(sound: false, reducedMotion: true),
    );
    expect(backend.values[SettingsStore.soundKey], isFalse);
    expect(backend.values[SettingsStore.reducedMotionKey], isTrue);
  });

  testWidgets(
    'Settings screen renders all five toggles, toggling persists and reload restores saved values',
    (tester) async {
      tester.view.physicalSize = const Size(360, 640);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      final backend = MemorySettingsBackend();
      final store = SettingsStore(backend: backend);

      Future<void> pumpSettings() async {
        await tester.pumpWidget(
          MaterialApp(home: SettingsScreen(store: store)),
        );
        await tester.pumpAndSettle();
      }

      await pumpSettings();
      expect(find.text('Settings'), findsOneWidget);
      for (final label in [
        'Sound',
        'Music',
        'Vibration',
        'Reduced motion',
        'Microphone',
      ]) {
        expect(find.text(label), findsOneWidget);
      }
      // Defaults: sound on, reduced motion off.
      expect(
        tester
            .widget<SwitchListTile>(
              find.byKey(const ValueKey('settings-sound')),
            )
            .value,
        isTrue,
      );
      expect(
        tester
            .widget<SwitchListTile>(
              find.byKey(const ValueKey('settings-reduced-motion')),
            )
            .value,
        isFalse,
      );

      await tap(tester, find.byKey(const ValueKey('settings-sound')));
      expect(backend.values[SettingsStore.soundKey], isFalse);
      await tap(
        tester,
        find.byKey(const ValueKey('settings-reduced-motion')),
      );
      expect(backend.values[SettingsStore.reducedMotionKey], isTrue);

      // Reloading the screen restores the saved values.
      await pumpSettings();
      expect(
        tester
            .widget<SwitchListTile>(
              find.byKey(const ValueKey('settings-sound')),
            )
            .value,
        isFalse,
      );
      expect(
        tester
            .widget<SwitchListTile>(
              find.byKey(const ValueKey('settings-reduced-motion')),
            )
            .value,
        isTrue,
      );
      expect(tester.takeException(), isNull);
    },
  );
}
