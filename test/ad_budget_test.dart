import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/services/ad_budget.dart';

void main() {
  final now = DateTime.utc(2026, 11, 21, 12);
  test('No launch, board, mode, reconnect or non-explicit exit ad; first eligibility requires two completed matches', () {
    final budget = AdBudget();
    expect(budget.eligible(now, explicitResultExit: true), isFalse);
    budget.complete('first');
    expect(budget.eligible(now, explicitResultExit: true), isFalse);
    budget.complete('second');
    expect(budget.eligible(now, explicitResultExit: false), isFalse);
    expect(budget.eligible(now, explicitResultExit: true), isTrue);
  });
  test('Both match-count and five-minute caps apply at the exact boundary', () {
    final budget = AdBudget()
      ..complete('a')
      ..complete('b');
    budget.shown(now);
    budget.complete('c');
    budget.complete('d');
    expect(
      budget.eligible(
        now.add(const Duration(minutes: 5) - Duration(milliseconds: 1)),
        explicitResultExit: true,
      ),
      isFalse,
    );
    expect(
      budget.eligible(
        now.add(const Duration(minutes: 5)),
        explicitResultExit: true,
      ),
      isTrue,
    );
    budget.shown(now.add(const Duration(minutes: 5)));
    budget.complete('e');
    expect(
      budget.eligible(
        now.add(const Duration(hours: 1)),
        explicitResultExit: true,
      ),
      isFalse,
    );
  });
  test('Retries do not count another match, budget survives restart, clock rollback cannot shorten cap', () {
    final budget = AdBudget()
      ..complete('a')
      ..complete('a')
      ..complete('b');
    expect(budget.completedSinceAd, 2);
    budget.shown(now);
    final restored = AdBudget.decode(budget.encode())
      ..complete('c')
      ..complete('d');
    expect(
      restored.eligible(
        now.subtract(const Duration(days: 1)),
        explicitResultExit: true,
      ),
      isFalse,
    );
    expect(
      restored.eligible(
        now.add(const Duration(minutes: 5)),
        explicitResultExit: true,
      ),
      isTrue,
    );
  });
  test('Corrupt counters and unsupported schema are rejected rather than authorizing an ad', () {
    for (final source in [
      '{}',
      '{"schema":9,"completed":2,"receipts":[]}',
      '{"schema":1,"completed":-1,"receipts":[]}',
      '{"schema":1,"completed":2,"receipts":["duplicate","duplicate"]}',
    ]) {
      expect(() => AdBudget.decode(source), throwsA(anything));
    }
  });
}
