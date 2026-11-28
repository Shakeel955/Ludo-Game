import 'package:app_links/app_links.dart';

/// AT-05: source of incoming invite links. The app listens to [links]
/// for links that arrive while it is running and checks [initialLink]
/// for the link that cold-started it.
///
/// Production uses [AppLinksSource]; tests inject a fake. `MainApp`
/// only listens when a source is provided (see `main.dart`), so widget
/// tests that do not pass one never touch the platform plugin.
abstract class DeepLinkSource {
  Stream<Uri> get links;
  Future<Uri?> initialLink();
}

class AppLinksSource implements DeepLinkSource {
  AppLinksSource([AppLinks? appLinks]) : _appLinks = appLinks ?? AppLinks();

  final AppLinks _appLinks;

  @override
  Stream<Uri> get links => _appLinks.uriLinkStream;

  @override
  Future<Uri?> initialLink() async {
    try {
      return await _appLinks.getInitialLink();
    } catch (_) {
      // No platform plugin (e.g. desktop/test) or no initial link.
      return null;
    }
  }
}
