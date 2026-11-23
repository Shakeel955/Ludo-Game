import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

globalThis.self = globalThis;
await import('../../supabase/functions/_shared/engine.js');
const cases = JSON.parse(await readFile(new URL('./rules-fixtures.json', import.meta.url), 'utf8'));
test('Compiled server authority exactly matches Dart transition fixtures', () => {
  for (const fixture of cases) {
    const actual = JSON.parse(globalThis.ludoCommand(JSON.stringify(fixture.input)));
    assert.deepEqual(actual, fixture.expected, fixture.input.action);
  }
});
test('Wrong actors, stale versions and client-invalid dice are rejected', () => {
  const input = cases[0].input;
  for (const [change, code] of [
    [{ actor: 'green' }, 'NOT_YOUR_TURN'],
    [{ expectedVersion: 999 }, 'STALE_VERSION'],
    [{ value: 7 }, 'INVALID_DIE'],
  ]) {
    assert.deepEqual(JSON.parse(globalThis.ludoCommand(JSON.stringify({ ...input, ...change }))), { ok: false, code });
  }
});
