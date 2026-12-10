import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:image/image.dart' as img;
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/features/profile/profile_screen.dart';
import 'package:ludo_mobile/services/profile_gateway.dart';
import 'package:ludo_mobile/services/profile_photo.dart';

import 'offline_flow_test.dart' show tap;

class ProfilesFixture implements ProfileGateway {
  PlayerProfile profile = const PlayerProfile(username: 'Shakeel');
  int writes = 0;
  bool fail = false;
  @override
  Future<PlayerProfile> load() async => profile;
  @override
  Future<PlayerProfile> save(
    String username, {
    ProfilePhoto? photo,
    bool removePhoto = false,
  }) async {
    writes++;
    if (fail) throw StateError('private-service-details');
    profile = PlayerProfile(
      username: username.trim(),
      photoPending: photo != null,
    );
    return profile;
  }
}

void main() {
  test('Username policy accepts 3–24 Unicode characters and rejects control characters', () {
    expect(validateUsername('  Ali  '), isNull);
    expect(validateUsername('شکیل'), isNull);
    expect(validateUsername('a' * 24), isNull);
    for (final name in ['', 'ab', 'a' * 25, 'Ali\nRaaj']) {
      expect(validateUsername(name), isNotNull);
    }
  });
  test('Photo policy detects contents, strips metadata and center-crops a square thumbnail', () {
    final source = img.Image(width: 40, height: 20)
      ..clear(img.ColorRgb8(200, 0, 0))
      ..textData = {'Location': 'private-location'};
    final photo = ProfilePhotos.prepare(img.encodePng(source));
    final thumb = img.decodeJpg(photo.thumbnail)!;
    final original = img.decodeJpg(photo.original)!;
    expect([thumb.width, thumb.height], [256, 256]);
    expect([original.width, original.height], [40, 20]);
    expect(original.exif.imageIfd.values, isEmpty);
    expect(original.textData, isNull);
    expect(original.iccProfile, isNull);
    expect(photo.original.length, lessThanOrEqualTo(ProfilePhotos.maxBytes));
    final gif = img.encodeGif(source);
    expect(() => ProfilePhotos.prepare(gif), throwsFormatException);
    expect(
      () => ProfilePhotos.prepare(Uint8List.fromList([1, 2, 3])),
      throwsFormatException,
    );
    expect(
      () => ProfilePhotos.prepare(Uint8List(ProfilePhotos.maxBytes + 1)),
      throwsFormatException,
    );
  });
  test('JPEG orientation is applied before metadata is removed', () {
    final source = img.Image(width: 40, height: 20)
      ..clear(img.ColorRgb8(0, 0, 200));
    source.exif.imageIfd.orientation = 6;
    final photo = ProfilePhotos.prepare(img.encodeJpg(source));
    final result = img.decodeJpg(photo.original)!;
    expect([result.width, result.height], [20, 40]);
    expect(result.exif.imageIfd.hasOrientation, isFalse);
  });
  testWidgets(
    'Profile fallback, validation, failed-save retry and optional photo are usable at 360px',
    (tester) async {
      tester.view.physicalSize = const Size(360, 640);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final profiles = ProfilesFixture();
      await tester.pumpWidget(
        MaterialApp(home: ProfileScreen(profiles: profiles)),
      );
      await tester.pumpAndSettle();
      expect(find.text('SH'), findsNothing);
      expect(find.text('S'), findsOneWidget);
      await tester.enterText(
        find.byKey(const ValueKey('profile-username')),
        'ab',
      );
      await tap(tester, find.text('Save Changes'));
      expect(profiles.writes, 0);
      profiles.fail = true;
      await tester.enterText(
        find.byKey(const ValueKey('profile-username')),
        'Adeel',
      );
      await tap(tester, find.text('Save Changes'));
      expect(
        find.textContaining('Your changes are still here'),
        findsOneWidget,
      );
      expect(find.textContaining('private-service-details'), findsNothing);
      profiles.fail = false;
      await tap(tester, find.text('Save Changes'));
      expect(profiles.profile.username, 'Adeel');
      expect(find.text('Profile saved.'), findsOneWidget);
      expect(tester.takeException(), isNull);
    },
  );
  testWidgets(
    'Photo stays pending until approved and can be removed without a forced photo',
    (tester) async {
      final profiles = ProfilesFixture();
      final bytes = img.encodePng(img.Image(width: 4, height: 8));
      await tester.pumpWidget(
        MaterialApp(
          home: ProfileScreen(profiles: profiles, pickPhoto: () async => bytes),
        ),
      );
      await tester.pumpAndSettle();
      await tap(tester, find.text('Change Photo'));
      // compute uses a real worker isolate; allow it to complete outside the
      // fake clock. Poll rather than sleep a fixed time: under a loaded,
      // parallel test run the isolate can take well over 300ms.
      for (
        var i = 0;
        i < 100 && find.text('Save Changes').evaluate().isEmpty;
        i++
      ) {
        await tester.runAsync(() async {
          await Future<void>.delayed(const Duration(milliseconds: 100));
        });
        await tester.pump();
      }
      await tester.pumpAndSettle();
      await tap(tester, find.text('Save Changes'));
      expect(profiles.profile.photoPending, isTrue);
      expect(find.textContaining('awaiting approval'), findsOneWidget);
      await tap(tester, find.text('Remove Photo'));
      await tap(tester, find.text('Save Changes'));
      expect(profiles.profile.photoPending, isFalse);
    },
  );
}
