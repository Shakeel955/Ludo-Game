import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
globalThis.self = globalThis;
await import('../../supabase/functions/_shared/photos.js');

test('Server sanitizer independently rejects malformed/oversized photos', () => {
  assert.equal(JSON.parse(globalThis.ludoPhoto('bad')).ok,false);
  assert.equal(JSON.parse(globalThis.ludoPhoto('A'.repeat(2800001))).ok,false);
  assert.equal(JSON.parse(globalThis.ludoPhoto(Buffer.from('not-a-photo').toString('base64'))).ok,false);
});
test('Server sanitizer exactly matches Dart metadata-stripping and square-crop fixture', async () => {
  const fixture = JSON.parse(await readFile(new URL('./photo-fixture.json',import.meta.url),'utf8'));
  const result = JSON.parse(globalThis.ludoPhoto(fixture.input));
  assert.deepEqual(result,fixture.expected);
  assert.equal(result.ok,true);
  for (const key of ['original','thumbnail']) {
    const bytes = Buffer.from(result[key], 'base64');
    assert.equal(bytes[0],0xff); assert.equal(bytes[1],0xd8);
    assert.ok(bytes.length <= 2097152);
  }
});
