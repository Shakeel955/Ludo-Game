export function secureIndex(bound: number) {
  if (!Number.isInteger(bound) || bound < 1 || bound > 0x100000000) throw Error('Invalid bound');
  const limit = Math.floor(0x100000000 / bound) * bound;
  const bytes = new Uint32Array(1);
  do { crypto.getRandomValues(bytes); } while (bytes[0] >= limit);
  return bytes[0] % bound;
}
export function roomCode() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({length:6},() => alphabet[secureIndex(alphabet.length)]).join('');
}
