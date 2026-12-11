// DAY 11 · Lotte's pigpen cipher (the "frimurerkode"), drawn as SVG in an HTML window over the game.
// The key has five pieces (Lotte cut it up and hid them in her room):
//   1: the grid  A–I          2: the grid with dots  J–R
//   3: the X     S–V          4: the X with dots     W–Z
//   5: Lotte's own three circles for Æ Ø Å
// Every symbol is the lines around its letter in the key. A dot means the key with dots.
// The player clicks a symbol, then a letter in the key (or types it). All copies of that symbol fill in.
import { ui } from '../ui.js';
import { sfx } from '../audio.js';

const G1 = 'ABCDEFGHI', G2 = 'JKLMNOPQR', X1 = 'STUV', X2 = 'WXYZ', CI = 'ÆØÅ';
export const PIECES = [null, G1, G2, X1, X2, CI];
export const pieceOf = (L) => (G1.includes(L) ? 1 : G2.includes(L) ? 2 : X1.includes(L) ? 3 : X2.includes(L) ? 4 : CI.includes(L) ? 5 : 0);
const isLetter = (L) => pieceOf(L) > 0;

// ✏️ THE THREE PAGES. Capital letters only; numbers and punctuation are written as they are.
export const PAGES = [
  { date: '1/7-06', text: 'SOMMERFERIE! JEG RIDER HVER DAG. BELLA ER VERDENS BEDSTE HEST. MOR SIGER, JEG LUGTER AF HEST. DET ER ET KOMPLIMENT.' },
  { date: '8/7-06', text: 'I NAT SÅ JEG NOGET, JEG IKKE MÅTTE SE. DET VAR MØRKT VED LADEN. EN MAND I UNIFORM GRAVEDE ET HUL OG LAGDE EN TASKE NED I DET. HAN HAVDE EN LOMMELYGTE. JEG GEMTE MIG BAG HEGNET.' },
  { date: '14/7-06', text: 'JEG KAN IKKE SOVE. JEG TÆNKER PÅ MANDEN I UNIFORM HELE TIDEN. I MORGEN ER DER FEST PÅ STRANDEN. PÅ VEJEN HJEM CYKLER JEG FORBI LADEN OG SER EFTER, HVAD DER ER I TASKEN.' },
];
export const lettersOn = (p) => [...new Set([...PAGES[p].text].filter(isLetter))];
export const piecesFor = (p) => [...new Set(lettersOn(p).map(pieceOf))].sort();

// ---------- drawing ----------
// the symbol for a letter, as SVG lines in a 20×20 box
function glyphBody(L) {
  let i = G1.indexOf(L), dot = false;
  if (i < 0 && (i = G2.indexOf(L)) >= 0) dot = true;
  if (i >= 0) {
    const r = Math.floor(i / 3), c = i % 3, d = [];
    if (r > 0) d.push('M3 3H17'); if (r < 2) d.push('M3 17H17');
    if (c > 0) d.push('M3 3V17'); if (c < 2) d.push('M17 3V17');
    return `<path d="${d.join('')}"/>${dot ? '<circle cx="10" cy="10" r="1.9" class="dot"/>' : ''}`;
  }
  i = X1.indexOf(L); dot = false;
  if (i < 0 && (i = X2.indexOf(L)) >= 0) dot = true;
  if (i >= 0) {
    const path = ['M3 3L10 14L17 3', 'M3 3L14 10L3 17', 'M17 3L6 10L17 17', 'M3 17L10 6L17 17'][i];
    const dp = [[10, 6.5], [6.5, 10], [13.5, 10], [10, 13.5]][i];
    return `<path d="${path}"/>${dot ? `<circle cx="${dp[0]}" cy="${dp[1]}" r="1.9" class="dot"/>` : ''}`;
  }
  i = CI.indexOf(L);
  if (i === 0) return '<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="1.9" class="dot"/>';
  if (i === 1) return '<circle cx="10" cy="10" r="6.5"/><path d="M4 16L16 4"/>';
  if (i === 2) return '<circle cx="10" cy="12" r="5.5"/><circle cx="10" cy="3.4" r="2.1"/>';
  return '';
}
export const glyph = (L, cls = '') => `<svg class="d11-sym ${cls}" viewBox="0 0 20 20">${glyphBody(L)}</svg>`;

// one piece of the key, as Lotte drew it (letters clickable when `pick`)
export function pieceSVG(n, pick = false) {
  const t = (x, y, L) => `<g class="k ${pick ? 'pick' : ''}" data-l="${L}"><rect x="${x - 17}" y="${y - 17}" width="34" height="34"/><text x="${x}" y="${y + 8}">${L}</text></g>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" class="dot"/>`;
  let body = '';
  if (n === 1 || n === 2) {
    const s = PIECES[n];
    body = '<path class="ln" d="M45 8V127M85 8V127M8 45H122M8 85H122"/>';
    [...s].forEach((L, i) => { const x = 26 + (i % 3) * 39, y = 26 + Math.floor(i / 3) * 39; body += t(x, y, L) + (n === 2 ? dot(x + 12, y - 11) : ''); });
  } else if (n === 3 || n === 4) {
    const s = PIECES[n], P = [[65, 30], [30, 66], [100, 66], [65, 102]];
    body = '<path class="ln" d="M14 14L116 120M116 14L14 120"/>';
    [...s].forEach((L, i) => { body += t(P[i][0], P[i][1], L) + (n === 4 ? dot(P[i][0] + 12, P[i][1] - 11) : ''); });
  } else {
    body = [...CI].map((L, i) => `<g transform="translate(${8 + i * 40} 22) scale(1.6)" class="ln">${glyphBody(L)}</g>${t(24 + i * 40, 92, L)}`).join('');
  }
  return `<svg class="d11-piece" viewBox="0 0 130 ${n === 5 ? 108 : 132}">${body}</svg>`;
}
const PIECE_NAMES = ['', 'Gitteret', 'Gitteret med prikker', 'Krydset', 'Krydset med prikker', 'Lottes tre cirkler'];
export const pieceName = (n) => PIECE_NAMES[n];

// ---------- the diary window ----------
// guesses are kept while the page is open in this session (not saved: only solved pages are saved)
const GUESS = [{}, {}, {}];
let checks = [0, 0, 0], tutorialSeen = false;

// opens the diary at a page. have(n): piece n found. Resolves 'solved' when the page is done, else 'closed'.
export function openDiary(page, have, { prefill = true } = {}) {
  return new Promise((resolve) => {
    const P = PAGES[page], G = GUESS[page];
    // page 1: the letters of the first word are already worked out (Zille did those on the train)
    if (page === 0 && prefill && !Object.keys(G).length) for (const L of 'SOMMERFERIE') if (have(pieceOf(L))) G[L] = L;
    const letters = lettersOn(page);
    const m = ui.modal(`
      <div class="d11-head"><h2>Lottes dagbog · side ${page + 1} af 3</h2><span class="d11-btns"><button class="btn ghost small hint">🐾 Hint</button><button class="btn ghost small how">Hvordan?</button><button class="btn ghost small close">Luk bogen [Esc]</button></span></div>
      <div class="d11-wrap">
        <div class="d11-page"><div class="d11-date">${P.date}</div><div class="d11-text"></div><div class="d11-plain hidden"></div></div>
        <div class="d11-key"><div class="d11-keyt">Nøglen <span></span></div><div class="d11-pieces"></div></div>
      </div>
      <div class="d11-foot"><span class="d11-status"></span></div>`, 'd11-diary');
    const b = m.box, textEl = b.querySelector('.d11-text'), status = b.querySelector('.d11-status');
    let sel = null, done = false, showWrong = checks[page] >= 2;

    // the text, word by word (a word never breaks across lines)
    textEl.innerHTML = P.text.split(' ').map((w) => `<span class="d11-w">${[...w].map((ch) => (isLetter(ch)
      ? `<span class="d11-g" data-g="${ch}">${glyph(ch)}<b></b></span>`
      : `<span class="d11-p">${ch}</span>`)).join('')}</span>`).join(' ');
    const cells = [...textEl.querySelectorAll('.d11-g')];

    const drawKey = () => {
      const found = [1, 2, 3, 4, 5].filter(have);
      b.querySelector('.d11-keyt span').textContent = `(${found.length} af 5 stykker)`;
      b.querySelector('.d11-pieces').innerHTML = [1, 2, 3, 4, 5].map((n) => (have(n)
        ? `<div class="d11-kp"><i>${pieceName(n)}</i>${pieceSVG(n, true)}</div>`
        : '<div class="d11-kp miss"><i>Mangler</i><div>?</div></div>')).join('');
      b.querySelectorAll('.d11-key .k.pick').forEach((g) => { g.onclick = () => assign(g.dataset.l); });
    };
    const draw = () => {
      for (const c of cells) {
        const g = c.dataset.g, v = G[g];
        c.querySelector('b').textContent = v || '';
        c.classList.toggle('sel', g === sel);
        c.classList.toggle('bad', showWrong && !!v && v !== g);
      }
      const left = letters.filter((L) => !G[L]).length;
      status.innerHTML = left ? `${left} tegn mangler stadig et bogstav.${letters.some((L) => !have(pieceOf(L))) ? ' <b>Nogle tegn står ikke på de stykker, du har fundet.</b>' : ''}` : status.innerHTML;
    };
    const next = () => { // select the next symbol without a letter, in reading order
      const i = cells.findIndex((c) => c.dataset.g === sel);
      const order = [...cells.slice(i + 1), ...cells.slice(0, i + 1)];
      sel = order.find((c) => !G[c.dataset.g])?.dataset.g || null;
    };
    const assign = (L) => {
      if (done) return;
      if (!sel) { status.textContent = 'Klik først på et tegn i dagbogen.'; return; }
      if (!have(pieceOf(L))) { status.textContent = `Du har ikke fundet den del af nøglen, hvor ${L} står.`; sfx('wrong'); return; }
      for (const k of Object.keys(G)) if (G[k] === L) delete G[k]; // one letter belongs to one symbol
      G[sel] = L; sfx('scribble'); next(); draw(); check();
    };
    const check = () => {
      if (letters.some((L) => !G[L])) return;
      const wrong = letters.filter((L) => G[L] !== L).length;
      if (!wrong) return win();
      checks[page]++; showWrong = checks[page] >= 2; sfx('wrong');
      status.innerHTML = `Alle tegn har et bogstav, men det giver ikke mening endnu. <b>${wrong} ${wrong === 1 ? 'tegn passer' : 'tegn passer'} ikke.</b>${showWrong ? ' De er markeret med rødt.' : ' Kig efter prikkerne.'}`;
      draw();
    };
    const win = () => {
      done = true; sel = null; draw(); sfx('clue');
      b.classList.add('won');
      const plain = b.querySelector('.d11-plain');
      plain.innerHTML = P.text.toLowerCase().replace(/(^|[.!?] )(\p{L})/gu, (_m, a, c) => a + c.toUpperCase()).replace(/\b(bella|maja|lotte)\b/gi, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
      plain.classList.remove('hidden');
      status.innerHTML = '<b>Siden er knækket.</b>';
      b.querySelector('.d11-btns').innerHTML = `<button class="btn small ok">${page < 2 ? 'Læs videre' : 'Luk bogen'}</button>`;
      b.querySelector('.d11-how')?.remove();
      b.querySelector('.ok').onclick = () => end('solved');
    };
    const hint = () => {
      const L = letters.find((x) => G[x] !== x && have(pieceOf(x)));
      if (!L) { status.innerHTML = 'Fluffy snuser til siden og kigger op på dig. <b>Du mangler et stykke af nøglen.</b>'; return; }
      for (const k of Object.keys(G)) if (G[k] === L) delete G[k];
      G[L] = L; sel = L; sfx('wuf'); draw();
      cells.filter((c) => c.dataset.g === L).forEach((c) => { c.classList.add('hinted'); setTimeout(() => c.classList.remove('hinted'), 1200); });
      next(); draw(); check();
    };
    const how = () => {
      const w = b.querySelector('.d11-how');
      if (w) { w.remove(); return; }
      const d = document.createElement('div'); d.className = 'd11-how';
      d.innerHTML = `<p><b>Hvert tegn er de streger, der står rundt om bogstavet i nøglen.</b> ${glyph('A')} er stregerne om A (øverst til venstre i gitteret). ${glyph('E')} er boksen om E i midten.</p>
        <p>Har tegnet en <b>prik</b>, hører det til nøglen <b>med prikker</b>: ${glyph('N')} er N. Krydset virker på samme måde: ${glyph('S')} er S, ${glyph('W')} er W.</p>
        <p>Klik på et tegn i dagbogen. Klik så på bogstavet i nøglen, eller skriv det på tastaturet. Alle ens tegn får bogstavet på én gang.</p>`;
      b.querySelector('.d11-wrap').before(d);
    };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return end('closed'); }
      if (done) { if (e.key === 'Enter') end('solved'); return; }
      if (e.key === 'Backspace' || e.key === 'Delete') { if (sel && G[sel]) { delete G[sel]; draw(); } e.preventDefault(); return; }
      if (e.key === 'Tab' || e.key === 'ArrowRight') { e.preventDefault(); next(); draw(); return; }
      const L = e.key.length === 1 ? e.key.toUpperCase() : '';
      if (isLetter(L)) { e.preventDefault(); e.stopPropagation(); assign(L); }
    };
    const end = (r) => { window.removeEventListener('keydown', key, true); m.close(); resolve(r); };
    cells.forEach((c) => { c.onclick = () => { if (done) return; sel = c.dataset.g; draw(); if (!have(pieceOf(sel))) status.innerHTML = 'Det tegn ligner ikke noget på de stykker af nøglen, du har. <b>Der må være flere stykker på værelset.</b>'; }; });
    b.querySelector('.close').onclick = () => end('closed');
    b.querySelector('.hint').onclick = hint;
    b.querySelector('.how').onclick = how;
    window.addEventListener('keydown', key, true);
    drawKey(); next(); draw();
    if (!tutorialSeen) { tutorialSeen = true; how(); }
    if (letters.every((L) => G[L] === L)) win();
  });
}

// ---------- the letter lock on Lotte's drawer ----------
const WHEEL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
export function letterLock(answer, title, sub, hints) {
  return new Promise((resolve) => {
    const v = [...answer].map(() => 0); let tries = 0;
    const m = ui.modal(`<h2>${title}</h2><div class="sub">${sub}</div><div class="d10-lock">${v.map((_, i) => `<div class="d10-wheel" data-i="${i}"><button data-d="-1">▲</button><b>A</b><button data-d="1">▼</button></div>`).join('')}</div><div class="cf-feedback"></div><div class="row"><button class="btn try">Prøv låsen</button><button class="btn ghost close">Gå væk</button></div>`, 'd10-pad');
    const b = m.box, fb = b.querySelector('.cf-feedback');
    const drawW = () => b.querySelectorAll('.d10-wheel b').forEach((x, i) => { x.textContent = WHEEL[v[i]]; });
    b.querySelectorAll('.d10-wheel button').forEach((btn) => { btn.onclick = () => { const i = +btn.parentElement.dataset.i; v[i] = (v[i] + +btn.dataset.d + WHEEL.length) % WHEEL.length; sfx('click'); drawW(); }; });
    const done = (r) => { window.removeEventListener('keydown', key, true); m.close(); resolve(r); };
    // typing letters fills the wheels from the left
    let at = 0;
    const key = (e) => {
      const L = e.key.length === 1 ? e.key.toUpperCase() : '';
      if (WHEEL.includes(L) && L) { e.preventDefault(); e.stopPropagation(); v[at] = WHEEL.indexOf(L); at = (at + 1) % v.length; sfx('click'); drawW(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); done(false); }
    };
    window.addEventListener('keydown', key, true);
    b.querySelector('.try').onclick = () => {
      if (v.map((i) => WHEEL[i]).join('') === answer) { sfx('unlock'); done(true); return; }
      tries++; sfx('wrong');
      fb.innerHTML = hints[Math.min(tries, hints.length) - 1];
    };
    b.querySelector('.close').onclick = () => done(false);
  });
}
