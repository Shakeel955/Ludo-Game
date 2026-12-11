// Synthesises the game's original sound effects and music loop as
// 16-bit mono WAV files. Usage: node tool/make_audio.mjs assets/audio
import {writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';

const RATE = 22050;
const out = process.argv[2];
mkdirSync(out, {recursive: true});

function wav(name, samples) {
  const data = Buffer.alloc(samples.length * 2);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.89 / peak : 1;
  samples.forEach((s, i) =>
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  writeFileSync(join(out, name), Buffer.concat([h, data]));
}

let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const buf = sec => new Float64Array(Math.round(sec * RATE));
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));

// A bright wooden "tock": filtered noise burst plus a short pitched body.
function tock(b, at, pitch, vol, decay = 0.035) {
  const start = Math.round(at * RATE);
  let lp = 0;
  for (let i = 0; i < 0.12 * RATE && start + i < b.length; i++) {
    const t = i / RATE;
    lp += 0.35 * (rnd() - lp);
    const body = Math.sin(2 * Math.PI * pitch * t) * 0.8 +
      Math.sin(2 * Math.PI * pitch * 2.76 * t) * 0.25;
    b[start + i] += vol * env(t, 0.001, decay) * (0.55 * lp + body);
  }
}

function bell(b, at, freq, vol, decay = 0.6) {
  const start = Math.round(at * RATE);
  for (let i = 0; start + i < b.length; i++) {
    const t = i / RATE;
    const e = env(t, 0.004, decay);
    if (e < 0.0005 && t > 0.01) break;
    b[start + i] += vol * e * (Math.sin(2 * Math.PI * freq * t) +
      0.35 * Math.sin(2 * Math.PI * freq * 2 * t) +
      0.12 * Math.sin(2 * Math.PI * freq * 3.01 * t));
  }
}

// A short plastic "click": a bright resonant ping with a noise edge.
function click(b, at, pitch, vol) {
  const start = Math.round(at * RATE);
  let hp = 0, prev = 0;
  for (let i = 0; i < 0.05 * RATE && start + i < b.length; i++) {
    const t = i / RATE;
    const n = rnd();
    hp = 0.6 * (hp + n - prev);
    prev = n;
    b[start + i] += vol * env(t, 0.0003, 0.008) *
      (0.6 * hp + Math.sin(2 * Math.PI * pitch * t) * 0.7 +
        Math.sin(2 * Math.PI * pitch * 1.52 * t) * 0.3);
  }
}

// Dice: shaken in the hand (a quick dense rattle), then thrown onto the
// board — three bounces, each a soft board knock plus a plastic click,
// closer and quieter each time — and a final settle.
{
  const b = buf(0.75);
  let t = 0;
  for (let k = 0; k < 11; k++) {
    click(b, t, 2600 + 1400 * Math.abs(rnd()), 0.38 + 0.2 * Math.abs(rnd()));
    t += 0.016 + 0.012 * Math.abs(rnd());
  }
  t += 0.07;
  const gaps = [0.12, 0.085, 0.06, 0.045];
  gaps.forEach((gap, k) => {
    const vol = 1 - k * 0.22;
    tock(b, t, 260 + 40 * k, 0.9 * vol, 0.03);
    click(b, t + 0.002, 3000 + 600 * Math.abs(rnd()), 0.75 * vol);
    click(b, t + 0.018, 2200 + 800 * Math.abs(rnd()), 0.35 * vol);
    t += gap;
  });
  click(b, t, 2400, 0.25);
  wav('dice.wav', b);
}

// Token step: one crisp, light wooden "tuk" — played once per square.
{
  const b = buf(0.09);
  tock(b, 0, 980, 0.9, 0.016);
  click(b, 0, 3200, 0.18);
  wav('move.wav', b);
}

// Capture: a hard "smack" as the goti is hit, then the beaten goti
// racing home — a quick run of falling tick-steps over a downward zip —
// and a soft landing pop in its yard.
{
  const b = buf(0.95);
  // Impact: two stacked bright hits plus a noise crack and a low punch.
  tock(b, 0, 1500, 1.2, 0.018);
  tock(b, 0.004, 820, 1.0, 0.03);
  let lp = 0;
  for (let i = 0; i < 0.06 * RATE; i++) {
    const t = i / RATE;
    lp += 0.7 * (rnd() - lp);
    b[i] += 0.9 * env(t, 0.0005, 0.012) * lp;
  }
  for (let i = 0; i < 0.18 * RATE; i++) {
    const t = i / RATE;
    const f = 180 * Math.exp(-t * 18) + 60;
    b[i] += 1.0 * env(t, 0.001, 0.06) * Math.sin(2 * Math.PI * f * t);
  }
  // Run home: a falling pitched zip with fast tick-steps riding on it.
  const runAt = 0.12, runLen = 0.5;
  let phase = 0;
  for (let i = 0; i < runLen * RATE; i++) {
    const t = i / RATE, u = t / runLen;
    const f = 1700 * Math.pow(0.18, u);
    phase += 2 * Math.PI * f / RATE;
    const e = Math.sin(Math.PI * Math.min(1, u * 1.05)) * (1 - 0.4 * u);
    b[Math.round(runAt * RATE) + i] += 0.28 * e * Math.sin(phase);
  }
  for (let k = 0; k < 9; k++) {
    const u = k / 9;
    tock(b, runAt + u * runLen * 0.92, 1300 * Math.pow(0.4, u), 0.45 - u * 0.25, 0.015);
  }
  // Landing pop in the yard.
  tock(b, runAt + runLen + 0.02, 420, 0.8, 0.05);
  wav('capture.wav', b);
}

// Token home: a rising two-note chime.
{
  const b = buf(0.9);
  bell(b, 0, 784, 0.8, 0.35);
  bell(b, 0.12, 1175, 0.9, 0.45);
  wav('home.wav', b);
}

// Win: a bright major arpeggio with a held top.
{
  const b = buf(2.2);
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(b, i * 0.13, f, 0.8, 0.5));
  [523.25, 659.25, 783.99, 1046.5].forEach(f => bell(b, 0.62, f, 0.5, 0.9));
  wav('win.wav', b);
}

// Music: a calm 16-bar loop (I–vi–IV–V in D) of soft pads and a plucked
// melody, faded so the loop seam is inaudible. Played quietly.
{
  const bpm = 84, beat = 60 / bpm, bars = 8, sec = bars * 4 * beat;
  const b = buf(sec);
  const D = 293.66, ratio = s => D * Math.pow(2, s / 12);
  const chords = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
  for (let bar = 0; bar < bars; bar++) {
    const chord = chords[bar % 4];
    const start = Math.round(bar * 4 * beat * RATE);
    const len = Math.round(4 * beat * RATE);
    for (const st of chord) {
      const f = ratio(st - 12);
      for (let i = 0; i < len; i++) {
        const t = i / RATE;
        const e = Math.min(1, t / 0.4) * Math.min(1, (4 * beat - t) / 0.5);
        b[start + i] += 0.12 * e * (Math.sin(2 * Math.PI * f * t) +
          0.3 * Math.sin(2 * Math.PI * f * 2.003 * t));
      }
    }
    // Bass on beats 1 and 3.
    for (const at of [0, 2]) {
      const bs = start + Math.round(at * beat * RATE);
      const f = ratio(chord[0] - 24);
      for (let i = 0; i < 1.6 * beat * RATE && bs + i < b.length; i++) {
        const t = i / RATE;
        b[bs + i] += 0.22 * env(t, 0.01, 0.5) * Math.sin(2 * Math.PI * f * t);
      }
    }
    // Pentatonic pluck melody: a fixed, gentle pattern per bar.
    const pent = [0, 2, 4, 7, 9, 12];
    const pattern = [[0, 2], [1, 4], [2.5, 3], [3, 1]];
    for (const [at, idx] of pattern) {
      const note = pent[(idx + bar) % pent.length];
      bell(b, bar * 4 * beat + at * beat, ratio(note), 0.18, 0.35);
    }
  }
  wav('music.wav', b);
}
console.log('ok');
