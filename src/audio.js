// ✏️ All sound is generated in code (Web Audio): music, background ambience, effects and the
// little "talking" voices in dialogue. No sound files, so nothing needs licensing.
//
//   music(name)      → crossfade to a track: theme, home, city, office, inside, metro
//   ambience(name)   → background layers: city, inside, home, under, none
//   sfx(name)        → one-shot effects (see SFX below)
//   voice(who)       → one talking blip for a speaker (portrait key, 'player', 'narrator' or 'n:Name')
//
// Browsers only allow sound after the first click or key press, so everything waits for that.

const KEY = 'sagen-kolde-spor-lyd';
export const settings = { music: 0.55, sfx: 0.8, muted: false };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* ignore */ }
export function saveSettings() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* ignore */ } applySettings(); }

let ctx = null, master, musicLp, musicBus, sfxBus, ambBus, noiseBuf, pinkBuf;
let wantedTrack = null, wantedAmb = 'none', cur = null, layers = {};

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);
  musicBus = ctx.createGain(); sfxBus = ctx.createGain(); ambBus = ctx.createGain();
  musicLp = ctx.createBiquadFilter(); musicLp.type = 'lowpass'; musicLp.frequency.value = 20000; musicBus.connect(musicLp).connect(master); sfxBus.connect(master); ambBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // softer pink noise for the rain (less hiss than white noise)
  pinkBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const pd = pinkBuf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < pd.length; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
    pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
  }
  buildAmbience();
  applySettings();
  setInterval(tick, 25);
  if (wantedTrack) { const w = wantedTrack; wantedTrack = null; music(w); }
  ambience(wantedAmb, 0.1);
  return true;
}

// the first click / key press anywhere starts the sound
export function unlock() { if (init() && ctx.state === 'suspended') ctx.resume(); }
['pointerdown', 'keydown'].forEach((e) => window.addEventListener(e, unlock, true));
// a soft click on every button
window.addEventListener('click', (e) => { if (e.target.closest?.('button, .choice, .cal-cell')) sfx('click'); }, true);

function applySettings() {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(settings.muted ? 0 : 1.6, t, 0.05);
  musicBus.gain.setTargetAtTime(settings.music * 0.9, t, 0.05);
  sfxBus.gain.setTargetAtTime(settings.sfx, t, 0.05);
  ambBus.gain.setTargetAtTime(settings.sfx * 0.9, t, 0.05);
}
export function toggleMute() { settings.muted = !settings.muted; saveSettings(); return settings.muted; }

// ================= instruments =================
function env(g, t, peak, a, decay, end = 0.0001) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(end, t + a + decay);
}
function osc(type, f, t, stop, dest) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
  o.connect(dest); o.start(t); o.stop(stop); return o;
}
function lp(freq, dest, q = 0.7) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q; f.connect(dest); return f; }
function gainTo(dest) { const g = ctx.createGain(); g.connect(dest); return g; }
function noise(t, dur, dest) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur); return s; }

const INST = {
  // soft electric piano
  keys(m, t, dur, dest, v = 1) {
    const g = gainTo(lp(2600, dest)); env(g, t, 0.11 * v, 0.006, 1.5);
    osc('sine', mtof(m), t, t + 1.7, g);
    const g2 = gainTo(g); g2.gain.value = 0.22; osc('sine', mtof(m) * 2, t, t + 1.7, g2);
  },
  // plucked string / chiptune-ish pizzicato
  pluck(m, t, dur, dest, v = 1) {
    const f = lp(2400, dest, 2); f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(380, t + 0.25);
    const g = gainTo(f); env(g, t, 0.07 * v, 0.004, 0.42);
    osc('square', mtof(m), t, t + 0.5, g);
  },
  // glockenspiel / sleigh-bell sparkle
  bell(m, t, dur, dest, v = 1) {
    const f = mtof(m);
    [[1, 0.075, 1.8], [2.76, 0.028, 0.7], [5.4, 0.012, 0.3]].forEach(([r, a, d]) => {
      const g = gainTo(dest); env(g, t, a * v, 0.003, d); osc('sine', f * r, t, t + d + 0.1, g);
    });
  },
  // warm bass
  bass(m, t, dur, dest, v = 1) {
    const g = gainTo(lp(520, dest)); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.17 * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.08 * v, t + 0.2);
    g.gain.setValueAtTime(0.08 * v, t + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.85 + 0.08);
    osc('triangle', mtof(m), t, t + dur + 0.1, g); osc('sine', mtof(m - 12), t, t + dur + 0.1, g);
  },
  // sustained pad, one chord per bar
  pad(notes, t, dur, dest, v = 1) {
    const f = lp(820, dest);
    const g = gainTo(f); g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.03 * v, t + Math.min(0.9, dur / 3));
    g.gain.setValueAtTime(0.03 * v, t + dur - 0.2); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
    for (const m of notes) for (const det of [-7, 7]) { const o = osc('sawtooth', mtof(m), t, t + dur + 0.7, g); o.detune.value = det; }
  },
  // melody voice with a little vibrato
  lead(m, t, dur, dest, v = 1) {
    const g = gainTo(lp(1800, dest)); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06 * v, t + 0.04); g.gain.setValueAtTime(0.06 * v, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);
    const o = osc('triangle', mtof(m), t, t + dur + 0.2, g);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5; lg.gain.value = 9; lfo.connect(lg).connect(o.detune); lfo.start(t); lfo.stop(t + dur + 0.2);
  },
  hat(t, dest, v = 1) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; f.connect(dest); const g = gainTo(f); env(g, t, 0.022 * v, 0.002, 0.05); g.disconnect(); g.connect(f); noise(t, 0.08, g); },
  rim(t, dest, v = 1) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 2; f.connect(dest); const g = gainTo(f); env(g, t, 0.07 * v, 0.002, 0.07); noise(t, 0.1, g); },
  kick(t, dest, v = 1) { const g = gainTo(dest); env(g, t, 0.22 * v, 0.004, 0.28); const o = osc('sine', 110, t, t + 0.35, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.16); },
};

// ================= the tracks =================
// chords: one per bar (8 eighth-note steps). bass pattern: r root, f fifth, o octave, . rest.
// arp: digits = index into the chord's notes. melody: per bar a list of [step, midi note, length in steps].
const C = (root, notes) => ({ root, notes });
const TRACKS = {
  // main menu: Christmas noir – a bell melody over minor chords
  theme: {
    bpm: 70, chords: [C(45, [57, 60, 64, 69]), C(41, [57, 60, 65, 69]), C(38, [57, 62, 65, 69]), C(40, [56, 59, 64, 68])],
    pad: 1, bass: 'r...f...', arp: '0.1.2.1.', arpInst: 'keys', arpVel: 0.6,
    melInst: 'bell', melody: [
      [[0, 76, 2], [2, 74, 2], [4, 72, 3], [7, 71, 1]], [[0, 69, 4], [4, 72, 2], [6, 69, 2]],
      [[0, 77, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2]], [[0, 71, 4], [4, 68, 4]],
      [[0, 76, 2], [2, 74, 2], [4, 72, 3], [7, 71, 1]], [[0, 69, 4], [4, 72, 2], [6, 76, 2]],
      [[0, 77, 2], [2, 81, 2], [4, 79, 2], [6, 77, 2]], [[0, 76, 6]],
    ],
  },
  // her flat in the morning: warm and calm
  home: {
    bpm: 84, chords: [C(48, [60, 64, 67, 71]), C(45, [60, 64, 67, 69]), C(41, [60, 65, 69, 72]), C(43, [59, 62, 67, 71])],
    pad: 0.6, bass: 'r..r.f..', arp: '0.2.1.3.', arpInst: 'keys', arpVel: 0.7, hat: '..x...x.', sparkle: 0.3,
    melInst: 'keys', melVel: 0.8, melody: [[[0, 76, 3], [3, 79, 1], [4, 76, 4]], [[0, 72, 4], [4, 76, 4]], [[0, 77, 3], [3, 76, 1], [4, 72, 4]], [[0, 74, 8]]],
  },
  // the streets at night: slow lo-fi noir
  city: {
    bpm: 76, chords: [C(38, [62, 65, 69, 72]), C(46, [62, 65, 70, 74]), C(43, [62, 67, 70, 74]), C(45, [61, 64, 69, 73])],
    pad: 1, bass: 'r..f.o.f', arp: '0..2.1..', arpInst: 'keys', arpVel: 0.55, kick: 'x.....x.', rim: '..x...x.', hat: 'x.xxx.x.', sparkle: 0.15,
  },
  // Rigspolitiet: busy pizzicato, the investigation theme
  office: {
    bpm: 96, chords: [C(40, [64, 67, 71]), C(48, [64, 67, 72]), C(45, [64, 69, 72]), C(47, [63, 66, 71])],
    pad: 0.5, bass: 'r.r.f.r.', arp: '0120.210', arpInst: 'pluck', arpVel: 0.8, hat: 'x.x.x.x.', rim: '....x...',
    melInst: 'lead', melVel: 0.7, melody: [[], [], [[0, 76, 2], [2, 79, 2], [4, 83, 4]], [[0, 81, 3], [3, 78, 1], [4, 75, 4]]],
  },
  // other interiors (flats, hospital, the basement): quiet and suspicious
  inside: {
    bpm: 68, chords: [C(45, [60, 64, 69]), C(45, [60, 63, 69]), C(41, [60, 65, 69]), C(40, [59, 64, 68])],
    pad: 0.9, bass: 'r.......', arp: '0...2...', arpInst: 'pluck', arpVel: 0.6, sparkle: 0.12,
    melInst: 'keys', melVel: 0.5, melody: [[[4, 76, 4]], [[4, 75, 4]], [[4, 77, 2], [6, 76, 2]], [[0, 71, 8]]],
  },
  // ✏️ Royal Arena: the concert in the hall – a pop song at 120 bpm (concert.js makes the crowd dance on the beat)
  concert: {
    bpm: 120, chords: [C(45, [69, 72, 76]), C(41, [69, 72, 77]), C(48, [67, 72, 76]), C(43, [67, 71, 74])],
    pad: 0.7, bass: 'r.ror.o.', arp: '01210121', arpInst: 'pluck', arpVel: 0.55, kick: 'x.x.x.x.', hat: '.x.x.x.x', rim: '..x...x.',
    melInst: 'lead', melVel: 1, melody: [
      [[0, 76, 2], [2, 76, 1], [3, 77, 1], [4, 76, 2], [6, 72, 2]], [[0, 72, 2], [2, 74, 2], [4, 76, 4]],
      [[0, 79, 2], [2, 79, 1], [3, 81, 1], [4, 79, 2], [6, 76, 2]], [[0, 74, 3], [3, 72, 1], [4, 71, 4]],
      [[0, 76, 2], [2, 76, 1], [3, 77, 1], [4, 76, 2], [6, 72, 2]], [[0, 72, 2], [2, 74, 2], [4, 76, 4]],
      [[0, 81, 2], [2, 79, 2], [4, 77, 2], [6, 76, 2]], [[0, 74, 2], [2, 76, 2], [4, 72, 4]],
    ],
  },
  // metro platforms and stations: a hum with a slow pulse
  // backstage at Royal Arena: hold your breath – a low drone and a slow heartbeat
  suspense: {
    bpm: 50, chords: [C(38, [50, 53, 57]), C(37, [49, 53, 56]), C(38, [50, 53, 58]), C(36, [48, 52, 55])],
    pad: 0.6, bass: 'r.......', kick: 'x.x.....', sparkle: 0.05,
  },
  // day 13: Frederiksberg Centret at Christmas – "Jingle Bells" (public domain, 1857) on bells over a bouncy shopping beat
  centret: {
    bpm: 112, chords: [C(43, [55, 59, 62, 67]), C(43, [55, 59, 62, 67]), C(43, [55, 59, 62, 67]), C(43, [55, 59, 62, 67]), C(48, [60, 64, 67, 72]), C(43, [55, 59, 62, 67]), C(45, [57, 61, 64, 69]), C(38, [54, 57, 62, 66])],
    pad: 0.45, bass: 'r.f.r.f.', arp: '0.2.1.2.', arpInst: 'pluck', arpVel: 0.4, hat: 'x.x.x.x.', rim: '..x...x.', sparkle: 0.35,
    melInst: 'bell', melVel: 0.55, melody: [
      [[0, 71, 2], [2, 71, 2], [4, 71, 4]], [[0, 71, 2], [2, 71, 2], [4, 71, 4]], [[0, 71, 2], [2, 74, 2], [4, 67, 3], [7, 69, 1]], [[0, 71, 8]],
      [[0, 72, 2], [2, 72, 2], [4, 72, 3], [7, 72, 1]], [[0, 72, 2], [2, 71, 2], [4, 71, 2], [6, 71, 1], [7, 71, 1]], [[0, 71, 2], [2, 69, 2], [4, 69, 2], [6, 71, 2]], [[0, 69, 4], [4, 74, 4]],
    ],
  },
  // day 10: the kiosk – fast, bouncy, a bit of a panic
  kiosk: {
    bpm: 128, chords: [C(41, [53, 57, 60, 64]), C(43, [55, 59, 62, 65]), C(45, [57, 60, 64, 67]), C(43, [55, 59, 62, 67])],
    pad: 0.35, bass: 'r.f.r.f.', arp: '0123210.', arpInst: 'pluck', arpVel: 0.6, rim: '..x...x.', sparkle: 0.2,
  },
  // day 9: the farm – a plucky little tune for two partners
  barn: {
    bpm: 92, chords: [C(43, [55, 59, 62, 67]), C(40, [55, 59, 64, 67]), C(36, [55, 60, 64, 67]), C(38, [54, 57, 62, 66])],
    pad: 0.5, bass: 'r...f...', arp: '0.2.1.3.', arpInst: 'pluck', arpVel: 0.55, rim: '....x...', sparkle: 0.15,
  },
  // ✏️ day 15: Bodega Kronen – a cosy, slightly wobbly old bodega waltz on keys and pluck (3/4 feel in 8 steps)
  bodega: {
    bpm: 98, chords: [C(43, [55, 59, 62, 67]), C(38, [54, 57, 62, 66]), C(43, [55, 59, 62, 67]), C(48, [55, 60, 64, 67]), C(43, [55, 59, 62, 67]), C(45, [57, 60, 64, 69]), C(38, [54, 57, 60, 66]), C(43, [55, 59, 62, 67])],
    pad: 0.35, bass: 'r..f..f.', arp: '.12.12..', arpInst: 'pluck', arpVel: 0.45, rim: '...x..x.', sparkle: 0.1,
    melInst: 'keys', melVel: 0.55, melody: [
      [[0, 74, 3], [3, 71, 3], [6, 74, 2]], [[0, 72, 3], [3, 69, 3], [6, 66, 2]], [[0, 67, 3], [3, 71, 3], [6, 74, 2]], [[0, 76, 6]],
      [[0, 74, 3], [3, 79, 3], [6, 78, 2]], [[0, 76, 3], [3, 72, 3], [6, 69, 2]], [[0, 72, 3], [3, 74, 3], [6, 66, 2]], [[0, 67, 6]],
    ],
  },
  // ✏️ day 17: the study library at night – hushed keys over a slow clock-like pluck
  library: {
    bpm: 62, chords: [C(41, [57, 60, 64, 69]), C(43, [55, 59, 62, 67]), C(45, [57, 60, 64, 67]), C(40, [56, 59, 64, 68])],
    pad: 0.7, bass: 'r.......', arp: '0...1...', arpInst: 'pluck', arpVel: 0.35, sparkle: 0.18,
    melInst: 'keys', melVel: 0.45, melody: [[[0, 76, 3], [4, 74, 4]], [[0, 71, 6]], [[0, 72, 2], [2, 74, 2], [4, 76, 4]], [[0, 75, 8]]],
  },
  // ✏️ day 19: Snejbjerg – a small village in the snow, a slow waltz on bells and keys (3/4 feel in 6 steps)
  snejbjerg: {
    bpm: 84, chords: [C(41, [57, 60, 65, 69]), C(36, [55, 60, 64, 67]), C(38, [57, 62, 65, 69]), C(34, [58, 62, 65, 70])],
    pad: 0.6, bass: 'r..f..r.', arp: '0.12.10.', arpInst: 'keys', arpVel: 0.45, sparkle: 0.3,
    melInst: 'bell', melVel: 0.5, melody: [
      [[0, 72, 3], [3, 74, 1], [4, 77, 4]], [[0, 76, 4], [4, 72, 4]], [[0, 74, 3], [3, 72, 1], [4, 69, 4]], [[0, 70, 6]],
      [[0, 72, 3], [3, 74, 1], [4, 77, 3], [7, 79, 1]], [[0, 81, 4], [4, 79, 2], [6, 76, 2]], [[0, 77, 2], [2, 74, 2], [4, 72, 4]], [[0, 77, 8]],
    ],
  },
  // ✏️ day 20: Lotte's kitchen – warm and slow, keys over a soft pad, like a kettle that hasn't quite boiled
  lotte: {
    bpm: 66, chords: [C(41, [57, 60, 65, 69]), C(45, [57, 60, 64, 69]), C(38, [57, 62, 65, 69]), C(43, [55, 59, 62, 67])],
    pad: 0.9, bass: 'r.......', arp: '0..1..2.', arpInst: 'keys', arpVel: 0.35, sparkle: 0.12,
    melInst: 'keys', melVel: 0.4, melody: [[[0, 77, 4], [4, 76, 4]], [[0, 72, 6]], [[0, 74, 3], [3, 72, 1], [4, 69, 4]], [[0, 71, 8]]],
  },
  // ✏️ day 21: Glostrup – a quiet villa road, a house that is too tidy: a slow minor pulse and a ticking pluck
  glostrup: {
    bpm: 76, chords: [C(45, [57, 60, 64, 69]), C(41, [57, 60, 65, 69]), C(38, [57, 62, 65, 69]), C(40, [56, 59, 64, 68])],
    pad: 0.8, bass: 'r...r...', arp: '0.0.1.0.', arpInst: 'pluck', arpVel: 0.3, rim: '....x...', sparkle: 0.06,
    melInst: 'bell', melVel: 0.3, melody: [[[0, 76, 6]], [[0, 77, 4], [4, 76, 4]], [[0, 74, 6]], [[0, 71, 3], [4, 68, 4]]],
  },
  // ✏️ day 24: Lyndby before dawn · creeping past his torch · Henrik on the stairs · "Glade jul" (public domain, 1818) on the cassette
  // · the sunrise · the wedding in June
  lyndby: {
    bpm: 58, chords: [C(38, [57, 62, 65, 69]), C(34, [58, 62, 65, 70]), C(36, [55, 60, 64, 67]), C(33, [57, 61, 64, 69])],
    pad: 1, bass: 'r.......', arp: '0...2...', arpInst: 'keys', arpVel: 0.3, sparkle: 0.2,
    melInst: 'bell', melVel: 0.3, melody: [[[0, 81, 6]], [[2, 77, 5]], [[0, 79, 3], [4, 76, 4]], [[0, 73, 7]]],
  },
  snigen: {
    bpm: 54, chords: [C(38, [50, 53, 57]), C(38, [50, 53, 56]), C(37, [49, 53, 56]), C(36, [48, 51, 54])],
    pad: 0.7, bass: 'r.......', kick: 'x.x.....', arp: '....1...', arpInst: 'pluck', arpVel: 0.22,
  },
  anklage: {
    bpm: 84, chords: [C(38, [57, 62, 65, 69]), C(38, [56, 62, 65, 68]), C(34, [58, 62, 65, 70]), C(33, [57, 61, 64, 67])],
    pad: 0.8, bass: 'r.r.r.f.', arp: '0.1.2.1.', arpInst: 'pluck', arpVel: 0.4, kick: 'x...x...', rim: '......x.',
  },
  gladejul: {
    bpm: 92, chords: [C(48, [60, 64, 67]), C(48, [60, 64, 67]), C(43, [59, 62, 67]), C(48, [60, 64, 67]), C(41, [60, 65, 69]), C(48, [60, 64, 67]), C(41, [60, 65, 69]), C(48, [60, 64, 67]), C(43, [59, 62, 65]), C(45, [60, 64, 69]), C(43, [59, 62, 67]), C(48, [60, 64, 67])],
    pad: 0.15, bass: 'r.......', melInst: 'bell', melVel: 0.75, melody: [
      [[0, 79, 3], [3, 81, 1], [4, 79, 2], [6, 76, 2]], [[0, 79, 3], [3, 81, 1], [4, 79, 2], [6, 76, 2]], [[0, 86, 4], [4, 86, 2], [6, 83, 2]], [[0, 84, 4], [4, 84, 2], [6, 79, 2]],
      [[0, 81, 4], [4, 81, 1], [5, 84, 1], [6, 83, 1], [7, 81, 1]], [[0, 79, 3], [3, 81, 1], [4, 79, 2], [6, 76, 2]], [[0, 81, 4], [4, 81, 1], [5, 84, 1], [6, 83, 1], [7, 81, 1]], [[0, 79, 3], [3, 81, 1], [4, 79, 2], [6, 76, 2]],
      [[0, 86, 4], [4, 86, 1], [5, 89, 1], [6, 86, 1], [7, 83, 1]], [[0, 84, 4], [4, 88, 4]], [[0, 84, 2], [2, 79, 1], [3, 76, 1], [4, 79, 2], [6, 77, 1], [7, 74, 1]], [[0, 72, 8]],
    ],
  },
  solopgang: {
    bpm: 66, chords: [C(41, [57, 60, 65, 69]), C(43, [59, 62, 67, 71]), C(40, [59, 64, 67, 71]), C(45, [57, 60, 64, 69]), C(38, [57, 62, 65, 69]), C(43, [59, 62, 65, 71]), C(48, [60, 64, 67, 72]), C(48, [60, 64, 67, 71])],
    pad: 1, bass: 'r...f...', arp: '0.1.2.3.', arpInst: 'keys', arpVel: 0.5, sparkle: 0.35,
    melInst: 'lead', melVel: 0.55, melody: [[[0, 84, 4], [4, 81, 4]], [[0, 83, 6]], [[0, 79, 4], [4, 83, 4]], [[0, 84, 8]], [[0, 86, 4], [4, 84, 4]], [[0, 83, 4], [4, 86, 4]], [[0, 88, 8]], []],
  },
  bryllup: {
    bpm: 104, chords: [C(48, [60, 64, 67, 72]), C(45, [60, 64, 69, 72]), C(41, [60, 65, 69, 72]), C(43, [59, 62, 67, 71])],
    pad: 0.5, bass: 'r.f.r.f.', arp: '0121.121', arpInst: 'pluck', arpVel: 0.45, hat: '..x...x.', rim: '....x...', sparkle: 0.4,
    melInst: 'keys', melVel: 0.8, melody: [[[0, 79, 2], [2, 84, 2], [4, 83, 1], [5, 84, 3]], [[0, 88, 3], [3, 86, 1], [4, 84, 4]], [[0, 81, 2], [2, 84, 2], [4, 86, 2], [6, 84, 2]], [[0, 83, 6]]],
  },
  metro: {
    bpm: 66, chords: [C(45, [57, 64, 69]), C(45, [57, 64, 72]), C(43, [55, 62, 67]), C(41, [57, 60, 65])],
    pad: 1.2, bass: 'r...r...', arp: '0.1.2.1.', arpInst: 'pluck', arpVel: 0.4, kick: 'x.......',
  },
};

export function music(name) {
  if (!ctx) { wantedTrack = name; return; }
  if (cur?.name === name) return;
  const t = ctx.currentTime;
  if (cur) { const old = cur.gain; old.gain.cancelScheduledValues(t); old.gain.setTargetAtTime(0.0001, t, 0.5); setTimeout(() => old.disconnect(), 3500); }
  if (!TRACKS[name]) { cur = null; return; }
  const g = ctx.createGain(); g.connect(musicBus);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 1.6);
  cur = { name, track: TRACKS[name], gain: g, step: 0, next: t + 0.12 };
}

function tick() {
  if (!cur || ctx.state !== 'running') return;
  const T = cur.track, stepDur = 60 / T.bpm / 2;
  if (cur.next < ctx.currentTime - 0.2) cur.next = ctx.currentTime + 0.05; // tab was in the background
  while (cur.next < ctx.currentTime + 0.15) { playStep(cur, cur.step, cur.next, stepDur); cur.next += stepDur; cur.step++; }
}

function playStep(c, s, t, sd) {
  const T = c.track, dest = c.gain, st = s % 8, bar = Math.floor(s / 8);
  const ch = T.chords[bar % T.chords.length];
  if (st === 0 && T.pad) INST.pad(ch.notes, t, sd * 8, dest, T.pad);
  const b = T.bass?.[st];
  if (b && b !== '.') {
    let len = 1; while (T.bass[st + len] === '.' && st + len < 8) len++;
    INST.bass(ch.root + (b === 'f' ? 7 : b === 'o' ? 12 : 0), t, sd * len, dest);
  }
  const a = T.arp?.[st];
  if (a && a !== '.') { const n = ch.notes[+a % ch.notes.length]; INST[T.arpInst](n + 12 * (T.arpInst === 'pluck' ? 0 : 0), t, sd, dest, T.arpVel ?? 1); }
  if (T.melody) for (const [ms, m, l] of T.melody[bar % T.melody.length]) if (ms === st) INST[T.melInst](m, t, sd * l, dest, T.melVel ?? 1);
  if (T.hat?.[st] === 'x') INST.hat(t, dest);
  if (T.rim?.[st] === 'x') INST.rim(t, dest);
  if (T.kick?.[st] === 'x') INST.kick(t, dest);
  if (T.sparkle && st === 4 && Math.random() < T.sparkle) {
    const top = ch.notes.map((n) => n + 24);
    [0, 1, 2].forEach((i) => INST.bell(top[(i * 2) % top.length], t + i * sd * 0.5, sd, dest, 0.6));
  }
}

// ================= ambience =================
function buildAmbience() {
  const mk = (filters, buf = noiseBuf) => {
    const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(ambBus);
    let node = g;
    for (const [type, f, q] of filters.reverse()) { const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; fl.connect(node); node = fl; }
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(node); s.start(0, Math.random() * 1.5);
    return g;
  };
  layers.rain = mk([['highpass', 300], ['lowpass', 2400]], pinkBuf); // rain outside (soft, no hiss)
  layers.rainIn = mk([['lowpass', 600]], pinkBuf); // rain against the window
  layers.hum = mk([['lowpass', 170]]); // distant city / ventilation
  layers.rumble = mk([['lowpass', 85, 1.5]]); // underground
  layers.crowd = mk([['bandpass', 900, 0.5]], pinkBuf); // 18.000 people at a concert
  // slow swell on the rumble
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.08; lg.gain.value = 0.05; lfo.connect(lg).connect(layers.rumble.gain); lfo.start();
}
const AMB = {
  city: { rain: 0.07, hum: 0.09 },
  inside: { rainIn: 0.04, hum: 0.04 },
  home: { rainIn: 0.07 },
  // when it snows (weather.js): no rain sound
  citySnow: { hum: 0.08 },
  insideSnow: { hum: 0.04 },
  homeSnow: { hum: 0.015 },
  under: { rumble: 0.22, hum: 0.05 },
  arena: { crowd: 0.09, hum: 0.05 },
  backstage: { hum: 0.08, crowd: 0.025 }, // the concert, far away through the wall
  none: {},
};
export function ambience(name, fade = 1.2) {
  wantedAmb = name;
  if (!ctx) return;
  const p = AMB[name] || AMB.none, t = ctx.currentTime;
  for (const [k, g] of Object.entries(layers)) g.gain.setTargetAtTime(Math.max(0.0001, p[k] || 0), t, fade / 3);
}

// ================= effects =================
const SFX = {
  breath(t) { [[0, 0.7, 900], [1.1, 0.9, 600]].forEach(([d, l, f]) => { const g = gainTo(sfxBus); g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(0.16, t + d + l * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + d + l); noise(t + d, l, lp(f, g)); }); },
  // day 24: little bells on a wire · ice cracking · ice creaking · a knock on an iron door · a radio opens · church bells
  bells(t) { [0, 0.07, 0.13, 0.22, 0.3, 0.41].forEach((d, i) => INST.bell(96 + (i * 5) % 9, t + d, 0.2, sfxBus, 1.3)); },
  crack(t) { const g = gainTo(sfxBus); env(g, t, 0.5, 0.002, 0.16); noise(t, 0.2, lp(3800, g)); const g2 = gainTo(sfxBus); env(g2, t, 0.35, 0.003, 0.9); const o = osc('sawtooth', 900, t, t + 1, lp(1600, g2, 6)); o.frequency.exponentialRampToValueAtTime(90, t + 0.7); },
  creak(t) { const g = gainTo(lp(900, sfxBus, 8)); env(g, t, 0.12, 0.05, 0.6); const o = osc('sawtooth', 210, t, t + 0.75, g); o.frequency.linearRampToValueAtTime(120, t + 0.3); o.frequency.linearRampToValueAtTime(170, t + 0.65); },
  knock(t) { const g = gainTo(lp(620, sfxBus, 3)); env(g, t, 0.6, 0.002, 0.14); noise(t, 0.16, g); const g2 = gainTo(sfxBus); env(g2, t, 0.3, 0.002, 0.35); osc('triangle', 98, t, t + 0.4, g2); },
  static(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 0.8; f.connect(sfxBus); const g = gainTo(f); env(g, t, 0.16, 0.01, 0.45); noise(t, 0.5, g); },
  church(t) { [0, 1.1, 2.2].forEach((d, i) => { INST.bell(60, t + d, 1, sfxBus, 2.4); INST.bell(67, t + d + 0.55, 1, sfxBus, 1.8); }); },
  // day 7: a heavy lock springs open · the power comes on · a red string is pulled tight
  unlock(t) { const g = gainTo(sfxBus); env(g, t, 0.2, 0.002, 0.12); noise(t, 0.14, lp(900, g)); const g2 = gainTo(sfxBus); env(g2, t + 0.07, 0.16, 0.002, 0.2); osc('triangle', 150, t + 0.07, t + 0.35, g2); },
  power(t) { const g = gainTo(lp(700, sfxBus)); env(g, t, 0.12, 0.08, 0.9); const o = osc('sawtooth', 50, t, t + 1.1, g); o.frequency.linearRampToValueAtTime(100, t + 0.4); },
  relay(t) { const g = gainTo(sfxBus); env(g, t, 0.22, 0.002, 0.06); noise(t, 0.08, lp(1400, g)); const g2 = gainTo(sfxBus); env(g2, t, 0.1, 0.002, 0.08); osc('square', 110, t, t + 0.09, lp(600, g2)); }, // day 8: the light switch
  // day 9: sniffing, a heartbeat, the goose, a hen, digging, something heavy, the tractor
  sniff(t) { [0, 0.13].forEach((d) => { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.connect(sfxBus); const g = gainTo(f); env(g, t + d, 0.07, 0.03, 0.06); noise(t + d, 0.11, g); }); },
  pulse(t) { [0, 0.2].forEach((d) => { const g = gainTo(sfxBus); env(g, t + d, 0.2, 0.01, 0.14); osc('sine', 55, t + d, t + d + 0.2, g); }); },
  honk(t) { [0, 0.16].forEach((d) => { const g = gainTo(lp(1500, sfxBus, 4)); env(g, t + d, 0.13, 0.01, 0.12); const o = osc('sawtooth', 420, t + d, t + d + 0.16, g); o.frequency.exponentialRampToValueAtTime(300, t + d + 0.13); }); },
  cluck(t) { const g = gainTo(lp(2200, sfxBus, 3)); env(g, t, 0.07, 0.005, 0.07); const o = osc('square', 700, t, t + 0.1, g); o.frequency.exponentialRampToValueAtTime(420, t + 0.08); },
  dig(t) { [0, 0.12, 0.24].forEach((d) => { const g = gainTo(lp(1100, sfxBus)); env(g, t + d, 0.22, 0.01, 0.08); noise(t + d, 0.1, g); }); },
  slam(t) { const g = gainTo(lp(500, sfxBus)); env(g, t, 0.7, 0.003, 0.4); noise(t, 0.5, g); const g2 = gainTo(sfxBus); env(g2, t, 0.5, 0.003, 0.4); osc('sine', 60, t, t + 0.5, g2); },
  wood(t) { const g = gainTo(lp(700, sfxBus)); env(g, t, 0.35, 0.004, 0.13); noise(t, 0.2, g); const g2 = gainTo(sfxBus); env(g2, t, 0.12, 0.004, 0.12); osc('triangle', 170, t, t + 0.15, g2); },
  whistle(t) { const g = gainTo(sfxBus); env(g, t, 0.06, 0.03, 0.4); const o = osc('sine', 1500, t, t + 0.5, g); o.frequency.linearRampToValueAtTime(2300, t + 0.22); o.frequency.linearRampToValueAtTime(1700, t + 0.42); },
  motor(t) { const g = gainTo(lp(420, sfxBus)); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.3); g.gain.setValueAtTime(0.3, t + 2.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2); for (let i = 0; i < 40; i++) { const n = gainTo(g); env(n, t + i * 0.08, 0.6, 0.005, 0.06); osc('square', 62, t + i * 0.08, t + i * 0.08 + 0.07, n); } },
  sneeze(t) { const g = gainTo(lp(3000, sfxBus)); env(g, t + 0.18, 0.3, 0.004, 0.12); noise(t + 0.18, 0.16, g); const g2 = gainTo(sfxBus); env(g2, t, 0.05, 0.08, 0.1); const o = osc('triangle', 520, t, t + 0.18, g2); o.frequency.linearRampToValueAtTime(760, t + 0.16); },
  wind(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(720, t + 2.2); f.frequency.linearRampToValueAtTime(320, t + 5); f.connect(sfxBus); const g = gainTo(f); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 1.8); g.gain.exponentialRampToValueAtTime(0.0001, t + 5.2); noise(t, 5.3, g); },
  sizzle(t) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3500; f.connect(sfxBus); const g = gainTo(f); env(g, t, 0.07, 0.02, 0.5); noise(t, 0.55, g); },
  coin(t) { [0, 0.07].forEach((d, i) => { const g = gainTo(sfxBus); env(g, t + d, 0.12, 0.003, 0.16); osc('square', [1320, 1760][i], t + d, t + d + 0.18, g); }); },
  // day 13: scraping frost off a windscreen · rustling wrapping paper · a little beep (an LCD, a scanner) · a camera shutter
  scrape(t) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2400; f.connect(sfxBus); const g = gainTo(f); env(g, t, 0.06, 0.01, 0.12); noise(t, 0.15, g); },
  paper(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.7; f.connect(sfxBus); [0, 0.06, 0.14].forEach((d) => { const g = gainTo(f); env(g, t + d, 0.09, 0.004, 0.06); noise(t + d, 0.08, g); }); },
  beep(t) { const g = gainTo(sfxBus); env(g, t, 0.06, 0.002, 0.08); osc('square', 2200, t, t + 0.09, lp(4000, g)); },
  shutter(t) { const g = gainTo(sfxBus); env(g, t, 0.14, 0.001, 0.05); noise(t, 0.06, lp(5000, g)); const g2 = gainTo(sfxBus); env(g2, t + 0.08, 0.1, 0.001, 0.05); noise(t + 0.08, 0.06, lp(3000, g2)); },
  pour(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(600, t); f.frequency.linearRampToValueAtTime(1400, t + 0.8); f.connect(sfxBus); const g = gainTo(f); env(g, t, 0.1, 0.05, 0.6); noise(t, 0.85, g); },
  tick(t) { const g = gainTo(sfxBus); env(g, t, 0.05, 0.001, 0.03); osc('square', 1900, t, t + 0.035, lp(3000, g)); },
  step(t) { const g = gainTo(sfxBus); env(g, t, 0.45, 0.004, 0.16); noise(t, 0.2, lp(420, g)); const g2 = gainTo(sfxBus); env(g2, t, 0.25, 0.004, 0.14); osc('sine', 70, t, t + 0.18, g2); },
  string(t) { INST.pluck(57, t, 0.5, sfxBus, 1.6); INST.pluck(64, t + 0.08, 0.5, sfxBus, 1.2); },
  click(t) { const g = gainTo(sfxBus); env(g, t, 0.05, 0.002, 0.04); osc('square', 1200, t, t + 0.06, lp(2500, g)); },
  wrong(t) { const g = gainTo(sfxBus); env(g, t, 0.07, 0.005, 0.2); osc('square', 130, t, t + 0.24, lp(800, g)); }, // a low 'nope' buzz
  // a little marimba ringtone
  ring(t) {
    [76, 83, 79, 88, 76, 83, 79, 88].forEach((m, i) => {
      const tt = t + i * 0.11, g = gainTo(sfxBus); env(g, tt, 0.13, 0.003, 0.22);
      osc('sine', mtof(m), tt, tt + 0.3, g); const g2 = gainTo(g); g2.gain.value = 0.3; osc('sine', mtof(m) * 4, tt, tt + 0.08, g2);
    });
  },
  hangup(t) { const g = gainTo(sfxBus); env(g, t, 0.12, 0.002, 0.05); noise(t, 0.08, lp(1800, g)); },
  // whoosh between scenes
  door(t) { const f = lp(300, sfxBus, 1); f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2200, t + 0.25); f.frequency.exponentialRampToValueAtTime(200, t + 0.55); const g = gainTo(f); env(g, t, 0.2, 0.15, 0.4); noise(t, 0.6, g); },
  // a soft "wuf" from the dog
  wuf(t) {
    const f = lp(900, sfxBus, 3); const g = gainTo(f); env(g, t, 0.3, 0.01, 0.16);
    const o = osc('sawtooth', 260, t, t + 0.2, g); o.frequency.exponentialRampToValueAtTime(140, t + 0.15);
    const gn = gainTo(f); env(gn, t, 0.12, 0.005, 0.1); noise(t, 0.12, gn);
  },
  // day 11: a soft kiss · a pen scratching letters into place
  kiss(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 3; f.connect(sfxBus); const g = gainTo(f); env(g, t, 0.18, 0.004, 0.05); noise(t, 0.07, g); [79, 83].forEach((m, i) => INST.bell(m, t + 0.18 + i * 0.09, 0.14, sfxBus, 0.6)); },
  scribble(t) { [0, 0.06, 0.11].forEach((d) => { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200 + d * 4000; f.connect(sfxBus); const g = gainTo(f); env(g, t + d, 0.05, 0.005, 0.04); noise(t + d, 0.05, g); }); },
  heart(t) { [84, 88, 91].forEach((m, i) => INST.bell(m, t + 0.25 + i * 0.07, 0.2, sfxBus, 0.7)); },
  // the day card / title card: a low boom and a bell
  card(t) { INST.kick(t, sfxBus, 1.2); const g = gainTo(lp(400, sfxBus)); env(g, t, 0.12, 0.3, 2.5); osc('sawtooth', mtof(33), t, t + 3, g); INST.bell(81, t + 0.15, 1, sfxBus, 1); INST.bell(76, t + 0.45, 1, sfxBus, 0.8); },
  // a new clue: rising chime
  // the crowd cheers (the concert's big moments)
  cheer(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.4; f.connect(sfxBus); const g = gainTo(f); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); noise(t, 2.5, g); },
  clue(t) { [72, 76, 79, 84].forEach((m, i) => INST.bell(m, t + i * 0.09, 0.3, sfxBus, 1.2)); },
  // opening the evidence bag: paper rustle + sparkle
  bag(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000; f.Q.value = 0.8; f.connect(sfxBus); const g = gainTo(f); env(g, t, 0.18, 0.05, 0.35); noise(t, 0.45, g); [79, 83, 86, 91, 95].forEach((m, i) => INST.bell(m, t + 0.35 + i * 0.07, 0.3, sfxBus, 1)); },
  // a train rolling in or out (about 3 seconds)
  train(t) {
    const f = lp(200, sfxBus, 0.8); f.frequency.setValueAtTime(200, t); f.frequency.linearRampToValueAtTime(900, t + 1.4); f.frequency.linearRampToValueAtTime(250, t + 3);
    const g = gainTo(f); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + 1.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2); noise(t, 3.3, g);
    const g2 = gainTo(lp(500, sfxBus)); g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.04, t + 1.3); g2.gain.exponentialRampToValueAtTime(0.0001, t + 3);
    const o = osc('sawtooth', 70, t, t + 3.2, g2); o.frequency.linearRampToValueAtTime(110, t + 1.5); o.frequency.linearRampToValueAtTime(60, t + 3);
  },
  // day 15: a dart flies (whoosh) and hits the board (thunk)
  whoosh(t) { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(800, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.16); f.connect(sfxBus); const g = gainTo(f); env(g, t, 0.12, 0.03, 0.12); noise(t, 0.18, g); },
  thunk(t) { const g = gainTo(lp(900, sfxBus)); env(g, t, 0.4, 0.002, 0.08); noise(t, 0.08, g); const g2 = gainTo(sfxBus); env(g2, t, 0.3, 0.002, 0.1); osc('triangle', 180, t, t + 0.12, g2); },
  // day 17: the library cat · the fluorescent tubes clicking on
  meow(t) { const g = gainTo(lp(2400, sfxBus, 4)); env(g, t, 0.16, 0.03, 0.35); const o = osc('sawtooth', 520, t, t + 0.5, g); o.frequency.linearRampToValueAtTime(760, t + 0.15); o.frequency.linearRampToValueAtTime(430, t + 0.45); },
  tubes(t) { [0, 0.09, 0.3].forEach((d) => { const g = gainTo(sfxBus); env(g, t + d, 0.08, 0.002, 0.05); noise(t + d, 0.05, lp(3000, g)); }); const g = gainTo(lp(900, sfxBus)); env(g, t + 0.32, 0.03, 0.05, 0.6); osc('sawtooth', 100, t + 0.32, t + 1, g); },
  // day 18: a mouse squeaks
  neigh(t) { const g = gainTo(lp(2600, sfxBus, 3)); env(g, t, 0.1, 0.02, 0.6); const o = osc('sawtooth', 620, t, t + 0.75, g); o.frequency.linearRampToValueAtTime(980, t + 0.12); o.frequency.linearRampToValueAtTime(700, t + 0.3); o.frequency.linearRampToValueAtTime(840, t + 0.42); o.frequency.linearRampToValueAtTime(420, t + 0.72); },
  dice(t) { [0, 0.07, 0.15, 0.26].forEach((d) => { const g = gainTo(lp(2600, sfxBus)); env(g, t + d, 0.18, 0.002, 0.05); noise(t + d, 0.06, g); }); }, // two dice on the table
  knock(t) { [0, 0.22, 0.44].forEach((d) => { const g = gainTo(lp(600, sfxBus)); env(g, t + d, 0.5, 0.002, 0.07); noise(t + d, 0.08, g); const g2 = gainTo(sfxBus); env(g2, t + d, 0.25, 0.002, 0.08); osc('sine', 110, t + d, t + d + 0.1, g2); }); },
  squeak(t) { [0, 0.12].forEach((d) => { const g = gainTo(sfxBus); env(g, t + d, 0.07, 0.004, 0.06); const o = osc('sine', 2600, t + d, t + d + 0.08, g); o.frequency.exponentialRampToValueAtTime(3600, t + d + 0.06); }); },
  // a level is solved
  solved(t) { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach((m) => INST.keys(m, t + i * 0.16, 0.4, sfxBus, 0.9))); },
};
// day 7: tape hiss while tuning Maja's last tape (0 = silent, 1 = all noise)
let hiss = null;
export function tapeNoise(level) {
  if (!ctx || ctx.state !== 'running') return;
  if (!hiss) {
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 0.5; hiss = ctx.createGain(); hiss.gain.value = 0;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.connect(f); f.connect(hiss); hiss.connect(sfxBus); s.start();
  }
  hiss.gain.setTargetAtTime(settings.muted ? 0 : level * 0.09, ctx.currentTime, 0.08);
}
// day 9: the dog's nose – the music goes far away
export function muffle(on) { if (ctx) musicLp.frequency.setTargetAtTime(on ? 260 : 20000, ctx.currentTime, 0.15); }
// one bell note (the milk buckets in the barn)
export function pianoNote(m) { if (ctx && ctx.state === 'running' && !settings.muted) { const t = ctx.currentTime + 0.02; INST.keys(m, t, 3, sfxBus, 2.2); INST.keys(m + 12, t + 0.01, 3, sfxBus, 0.8); } }
export function note(m) { if (ctx && ctx.state === 'running' && !settings.muted) INST.bell(m, ctx.currentTime + 0.01, 0.5, sfxBus, 2); }
export function sfx(name) {
  if (!ctx || ctx.state !== 'running' || settings.muted || !SFX[name]) return;
  SFX[name](ctx.currentTime + 0.01);
}

// ================= talking voices =================
// ✏️ One voice per character (portrait key). f = base pitch, w = waveform.
const VOICES = {
  player: { f: 420, w: 'triangle' },
  william_home: { f: 210, w: 'triangle' },
  birgitte: { f: 300, w: 'square' },
  dorte: { f: 560, w: 'triangle' },
  kasper: { f: 240, w: 'square' },
  henrik: { f: 150, w: 'sawtooth' },
  journalist: { f: 330, w: 'sawtooth' },
  betjent: { f: 200, w: 'square' },
  nabo: { f: 620, w: 'sine' },
  maja: { f: 460, w: 'triangle' },
  emil: { f: 230, w: 'triangle' },
  sofie: { f: 500, w: 'square' },
  lotte: { f: 440, w: 'sine' },
  torben: { f: 170, w: 'square' },
  hanne: { f: 600, w: 'sine' },
  poelse: { f: 190, w: 'sawtooth' },
  vagt: { f: 180, w: 'square' },
  gerda: { f: 540, w: 'square' },
  inger: { f: 470, w: 'triangle' },
  ruth: { f: 400, w: 'triangle' }, bent: { f: 150, w: 'square' }, grethe: { f: 520, w: 'triangle' }, soren: { f: 200, w: 'square' },
  janne: { f: 420, w: 'triangle' }, louis: { f: 260, w: 'square' },
  egon: { f: 175, w: 'triangle' },
  bodil: { f: 480, w: 'triangle' }, jonas: { f: 210, w: 'square' }, pernille: { f: 540, w: 'triangle' }, barista: { f: 260, w: 'triangle' },
  natvagt: { f: 190, w: 'square' }, oskar: { f: 700, w: 'sine' }, mette: { f: 460, w: 'triangle' },
  lis: { f: 430, w: 'triangle' }, bjarne: { f: 160, w: 'sawtooth' }, dennis: { f: 230, w: 'square' }, kaj: { f: 165, w: 'triangle' }, inge: { f: 510, w: 'triangle' }, else: { f: 560, w: 'sine' },
  mo: { f: 205, w: 'square' }, niels: { f: 175, w: 'triangle' }, signe: { f: 530, w: 'triangle' },
  rask: { f: 135, w: 'triangle' }, ole: { f: 190, w: 'triangle' },
  hassan: { f: 210, w: 'square' }, gunhild: { f: 520, w: 'sine' },
  gitte: { f: 500, w: 'triangle' },
  jytte: { f: 470, w: 'triangle' }, kirsten: { f: 330, w: 'square' }, stine: { f: 620, w: 'triangle' }, lene: { f: 430, w: 'sine' },
};
const STEPS = [1, 1.122, 1.26, 1.335, 1.498, 1.682];
function voiceFor(who) {
  if (VOICES[who]) return VOICES[who];
  let h = 0; for (const c of String(who)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (VOICES[who] = { f: 180 + (h % 380), w: ['square', 'triangle', 'sawtooth'][h % 3] });
}
export function voice(who) {
  if (!ctx || ctx.state !== 'running' || settings.muted) return;
  const t = ctx.currentTime + 0.005;
  if (who === 'narrator') { // a soft typewriter tick
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500 + Math.random() * 800; f.Q.value = 3; f.connect(sfxBus);
    const g = gainTo(f); env(g, t, 0.07, 0.001, 0.025); noise(t, 0.04, g);
    return;
  }
  const v = voiceFor(who), fr = v.f * rnd(STEPS) * (1 + (Math.random() - 0.5) * 0.03);
  const g = gainTo(lp(2600, sfxBus)); env(g, t, v.w === 'sine' ? 0.1 : 0.06, 0.005, 0.045);
  const o = osc(v.w, fr, t, t + 0.06, g); o.frequency.linearRampToValueAtTime(fr * (Math.random() < 0.5 ? 0.9 : 1.06), t + 0.05);
}

// used by automated tests
window.__audio = { voice, sfx, music, ambience, settings };
