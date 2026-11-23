import 'dart:convert';
import 'dart:io';

import 'package:image/image.dart' as img;
import 'package:ludo_mobile/services/profile_photo.dart';

void main() {
  final image = img.Image(width: 24, height: 12)
    ..clear(img.ColorRgb8(40, 100, 180))
    ..textData = {'Location': 'fixture-private-metadata'};
  final png = img.encodePng(image);
  final clean = ProfilePhotos.prepare(png);
  File('server/test/photo-fixture.json').writeAsStringSync(
    jsonEncode({
      'input': base64Encode(png),
      'expected': {
        'ok': true,
        'original': base64Encode(clean.original),
        'thumbnail': base64Encode(clean.thumbnail),
      },
    }),
  );
}
