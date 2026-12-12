// ✏️ Which chapters are open. There is NO clock any more (no 19:00): day 1 is open from the start,
// and each next day opens when she calls Krogh from the phone at home with that day's code (codes.js).
// Opened days are saved as flags open_2, open_3, … (see state.js). unlockTime() is only used for story dates.
export const YEAR = 2026;
export const TOTAL_DAYS = 24;

import { BUILT } from './content/days.js';

const params = new URLSearchParams(location.search);

export function unlockTime(day) {
  return Date.UTC(YEAR, 11, day, 18, 0, 0);
}

// Dev override: ?dag=5 pretends days 1-5 are unlocked (for testing only).
export const PREVIEW = !!import.meta.env.VITE_PREVIEW; // test build: every built day is open
export const PRESET = import.meta.env.VITE_PRESET || ''; // test build variant: '' / 'solved' (every built day solved) / 'code' (like her site: days open by code) / 'ny' (brand-new player, days open by code – no test shortcuts)
// 'code' and 'ny' test builds open days by code like her site; 'ny' also hides the test shortcuts in the menu
export const BY_CODE = PRESET === 'code' || PRESET === 'ny';
export const NO_TEST_SKIP = PRESET === 'ny';
export function devDay() {
  const d = parseInt(params.get('dag') ?? (PREVIEW && !BY_CODE ? String(Math.max(...BUILT)) : ''), 10);
  return Number.isFinite(d) ? Math.max(0, Math.min(TOTAL_DAYS, d)) : null;
}

// how many days are open (state.js tells us, from the open_N flags)
let openedDays = () => 1;
export function setOpenedDays(fn) { openedDays = fn; }

export function unlockedDays() {
  const dev = devDay();
  if (dev !== null) return dev; // test builds / ?dag=
  return Math.max(1, Math.min(TOTAL_DAYS, openedDays()));
}

// no more countdowns: the next chapter opens with a code, not at a time
export function nextUnlock() { return null; }

export function formatCountdown(ms) {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (x) => String(x).padStart(2, '0');
  return (d > 0 ? `${d}d ` : '') + `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export const resetRequested = params.has('nulstil');
