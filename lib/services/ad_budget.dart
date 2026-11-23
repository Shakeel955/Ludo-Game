import 'dart:convert';

/// Placement policy only: no SDK, clock, gameplay mutation or network access.
class AdBudget {
  AdBudget({
    this.completedSinceAd = 0,
    this.lastShown,
    Iterable<String> receipts = const [],
  }) : receipts = List.of(receipts);
  int completedSinceAd;
  DateTime? lastShown;
  final List<String> receipts;
  void complete(String matchId) {
    if (matchId.isEmpty || matchId.length > 128) {
      throw ArgumentError('Invalid match receipt');
    }
    if (receipts.contains(matchId)) return;
    receipts.add(matchId);
    if (receipts.length > 128) receipts.removeAt(0);
    completedSinceAd++;
  }

  bool eligible(DateTime now, {required bool explicitResultExit}) =>
      explicitResultExit &&
      completedSinceAd >= 2 &&
      (lastShown == null ||
          now.difference(lastShown!) >= const Duration(minutes: 5));
  void shown(DateTime now) {
    if (!eligible(now, explicitResultExit: true)) {
      throw StateError('Ad cap exceeded');
    }
    completedSinceAd = 0;
    lastShown = now.toUtc();
  }

  String encode() => jsonEncode({
    'schema': 1,
    'completed': completedSinceAd,
    'lastShown': lastShown?.toUtc().toIso8601String(),
    'receipts': receipts,
  });
  factory AdBudget.decode(String source) {
    final data = jsonDecode(source) as Map;
    final count = data['completed'];
    final ids = (data['receipts'] as List).cast<String>();
    if (data['schema'] != 1 ||
        count is! int ||
        count < 0 ||
        count > 1000000 ||
        ids.length > 128 ||
        ids.toSet().length != ids.length ||
        ids.any((id) => id.isEmpty || id.length > 128)) {
      throw const FormatException('Invalid ad budget');
    }
    return AdBudget(
      completedSinceAd: count,
      receipts: ids,
      lastShown: data['lastShown'] == null
          ? null
          : DateTime.parse(data['lastShown'] as String),
    );
  }
}
