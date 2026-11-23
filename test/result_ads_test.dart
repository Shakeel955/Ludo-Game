import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/services/ad_budget.dart';
import 'package:ludo_mobile/services/local_match_store.dart';
import 'package:ludo_mobile/services/result_ads.dart';

class AdStorage implements SnapshotBackend {
  String? value;
  bool fail = false;
  @override
  Future<String?> read(String key) async => value;
  @override
  Future<void> write(String key, String value) async {
    if (fail) throw StateError('storage');
    this.value = value;
  }

  @override
  Future<void> remove(String key) async {
    value = null;
  }
}

class AdFixture implements InterstitialProvider {
  int prepares = 0, shows = 0;
  bool available = false;
  @override
  bool get ready => available;
  @override
  Future<void> prepare() async {
    prepares++;
  }

  @override
  Future<void> show() async {
    shows++;
  }

  @override
  void dispose() {}
}

void main() {
  test('Completion alone never presents an ad; unavailable explicit exit continues immediately', () async {
    final provider = AdFixture(), storage = AdStorage();
    final ads = CappedResultAds(provider: provider, backend: storage);
    await ads.complete('first');
    await ads.complete('second');
    expect(provider.shows, 0);
    expect(provider.prepares, 1);
    await ads.exitResults();
    expect(provider.shows, 0);
    provider.available = true;
    await ads.exitResults();
    expect(provider.shows, 1);
    await ads.exitResults();
    expect(provider.shows, 1);
    expect(AdBudget.decode(storage.value!).completedSinceAd, 0);
    ads.dispose();
  });
  test(
    'Storage failure or corrupt budget cannot bypass frequency caps',
    () async {
      final provider = AdFixture()..available = true;
      final storage = AdStorage()..value = 'corrupt';
      final ads = CappedResultAds(
        provider: provider,
        backend: storage,
        now: () => DateTime.utc(2026, 11, 21),
      );
      await ads.complete('a');
      await ads.complete('b');
      await ads.exitResults();
      expect(provider.shows, 0);
      storage.fail = true;
      await ads.complete('c');
      await ads.exitResults();
      expect(provider.shows, 0);
      ads.dispose();
    },
  );
}
