// Daily unlock logic. Day N unlocks on 1–24 December 2026 at 19:00 Danish time.
// December is always CET (UTC+1), so 19:00 in Copenhagen = 18:00 UTC.
export const YEAR = 2026;
export const TOTAL_DAYS = 24;

import { BUILT } from './content/days.js';

const params = new URLSearchParams(location.search);

export function unlockTime(day) {
  return Date.UTC(YEAR, 11, day, 18, 0, 0);
}

// Dev override: ?dag=5 pretends days 1-5 are unlocked (for testing only).
export const PREVIEW = !!import.meta.env.VITE_PREVIEW; // test build: every built day is open
export const PRESET = import.meta.env.VITE_PRESET || ''; // test build variant: '' / 'solved' (starts with every built day solved)
export function devDay() {
  const d = parseInt(params.get('dag') ?? (PREVIEW ? String(Math.max(...BUILT)) : ''), 10);
  return Number.isFinite(d) ? Math.max(0, Math.min(TOTAL_DAYS, d)) : null;
}

export function unlockedDays(now = Date.now()) {
  const dev = devDay();
  if (dev !== null) return dev;
  let n = 0;
  for (let d = 1; d <= TOTAL_DAYS; d++) if (now >= unlockTime(d)) n = d;
  return n;
}

export function nextUnlock(now = Date.now()) {
  const n = unlockedDays(now);
  if (n >= TOTAL_DAYS || devDay() !== null) return null;
  return { day: n + 1, at: unlockTime(n + 1) };
}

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
