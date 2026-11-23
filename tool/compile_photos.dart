import 'dart:convert';
import 'dart:js_interop';

import 'package:ludo_mobile/services/profile_photo.dart';

@JS('globalThis.ludoPhoto')
external set sanitizer(JSFunction function);

String sanitize(String encoded) {
  try {
    if (encoded.length > 2800000) throw const FormatException();
    final result = ProfilePhotos.prepare(base64Decode(encoded));
    return jsonEncode({
      'ok': true,
      'original': base64Encode(result.original),
      'thumbnail': base64Encode(result.thumbnail),
    });
  } catch (_) {
    return jsonEncode({'ok': false});
  }
}

void main() {
  sanitizer = ((JSString input) => sanitize(input.toDart).toJS).toJS;
}
