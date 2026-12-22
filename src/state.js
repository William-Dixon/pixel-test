// Saved progress: in the browser's localStorage, and (with her personal link) in the cloud – see cloud.js.
import { resetRequested, PREVIEW, PRESET, setOpenedDays } from './time.js';
import { cloudSave } from './cloud.js';

// each build keeps its own progress (real / test / test-solved)
const KEY = 'sagen-kolde-spor-v1' + (PREVIEW ? '-test' : '') + (PRESET ? '-' + PRESET : '');
export let startedEmpty = false; // true when there was no saved progress

const fresh = () => ({ name: '', solved: {}, flags: {}, clues: [], seenIntro: {} });

function load() {
  try {
    if (resetRequested) localStorage.removeItem(KEY);
    const raw = localStorage.getItem(KEY);
    if (!raw) startedEmpty = true;
    return raw ? { ...fresh(), ...JSON.parse(raw) } : fresh();
  } catch {
    startedEmpty = true;
    return fresh();
  }
}

export const state = load();

// ✏️ chapters opened with a code (a call to Krogh): flags open_2, open_3, … – day 1 is always open.
// Never rename these flags: her save depends on them.
// Day 23's code was changed on 22 Dec after it had been guessed: day 23 uses a new flag (open_23b), so an old open_23 no longer counts.
const openKey = (d) => (d === 23 ? 'open_23b' : `open_${d}`);
setOpenedDays(() => { let n = 1; while (n < 24 && state.flags[openKey(n + 1)]) n++; return n; });
export const openDay = (d) => { state.flags[openKey(d)] = true; save(); };

// write this device's copy only (used after merging the cloud save)
export function saveLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

export function save() {
  saveLocal();
  cloudSave();
}

export const flag = (k) => !!state.flags[k];
export function setFlag(k, v = true) { state.flags[k] = v; save(); }

// The next day she should play: the first unsolved day.
// Test build: a day picked on the map (state.testDay) is played instead, until it's solved.
export function currentDay() {
  if (PREVIEW && state.testDay && !state.solved[state.testDay]) return state.testDay;
  let d = 1;
  while (state.solved[d]) d++;
  return d;
}

export function resetAll() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  location.reload();
}
