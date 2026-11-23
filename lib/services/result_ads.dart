import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

import 'ad_budget.dart';
import 'local_match_store.dart';

abstract class ResultAds {
  Future<void> complete(String matchId);
  Future<void> exitResults();
  void dispose();
}

abstract class InterstitialProvider {
  bool get ready;
  Future<void> prepare();
  Future<void> show();
  void dispose();
}

class CappedResultAds implements ResultAds {
  CappedResultAds({
    required this.provider,
    SnapshotBackend? backend,
    DateTime Function()? now,
  }) : backend = backend ?? PreferencesBackend(),
       now = now ?? DateTime.now;
  final InterstitialProvider provider;
  final SnapshotBackend backend;
  final DateTime Function() now;
  static const key = 'ludo.resultAdBudget.v1';
  AdBudget budget = AdBudget();
  Future<void>? _loading;
  Future<void> _writes = Future.value();
  bool _available = true, _showing = false, _disposed = false;
  Future<void> _load() => _loading ??= () async {
    try {
      final raw = await backend.read(key);
      if (raw != null) {
        try {
          budget = AdBudget.decode(raw);
        } catch (_) {
          budget = AdBudget(lastShown: now());
        }
      }
    } catch (_) {
      _available = false;
    }
  }();
  @override
  Future<void> complete(String matchId) {
    _writes = _writes.then((_) async {
      await _load();
      if (!_available || _disposed) return;
      budget.complete(matchId);
      try {
        await backend.write(key, budget.encode());
      } catch (_) {
        _available = false;
        return;
      }
      if (budget.eligible(now(), explicitResultExit: true)) {
        unawaited(provider.prepare().catchError((_) {}));
      }
    });
    return _writes;
  }

  @override
  Future<void> exitResults() async {
    await _writes;
    await _load();
    if (_disposed ||
        !_available ||
        _showing ||
        !provider.ready ||
        !budget.eligible(now(), explicitResultExit: true)) {
      return;
    }
    _showing = true;
    try {
      // Persist the cap before presentation; an app crash must not show another ad.
      budget.shown(now());
      await backend.write(key, budget.encode());
      await provider.show();
    } catch (_) {
      /* A failed/unavailable ad never blocks navigation. */
    } finally {
      _showing = false;
    }
  }

  @override
  void dispose() {
    _disposed = true;
    provider.dispose();
  }
}

/// Official sample units only. Release serving needs separately approved policy.
class GoogleTestInterstitial implements InterstitialProvider {
  InterstitialAd? _ad;
  bool _loading = false, _disposed = false;
  @override
  bool get ready => _ad != null && !_disposed;
  @override
  Future<void> prepare() async {
    if (_loading ||
        ready ||
        _disposed ||
        kReleaseMode ||
        kIsWeb ||
        ![
          TargetPlatform.android,
          TargetPlatform.iOS,
        ].contains(defaultTargetPlatform)) {
      return;
    }
    _loading = true;
    try {
      await MobileAds.instance.initialize().timeout(const Duration(seconds: 5));
      await InterstitialAd.load(
        adUnitId: defaultTargetPlatform == TargetPlatform.android
            ? 'ca-app-pub-3940256099942544/1033173712'
            : 'ca-app-pub-3940256099942544/4411468910',
        request: const AdRequest(nonPersonalizedAds: true),
        adLoadCallback: InterstitialAdLoadCallback(
          onAdLoaded: (ad) {
            _loading = false;
            if (_disposed) {
              ad.dispose();
            } else {
              _ad = ad;
            }
          },
          onAdFailedToLoad: (_) {
            _loading = false;
          },
        ),
      );
    } catch (_) {
      _loading = false;
    }
  }

  @override
  Future<void> show() async {
    final ad = _ad;
    _ad = null;
    if (ad == null || _disposed) return;
    final closed = Completer<void>();
    void finish() {
      ad.dispose();
      if (!closed.isCompleted) closed.complete();
    }

    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (_) => finish(),
      onAdFailedToShowFullScreenContent: (_, _) => finish(),
    );
    try {
      await ad.show();
      await closed.future;
    } catch (_) {
      finish();
    }
  }

  @override
  void dispose() {
    _disposed = true;
    _ad?.dispose();
    _ad = null;
  }
}
