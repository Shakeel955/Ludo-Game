import 'dart:math' as math;
import 'dart:typed_data';

import 'package:image/image.dart' as img;

class ProfilePhoto {
  const ProfilePhoto(this.original, this.thumbnail);
  final Uint8List original;
  final Uint8List thumbnail;
}

/// The same sanitizer can run in a client isolate and in the server bundle.
/// Never trust a filename or MIME supplied by a client.
abstract final class ProfilePhotos {
  static const maxBytes = 2 * 1024 * 1024;
  static ProfilePhoto prepare(Uint8List bytes) {
    if (bytes.isEmpty || bytes.length > maxBytes) {
      throw const FormatException('Choose a photo up to 2 MB.');
    }
    final decoder = img.findDecoderForData(bytes);
    if (decoder is! img.JpegDecoder &&
        decoder is! img.PngDecoder &&
        decoder is! img.WebPDecoder) {
      throw const FormatException('Choose a JPEG, PNG or WebP photo.');
    }
    final info = decoder!.startDecode(bytes);
    // Bound allocation before decoding untrusted compressed images.
    if (info == null ||
        info.width < 1 ||
        info.height < 1 ||
        info.width * info.height > 24000000) {
      throw const FormatException('This photo could not be processed.');
    }
    final decoded = decoder.decodeFrame(0);
    if (decoded == null) {
      throw const FormatException('This photo could not be processed.');
    }
    final oriented = img.bakeOrientation(decoded);
    // Start from pixels only: no EXIF/GPS, comments, text or ICC metadata survives.
    final clean = img.Image(
      width: oriented.width,
      height: oriented.height,
      numChannels: 3,
    )..clear(img.ColorRgb8(255, 255, 255));
    img.compositeImage(clean, oriented);
    final side = math.min(clean.width, clean.height);
    final square = img.copyCrop(
      clean,
      x: (clean.width - side) ~/ 2,
      y: (clean.height - side) ~/ 2,
      width: side,
      height: side,
    );
    final thumbnail = img.encodeJpg(
      img.copyResize(
        square,
        width: 256,
        height: 256,
        interpolation: img.Interpolation.average,
      ),
      quality: 85,
    );
    // Recompression can be larger than the input. Keep private originals bounded.
    var original = img.encodeJpg(clean, quality: 85);
    if (original.length > maxBytes) {
      final scale = math.sqrt(maxBytes / original.length) * .9;
      original = img.encodeJpg(
        img.copyResize(
          clean,
          width: math.max(1, (clean.width * scale).floor()),
          height: math.max(1, (clean.height * scale).floor()),
        ),
        quality: 80,
      );
    }
    if (original.length > maxBytes) {
      throw const FormatException(
        'This photo could not be processed within 2 MB.',
      );
    }
    return ProfilePhoto(original, thumbnail);
  }
}

String? validateUsername(String? value) {
  final name = value?.trim() ?? '';
  if (name.runes.length < 3 ||
      name.runes.length > 24 ||
      RegExp(r'[\x00-\x1f\x7f]').hasMatch(name)) {
    return 'Use a username of 3–24 characters.';
  }
  return null;
}
