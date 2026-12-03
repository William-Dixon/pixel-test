// ✏️ The intro screen. The very first time (a new save): a short noir cold open (typed lines on a
// rainy black screen), then the title. After that, only the title (coldOpen({ story: false })). Before day 1 opens (1 Dec 19:00) the title shows a countdown
// instead of "Tryk for at begynde".
//
// Click / any key: finish the current line, then the next. Esc or "Spring over": straight to the title.
// The first click also starts the sound (browser rule), so the cold open waits for it.
import { ui } from './ui.js';
import { music, ambience, voice, sfx } from './audio.js';
import { unlockedDays, unlockTime, formatCountdown } from './time.js';

// ✏️ the cold open text
const DATELINE = 'KØBENHAVN · MANDAG 30. NOVEMBER · 23:40';
const LINES = [
  'Det har regnet i tre dage.',
  'Maja Lund – stemmen bag true crime-podcasten Kolde Spor – har brugt hele sin karriere på at finde mennesker, der forsvandt.',
  'I nat forsvandt hun selv.',
  'Om få timer ringer din telefon.',
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function coldOpen({ story = true } = {}) {
  return new Promise((resolve) => {
    ui.busy = true;
    const o = document.createElement('div');
    o.className = 'coldopen';
    o.innerHTML = `
      <div class="co-rain"></div>
      <div class="co-text">
        <div class="co-date"></div>
        <div class="co-lines"></div>
      </div>
      <div class="co-title hidden">
        <div class="co-t1">EN KRIMINALGÅDE I 24 KAPITLER</div>
        <div class="co-t2">SAGEN</div>
        <div class="co-t3">KOLDE SPOR</div>
        <div class="co-go"></div>
      </div>
      <div class="co-hint">Tryk for at begynde</div>
      <button class="co-skip hidden">Spring over [Esc]</button>`;
    document.getElementById('ui').append(o);
    requestAnimationFrame(() => o.classList.add('in'));
    o.querySelector('.co-date').textContent = DATELINE;

    const hint = o.querySelector('.co-hint'), skipBtn = o.querySelector('.co-skip');
    const linesEl = o.querySelector('.co-lines');
    let phase = 'gate';      // gate → typing → title → done
    let fastForward = false; // finish the current line now
    let skipAll = false;
    let advance = null;      // resolves the pause between lines
    let cdTimer = null;

    // returning players: no story text, straight to the title (the theme starts on the first click in the menu)
    if (!story) { o.querySelector('.co-text').classList.add('gone'); hint.classList.add('hidden'); showTitle(); }

    const onInput = (e) => {
      if (e.type === 'keydown' && e.repeat) return;
      if (e.type === 'keydown' && e.code === 'Escape') { if (phase === 'typing') { skipAll = true; fastForward = true; advance?.(); } return; }
      if (phase === 'gate') { phase = 'typing'; play(); return; }
      if (phase === 'typing') { fastForward = true; advance?.(); return; }
      if (phase === 'title' && o.classList.contains('ready')) finish();
    };
    o.addEventListener('pointerdown', onInput);
    window.addEventListener('keydown', onInput);
    skipBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); skipAll = true; fastForward = true; advance?.(); });

    async function typeLine(text) {
      const p = document.createElement('p'); linesEl.append(p);
      for (let i = 0; i < text.length; i++) {
        if (fastForward || skipAll) { p.textContent = text; break; }
        p.textContent = text.slice(0, i + 1);
        if (text[i] !== ' ' && i % 2 === 0) voice('narrator');
        await wait(/[.,–]/.test(text[i]) ? 220 : 38);
      }
      fastForward = false;
    }

    async function play() {
      hint.classList.add('hidden');
      skipBtn.classList.remove('hidden');
      music(null);
      ambience('city');
      await wait(400);
      for (const line of LINES) {
        if (skipAll) break;
        await typeLine(line);
        if (skipAll) break;
        await new Promise((r) => { advance = r; setTimeout(r, 1700); });
        advance = null; fastForward = false;
      }
      showTitle();
    }

    function showTitle() {
      phase = 'title';
      skipBtn.classList.add('hidden');
      o.querySelector('.co-text').classList.add('gone');
      const t = o.querySelector('.co-title');
      t.classList.remove('hidden');
      sfx('card');
      music('theme');
      const go = o.querySelector('.co-go');
      const tick = () => {
        if (!o.isConnected) return;
        if (unlockedDays() > 0) {
          go.innerHTML = '<span class="co-press">Tryk for at begynde</span>';
          setTimeout(() => o.classList.add('ready'), 900);
          return;
        }
        go.innerHTML = `<div class="co-k">Sagen åbner tirsdag d. 1. december kl. 19:00</div><div class="co-count">${formatCountdown(unlockTime(1) - Date.now())}</div>`;
        cdTimer = setTimeout(tick, 1000);
      };
      tick();
    }

    function finish() {
      phase = 'done';
      clearTimeout(cdTimer);
      o.removeEventListener('pointerdown', onInput);
      window.removeEventListener('keydown', onInput);
      o.classList.remove('in');
      setTimeout(() => { o.remove(); ui.busy = false; resolve(); }, 600);
    }
  });
}
