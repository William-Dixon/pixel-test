// The main menu: your investigator, the investigation board, and the 24-day overview.
// "Start/Fortsæt" takes you to Rigspolitiet. From there you travel by metro and train.
import { state, save, currentDay, resetAll } from './state.js';
import { ui } from './ui.js';
import { DAYS, ACTS, BUILT, LOC_NAMES } from './content/days.js';
import { ROUTE } from './content/transit.js';
import { BOARD_PEOPLE, BOARD_LINKS } from './content/board.js';
import { unlockedDays, nextUnlock, formatCountdown, unlockTime, PREVIEW, PRESET, BY_CODE, NO_TEST_SKIP } from './time.js';
import { personDataURL, portraitDataURL, lookToPalette, dogDataURL } from './art.js';
import { openBoard } from './boardscreen.js';
import { characterCreator } from './creator.js';
import { settings, saveSettings, sfx, voice } from './audio.js';

const fmtDate = (d) => new Date(unlockTime(d)).toLocaleString('da-DK', { timeZone: 'Europe/Copenhagen', weekday: 'short', day: 'numeric', month: 'short' });

export function dayStatus(d) {
  const n = unlockedDays();
  if (state.solved[d]) return 'solved';
  if (PREVIEW && !NO_TEST_SKIP && BUILT.has(d)) return d === currentDay() ? 'open' : 'test';
  if (d <= n && d === currentDay()) return 'open';
  if (d <= n) return 'waiting'; // unlocked, but an earlier day isn't solved yet
  return 'locked';
}
const known = (d) => { const s = dayStatus(d); return s !== 'locked'; }; // no spoilers for days that haven't opened

// ---------- pieces ----------
function calendarHtml() {
  return `<div class="cal">${Array.from({ length: 24 }, (_, i) => i + 1).map((d) => {
    const st = dayStatus(d);
    const icon = st === 'solved' ? '✓' : st === 'open' ? '!' : st === 'locked' ? '' : '·';
    return `<button class="cal-cell ${st}" data-day="${d}" title="Dag ${d}"><span class="cal-n">${d}</span><span class="cal-i">${icon}</span></button>`;
  }).join('')}</div>`;
}

function dayDetailHtml(d) {
  const st = dayStatus(d), D = DAYS[d];
  if (!known(d)) return `<div class="dd-k">Dag ${d} · ${ACTS[D.act]}</div><div class="dd-t">Låst</div><p>Åbner, når du ringer til Krogh med dagens kode.</p>`;
  const clue = state.clues.find((c) => c.day === d);
  const stText = { solved: 'Løst ✓', open: 'Åben i aften', waiting: 'Åben – løs de tidligere kapitler først', test: 'TEST: kan spilles' }[st];
  return `<div class="dd-k">Dag ${d} · ${ACTS[D.act]}</div>
    <div class="dd-t">${D.title}</div>
    <div class="dd-s">${D.sub} · <span class="dd-st ${st}">${stText}</span></div>
    ${st !== 'solved' ? `<p class="dd-r"><span>Rute:</span> ${ROUTE[D.loc] || '–'}</p>` : ''}
    ${clue ? `<p class="dd-c"><b>${clue.title}</b><br>${clue.text}</p>` : ''}
    ${PREVIEW && !NO_TEST_SKIP && BUILT.has(d) ? `<div class="dd-test"><button class="btn small ghost" data-test="${d}">TEST: spil dagen forfra</button></div>` : ''}`;
}

function boardHtml() {
  const people = BOARD_PEOPLE.filter((p) => p.show(state));
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  const lines = [
    ...people.filter((p) => p.id !== 'maja').map((p) => ['maja', p.id]),
    ...BOARD_LINKS.filter(([a, b]) => byId[a] && byId[b]),
  ].filter(([a, b]) => byId[a] && byId[b]);
  const last = state.clues[state.clues.length - 1];
  if (!people.length) return '<div class="mb-cork empty"><p>Tavlen er tom. Endnu.</p></div>';
  return `<div class="mb-cork">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines.map(([a, b]) => `<line x1="${byId[a].pos[0]}" y1="${byId[a].pos[1]}" x2="${byId[b].pos[0]}" y2="${byId[b].pos[1]}"/>`).join('')}</svg>
      ${people.map((p, i) => `<div class="mb-card" style="left:${p.pos[0]}%;top:${p.pos[1]}%;--r:${((i * 37) % 9) - 4}deg"><i class="pin"></i>${p.portrait ? `<img src="${portraitDataURL(p.portrait)}" alt="">` : '<b>?</b>'}<span>${p.name.split(' ')[0]}</span></div>`).join('')}
    </div>
    ${last ? `<div class="mb-last"><span>Seneste spor · Dag ${last.day}</span><b>${last.title}</b></div>` : ''}`;
}

// the police ID card (also shown to the bouncer at Royal Arena, concert.js)
export function idCardHtml() {
  const pic = state.look ? `<div class="id-picwrap"><img class="id-pic" src="${personDataURL(lookToPalette(state.look), 'down', 9)}" alt="">${state.dog ? `<img class="id-dog" src="${dogDataURL(state.dog, 'left', 4)}" alt="" title="${state.dog.name}">` : ''}</div>` : '<div class="id-pic none">?</div>';
  const nr = (state.name || 'X').split('').reduce((a, c) => a + c.charCodeAt(0) * 37, 1201) % 9000 + 1000;
  return `<div class="idcard">
      <div class="id-top"><span class="id-crest">★</span> POLITI <span class="id-small">RIGSPOLITIET</span></div>
      <div class="id-body">${pic}
        <div class="id-info"><div class="id-name">${state.name || 'Ny efterforsker'}</div><div class="id-rank">Kriminalassistent</div>
          <div class="id-row"><span>Afd.</span>Savnede personer</div><div class="id-row"><span>Tjenestenr.</span>${nr}</div><div class="id-row"><span>Sag</span>2026-1201 · Maja Lund</div>${state.dog ? `<div class="id-row"><span>Makker</span>${state.dog.name}</div>` : ''}</div>
      </div>
    </div>`;
}

function charHtml() {
  const solved = Object.keys(state.solved).length;
  return `${idCardHtml()}
    <div class="ch-stats">
      <div><b>${solved}</b><span>kapitler løst</span></div>
      <div><b>${state.clues.length}</b><span>spor fundet</span></div>
      <div><b>${BOARD_PEOPLE.filter((p) => p.show(state)).length}</b><span>på tavlen</span></div>
    </div>`;
}

function wireCalendar(root, detail, onTest) {
  const pick = (d) => {
    root.querySelectorAll('.cal-cell').forEach((c) => c.classList.toggle('sel', +c.dataset.day === d));
    detail.innerHTML = dayDetailHtml(d);
    const tb = detail.querySelector('[data-test]'); if (tb && onTest) tb.onclick = () => onTest(+tb.dataset.test);
  };
  root.querySelectorAll('.cal-cell').forEach((c) => { c.onclick = () => pick(+c.dataset.day); c.onmouseenter = () => pick(+c.dataset.day); });
  const d = currentDay();
  pick(Math.min(24, Math.max(1, d <= unlockedDays() ? d : Object.keys(state.solved).length || 1)));
}

// The advent calendar on the office wall: the same overview as in the menu
export function openOverview() {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Dagsoversigt</h2><div class="sub">24 kapitler · ${Object.keys(state.solved).length} løst</div>
      <div class="ov">${calendarHtml()}<div class="ov-detail mn-detail"></div></div>
      <div class="row"><button class="btn">Luk</button></div>`, 'overview');
    wireCalendar(m.box, m.box.querySelector('.ov-detail'));
    const close = () => { window.removeEventListener('keydown', key); m.close(); resolve(); };
    const key = (e) => { if (e.code === 'Escape') close(); };
    m.box.querySelector('.row .btn').onclick = close;
    setTimeout(() => window.addEventListener('keydown', key), 100);
  });
}

// ---------- sound settings ----------
function soundSettings() {
  const m = ui.modal(`<h2>Lyd</h2>
    <div class="snd">
      <label><span>Musik</span><input type="range" min="0" max="100" data-k="music" value="${Math.round(settings.music * 100)}"></label>
      <label><span>Effekter &amp; stemmer</span><input type="range" min="0" max="100" data-k="sfx" value="${Math.round(settings.sfx * 100)}"></label>
      <label class="snd-mute"><input type="checkbox" ${settings.muted ? 'checked' : ''}> Slå al lyd fra</label>
    </div>
    <div class="row"><button class="btn">Luk</button></div>`, 'sound');
  m.box.querySelectorAll('input[type=range]').forEach((r) => {
    r.oninput = () => { settings[r.dataset.k] = r.value / 100; saveSettings(); };
    r.onchange = () => (r.dataset.k === 'sfx' ? voice('dorte') : null);
  });
  const mute = m.box.querySelector('input[type=checkbox]');
  mute.onchange = () => { settings.muted = mute.checked; saveSettings(); const b = document.querySelector('.hud-right .btn'); if (b) b.textContent = settings.muted ? '🔇' : '🔊'; };
  const close = () => { window.removeEventListener('keydown', key); m.close(); };
  const key = (e) => { if (e.code === 'Escape') { e.stopPropagation(); close(); } };
  m.box.querySelector('.row .btn').onclick = close;
  setTimeout(() => window.addEventListener('keydown', key, true), 100);
}

// ---------- the menu ----------
// resolves with { action: 'play' | 'resume' | 'test' | 'home', day? }
export function openMenu({ inGame = false, onLook } = {}) {
  return new Promise((resolve) => {
    const n = unlockedDays(), d = currentDay(), nx = nextUnlock();
    const started = !!state.name;
    const solvedCount = Object.keys(state.solved).length;

    let status, btn = '', countTo = null;
    if (n === 0) {
      status = '<div class="st-k">Sagen åbner</div><div class="st-v">tirsdag d. 1. december kl. 19:00</div><div class="st-count" id="cd"></div>';
      countTo = unlockTime(1);
    } else if (d > 24) {
      status = '<div class="st-k">Sagen er opklaret</div><div class="st-v">Tak for din indsats, kriminalassistent.</div>';
      btn = 'Gå på arbejde';
    } else if (d <= n) {
      status = `<div class="st-k">I aften · Dag ${d}</div><div class="st-v">${DAYS[d].title}</div><div class="st-w">${DAYS[d].sub}</div><div class="st-r">${ROUTE[DAYS[d].loc] || ''}</div>`;
      btn = started && solvedCount ? 'Fortsæt efterforskningen' : 'Start efterforskningen';
    } else if (!nx && PREVIEW && !BY_CODE) {
      status = '<div class="st-k">Alle byggede kapitler er løst</div><div class="st-w">TEST: vælg en dag i oversigten for at spille den igen.</div>';
      btn = 'Gå på arbejde';
    } else if (!nx) { // ✏️ waiting for the next code
      status = `<div class="st-k">Dagens kapitel er løst</div><div class="st-w">Har du næste kode? Ring til Krogh fra telefonen derhjemme.</div><div class="st-r">🏠 Gå hjem → telefonen på sofabordet</div>`;
      btn = 'Gå på arbejde';
    } else {
      status = `<div class="st-k">Dagens kapitel er løst</div><div class="st-w">Næste kapitel åbner om</div><div class="st-count" id="cd"></div>`;
      btn = 'Gå på arbejde'; countTo = nx.at;
    }

    if (inGame && btn) btn = 'Til Politigården';
    const o = document.createElement('div');
    o.className = 'menu';
    o.innerHTML = `
      <div class="mn-inner">
        <header class="mn-head">
          <div class="mn-brand"><div class="mn-pre">RIGSPOLITIET · AFDELING FOR SAVNEDE PERSONER</div><div class="mn-title">SAGEN<span>KOLDE SPOR</span></div></div>
          <div class="mn-status">${status}</div>
        </header>
        <main class="mn-grid">
          <section class="mn-card mn-char"><h3>Din efterforsker</h3><div class="ch-wrap">${charHtml()}</div>
            ${state.look ? '<button class="btn small ghost ch-edit">Skift udseende</button>' : ''}</section>
          <section class="mn-card mn-board" tabindex="0" title="Åbn tavlen"><h3>Efterforskningstavlen <span class="mn-cnt">${state.clues.length} spor</span></h3>${boardHtml()}<button class="btn small ghost mb-open">Åbn tavlen [T]</button></section>
          <section class="mn-card mn-days"><h3>Dagsoversigt <span class="mn-cnt">${solvedCount}/24 løst</span></h3>${calendarHtml()}<div class="mn-detail"></div></section>
        </main>
        <footer class="mn-foot">
          ${btn ? `<button class="btn mn-go" id="go">${btn}</button>` : ''}
          ${state.flags.prolog && n > 0 ? '<button class="btn ghost" id="home">🏠 Gå hjem</button>' : ''}
          ${inGame ? '<button class="btn ghost" id="resume">Tilbage til spillet [Esc]</button>' : ''}
          <button class="btn ghost" id="snd">🔊 Lyd</button>
          <div class="mn-progress"><div class="mn-bar"><i style="width:${(solvedCount / 24) * 100}%"></i></div><span>${solvedCount} af 24 kapitler løst · nyt kapitel, når du ringer til Krogh med dagens kode</span></div>
        </footer>
        ${PREVIEW ? `<div class="mn-testbar">TESTVERSION · ${BY_CODE ? 'dagene åbner med koder' : 'alle byggede dage er åbne'} · <a href="#" id="rst">nulstil fremskridt</a></div>` : ''}
      </div>`;
    document.getElementById('ui').append(o);
    o.addEventListener('keydown', (e) => e.stopPropagation());

    const finish = (r) => { window.removeEventListener('keydown', key); clearTimeout(timer); o.classList.add('out'); setTimeout(() => o.remove(), 250); resolve(r); };
    const key = (e) => {
      if (document.querySelector('.modal-back')) return; // the board or creator is open on top
      if (e.code === 'Escape' && inGame) finish({ action: 'resume' });
      if (e.code === 'KeyT' && !e.target.matches?.('input')) openBoard();
    };
    window.addEventListener('keydown', key);

    // test build: play a built day from scratch
    const onTest = (day) => {
      delete state.solved[day];
      Object.keys(state.flags).filter((k) => k.startsWith(`d${day}_`)).forEach((k) => delete state.flags[k]);
      state.clues = state.clues.filter((c) => c.day !== day);
      if (state.seenIntro) delete state.seenIntro[day];
      state.testDay = day;
      if (!state.name) state.name = 'Tester';
      save(); finish({ action: 'test', day });
    };
    wireCalendar(o.querySelector('.mn-days'), o.querySelector('.mn-days .mn-detail'), PREVIEW && !NO_TEST_SKIP ? onTest : null);

    const bd = o.querySelector('.mn-board');
    bd.onclick = () => openBoard();
    bd.onkeydown = (e) => { if (e.code === 'Enter') openBoard(); };
    const ed = o.querySelector('.ch-edit');
    if (ed) ed.onclick = async () => { await characterCreator(true); o.querySelector('.ch-wrap').innerHTML = charHtml(); onLook?.(); };
    const rst = o.querySelector('#rst'); if (rst) rst.onclick = (e) => { e.preventDefault(); resetAll(); };
    const resume = o.querySelector('#resume'); if (resume) resume.onclick = () => finish({ action: 'resume' });
    o.querySelector('#snd').onclick = soundSettings;
    const home = o.querySelector('#home'); if (home) home.onclick = () => finish({ action: 'home' }); // straight to her flat on Lærkevej

    const go = o.querySelector('#go');
    if (go) { go.onclick = () => finish({ action: 'play' }); go.focus({ preventScroll: true }); }

    // countdown
    const cd = o.querySelector('#cd');
    let timer = null;
    if (cd && countTo) {
      const tick = () => {
        if (!o.isConnected) return;
        const ms = countTo - Date.now();
        if (ms <= 0) { finish({ action: 'reload' }); return; }
        cd.textContent = formatCountdown(ms); timer = setTimeout(tick, 1000);
      };
      tick();
    }
  });
}
