import 'package:material_ui/material_ui.dart';

import 'app/ludo_app.dart';
import 'services/account_gateway.dart';
import 'services/result_ads.dart';
export 'app/ludo_app.dart' show MainApp;

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final accounts = await SupabaseAccounts.fromEnvironment();
  runApp(
    MainApp(
      accounts: accounts,
      resultAds: CappedResultAds(provider: GoogleTestInterstitial()),
    ),
  );
}
