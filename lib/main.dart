import 'package:material_ui/material_ui.dart';

import 'app/ludo_app.dart';
import 'services/account_gateway.dart';
import 'services/deep_link_source.dart';
import 'services/game_audio.dart';
import 'services/game_feedback.dart';
import 'services/result_ads.dart';
export 'app/ludo_app.dart' show MainApp;

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  GameFeedback.defaultAudio = PlayerAudio.instance;
  final accounts = await SupabaseAccounts.fromEnvironment();
  runApp(
    MainApp(
      accounts: accounts,
      deepLinks: AppLinksSource(),
      resultAds: CappedResultAds(provider: GoogleTestInterstitial()),
    ),
  );
}
