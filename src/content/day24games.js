// DAY 24 · all the puzzles (the story around them is in day24.js). Each one opens a window and resolves true (solved) or false (closed).
//   lockGame    the padlock, pin by pin, only while the wind covers the noise
//   searchGame  the dark annex by torchlight: Maja's seven scratched number pairs · cipherGame her episode code → RADIOEN
//   tapeGame    Birthe's Christmas cassette: find the five places where Maja recorded over the carols
//   trackGame   the footprints: he walked backwards · hatchGame the four-wheel lock under the rug
//   knockGame   Maja's knocking rhythm · accuseGame Henrik in the tunnel: find the lie, break it with the right evidence
//   chaseGame   the dog after Henrik · iceGame thin ice, the dog growls the number of thin plates around you · ropeGame pull him up
//   episodeGame cutting afsnit 48 · airing who is listening · sunrise everyone on the jetty · polaroid the wedding photo
import { ui } from '../ui.js';
import { state } from '../state.js';
import { sfx, music } from '../audio.js';
import { portraitDataURL } from '../art.js';
import { EPISODES, codeLetter } from './episodes.js';
import { face, HENRIK_NOW } from './faces.js';

const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const BOT = import.meta.env.VITE_PREVIEW ? (window.__d24 = {}) : {}; // (only the automated test reads this)
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// one window: html, a key handler, a frame loop – everything is cleaned up when it closes
function open(html, cls = '', { esc = true } = {}) {
  let resolve, alive = true, onKey = null, onUp = null, raf = 0;
  const done = new Promise((r) => { resolve = r; });
  const m = ui.modal(html, `d22-modal d24 ${cls}`), box = m.box, $ = (q) => box.querySelector(q);
  const down = (e) => { e.stopPropagation(); if (e.key === 'Escape') { if (esc) end(false); return; } onKey?.(e); };
  const up = (e) => { onUp?.(e); };
  window.addEventListener('keydown', down, true); window.addEventListener('keyup', up, true);
  function end(ok) { if (!alive) return; alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); m.close(); resolve(ok); }
  const c = $('.close'); if (c) c.onclick = () => end(false);
  return { m, box, $, $$: (q) => [...box.querySelectorAll(q)], end, done, key: (f, g) => { onKey = f; onUp = g; }, get alive() { return alive; },
    loop(fn) { let last = performance.now(); const t = (now) => { if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now / 1000); if (alive) raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); },
    win(text, label = 'Videre') { const f = $('.fb'); if (f && text) f.innerHTML = text; const row = $('.row'); row.innerHTML = `<button class="btn go">${label}</button>`; const b = row.firstChild; b.onclick = () => end(true); setTimeout(() => b.focus?.(), 250); } };
}
const FB = '<div class="cf-feedback fb"></div>';
const CLOSE = '<div class="row"><button class="btn ghost close">Luk</button></div>';
const isPress = (e) => ['Space', 'Enter', 'KeyE'].includes(e.code) && !e.repeat;

// ================= the padlock =================
export function lockGame() {
  const w = open(`<h2>Hængelåsen</h2><div class="sub">Fire stifter. Tryk <b>mellemrum</b>, når stiften er i det gule felt – men kun mens det blæser. I stilhed kan han høre hvert klik.</div>
    <div class="d24-lock"><div class="d24-pins">${[0, 1, 2, 3].map((i) => `<div class="pin" data-i="${i}"><i class="zone"></i><i class="bolt"></i></div>`).join('')}</div>
    <div class="d24-wind"><span class="wl">Vinden</span><div class="bar"><i></i></div><span class="nl">Støj</span><div class="bar noise"><i></i></div></div></div>${FB}<div class="row"><button class="btn ghost close">Luk</button><button class="btn press">Tryk [mellemrum]</button></div>`);
  let i = 0, noise = 0, t0 = performance.now() / 1000, gust = 0, pos = 0, was = false;
  const pins = w.$$('.pin');
  const press = () => {
    if (i > 3) return;
    if (gust < 0.55) {
      noise += 36; sfx('unlock');
      w.$('.fb').innerHTML = noise >= 100 ? '❌ En stol skraber inde i huset. Du holder vejret. Ét minut. To. Så bliver der stille igen – men stifterne er faldet ned.' : '❌ KLIK. Det gav genlyd i stilheden. Vent på vinden.';
      if (noise >= 100) { noise = 0; i = 0; pins.forEach((p) => p.classList.remove('ok')); sfx('wrong'); }
      return;
    }
    if (Math.abs(pos - 0.5) < 0.12) { pins[i].classList.add('ok'); sfx('relay'); i++; w.$('.fb').innerHTML = `✓ Stift ${i} af 4.`; if (i === 4) { sfx('unlock'); w.$('.press')?.remove(); w.win('<b>Klik.</b> Bøjlen giver efter. Låsen er iskold i din hånd. Du lægger den i lommen.'); } } else { sfx('tick'); noise = Math.min(90, noise + 8); w.$('.fb').innerHTML = 'Stiften gled ned igen. Prøv en gang til.'; }
  };
  w.key((e) => { if (isPress(e)) { e.preventDefault(); if (i > 3) w.$('.go')?.click(); else press(); } });
  w.$('.press').onclick = press;
  w.loop((dt, now) => {
    const t = now - t0, g = Math.sin(t * 1.25 - 1.2); gust = Math.max(0, Math.min(1, 0.5 + g * 0.9)); // ~2.6 s of wind, ~2.4 s of silence
    if (gust > 0.55 && !was) sfx('wind'); was = gust > 0.55;
    noise = Math.max(0, noise - dt * 3);
    if (i < 4) { pos = 0.5 + 0.5 * Math.sin(t * (2.3 + i * 0.55)); pins[i].querySelector('.bolt').style.bottom = `${pos * 86}%`; }
    w.$('.d24-wind .bar i').style.width = `${gust * 100}%`; w.$('.d24-wind .bar').classList.toggle('on', gust > 0.55); w.$('.noise i').style.width = `${noise}%`;
    BOT.lock = gust > 0.6 && Math.abs(pos - 0.5) < 0.1;
  });
  return w.done;
}

// ================= the annex by torchlight =================
// Maja scratched one pair of numbers now and then, each with the day she did it. In order of days they spell the word.
export const PAIRS = [
  { d: 2, p: [13, 4], x: 23, y: 47, at: 'på sengestolpen' }, { d: 5, p: [12, 2], x: 150, y: 30, at: 'i vindueskarmen' }, { d: 9, p: [17, 1], x: 97, y: 55, at: 'under bordpladen' },
  { d: 12, p: [1, 2], x: 186, y: 66, at: 'på en suppedåse' }, { d: 15, p: [26, 5], x: 58, y: 27, at: 'bag det løse tapet' }, { d: 19, p: [2, 4], x: 128, y: 94, at: 'i gulvbrættet' }, { d: 22, p: [1, 5], x: 212, y: 30, at: 'på dørkarmen' },
];
export const WORD = PAIRS.map((x) => codeLetter(...x.p)).join('');
function paintAnnex(g) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(0, 0, 240, 74, '#8a7a62'); for (let x = 0; x < 240; x += 12) R(x, 0, 1, 74, '#77684f'); for (let y = 6; y < 74; y += 12) for (let x = 5; x < 240; x += 12) R(x + ((y / 12 | 0) % 2) * 6, y, 2, 3, '#96866c');
  R(0, 72, 240, 3, '#4a3626'); R(0, 75, 240, 35, '#6a4a30'); for (let y = 80; y < 110; y += 7) R(0, y, 240, 1, '#543a24'); for (let i = 0; i < 9; i++) R(13 + i * 27, 75 + (i % 5) * 7, 1, 7, '#543a24');
  R(8, 56, 66, 22, '#5a3e29'); R(12, 48, 60, 12, '#7a8a9a'); R(12, 52, 60, 10, '#8a3340'); R(12, 56, 60, 2, '#a85a5a'); R(13, 45, 18, 7, '#e9e3d0'); R(20, 34, 5, 44, '#4a3222'); R(72, 44, 5, 34, '#4a3222');
  for (let k = 0; k < 23; k++) { const x = 82 + (k % 12) * 4, y = k < 12 ? 12 : 22; R(x, y, 1, 7, '#3a2c20'); } // 23 days
  R(86, 58, 40, 3, '#9a7048'); R(88, 61, 3, 18, '#7a5636'); R(121, 61, 3, 18, '#7a5636'); R(93, 46, 24, 12, '#5a3a24'); R(95, 48, 9, 8, '#c9b79d'); R(106, 48, 9, 3, '#1c1f26'); R(106, 53, 3, 3, '#e9e3d0'); R(111, 53, 3, 3, '#e9e3d0'); R(114, 38, 1, 8, '#a8b0bc');
  R(134, 14, 32, 22, '#e9e3d0'); R(136, 16, 28, 16, '#0f1a30'); R(149, 16, 2, 16, '#e9e3d0'); R(140, 19, 1, 1, '#fff'); R(156, 22, 1, 1, '#fff'); R(133, 34, 34, 4, '#d8d0b8');
  R(174, 58, 30, 2, '#7a5636'); for (let i = 0; i < 5; i++) { R(175 + i * 6, 48 + (i % 2), 5, 10, i % 3 ? '#c4232b' : '#d9a441'); R(175 + i * 6, 51 + (i % 2), 5, 3, '#f4f1ea'); } R(182, 62, 8, 12, '#c4232b'); R(182, 66, 8, 4, '#f4f1ea');
  R(210, 10, 26, 65, '#4a3222'); R(213, 13, 20, 62, '#6d4a34'); R(230, 42, 2, 4, '#d9b45e'); R(150, 78, 18, 12, '#8a6a44'); R(150, 78, 18, 3, '#a98a5a');
}
export function searchGame(found, onFind) {
  const w = open(`<h2>Annekset · lommelygten</h2><div class="sub">Sengen er tom, men stadig varm. Maja har siddet her i 24 dage. Flyt musen for at lyse, og klik på det, hun har efterladt. <b class="cnt"></b></div>
    <canvas class="d24-dark" width="960" height="440"></canvas>${FB}${CLOSE}`, 'd22-wide');
  const cv = w.$('canvas'), g = cv.getContext('2d'), base = document.createElement('canvas'); base.width = 240; base.height = 110; paintAnnex(base.getContext('2d'));
  let mx = 480, my = 220;
  const cnt = () => { w.$('.cnt').textContent = `${Object.keys(found).length} af ${PAIRS.length} ridser fundet`; };
  cnt();
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 960 / r.width, (e.clientY - r.top) * 440 / r.height]; };
  cv.onpointermove = (e) => { [mx, my] = pos(e); };
  const SAY = [[78, 8, 56, 24, 'Streger i tapetet. Treogtyve. Én for hver dag. Den fireogtyvende nåede hun ikke.'], [92, 44, 26, 15, 'En gammel transistorradio med båndoptager. Birthes. Den er slukket.'], [10, 40, 64, 20, 'Tæpperne fra Netto. Under hovedpuden: en varmedunk. Den er stadig lunken.'], [148, 76, 22, 16, 'En kasse med bøger. "Krimier, H.B." Maja har skrevet anmeldelser i margenen. De er ikke pæne.']];
  cv.onclick = (e) => {
    [mx, my] = pos(e); const x = mx / 4, y = my / 4;
    const i = PAIRS.findIndex((p, k) => !found[k] && Math.hypot(p.x - x, p.y - y) < 9);
    if (i >= 0) {
      found[i] = true; onFind?.(i); sfx('scribble'); cnt();
      w.$('.fb').innerHTML = `✏️ Ridset ind ${PAIRS[i].at}: <b>${PAIRS[i].p.join('·')}</b> – og ved siden af, meget småt: <b>dag ${PAIRS[i].d}</b>.`;
      if (Object.keys(found).length === PAIRS.length) { sfx('clue'); w.win('Syv talpar og syv dage. To tal med en prik imellem … <b>Majas egen kode.</b> Den fra kælderen på Lærkevej: afsnit · bogstav.'); }
      return;
    }
    const s = SAY.find(([a, b, c, d]) => x >= a && x < a + c && y >= b && y < b + d); w.$('.fb').textContent = s ? s[4] : '';
  };
  let still = 0;
  w.loop((dt, now) => {
    g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.drawImage(base, 0, 0, 960, 440);
    PAIRS.forEach((p, i) => {
      const near = Math.hypot(p.x * 4 - mx, p.y * 4 - my); if (!found[i] && near > 120) return;
      g.font = '30px VT323, monospace'; g.textAlign = 'center'; g.fillStyle = found[i] ? '#ffd84a' : `rgba(250,240,215,${Math.min(1, (130 - near) / 70)})`; g.strokeStyle = '#1a120a'; g.lineWidth = 4;
      g.globalAlpha = found[i] ? 1 : Math.max(0, Math.min(1, (130 - near) / 60)); g.strokeText(p.p.join('·'), p.x * 4, p.y * 4 + 8); g.fillText(p.p.join('·'), p.x * 4, p.y * 4 + 8); g.globalAlpha = 1;
    });
    const fl = 1 + Math.sin(now * 9) * 0.015, r = 150 * fl;
    const gr = g.createRadialGradient(mx, my, 20, mx, my, r); gr.addColorStop(0, 'rgba(4,6,14,0)'); gr.addColorStop(0.65, 'rgba(4,6,14,0.35)'); gr.addColorStop(1, 'rgba(4,6,14,0.965)');
    g.fillStyle = gr; g.fillRect(0, 0, 960, 440);
    still += dt; if (still > 75) { const p = PAIRS.find((_, i) => !found[i]); if (p) { w.$('.fb').textContent = `${D()} snuser intenst ${p.at}.`; still = 45; } }
  });
  return w.done;
}
export function cipherGame() {
  const notes = shuffle(PAIRS);
  const w = open(`<h2>Majas sidste kode</h2><div class="sub">Samme nøgle som sedlen fra kælderen: første tal er afsnittet, andet tal er bogstavet i titlen (uden mellemrum). Hvert talpar har en dag. Hvad skrev hun?</div>
    <div class="d24-ciph"><div class="d24-scr">${notes.map((p) => `<div><b>${p.p.join('·')}</b><span>dag ${p.d}</span></div>`).join('')}</div>
    <ol class="d24-eps">${EPISODES.map((e) => `<li>${e}</li>`).join('')}</ol></div>
    <div class="d24-word">${PAIRS.map((_, i) => `<input maxlength="1" data-i="${i}" autocomplete="off">`).join('')}</div>${FB}<div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Tjek</button></div>`, 'd22-wide');
  const inp = w.$$('input'); let tries = 0;
  inp.forEach((el, i) => { el.oninput = () => { el.value = el.value.toUpperCase(); if (el.value) { sfx('tick'); inp[i + 1]?.focus(); } }; });
  const check = () => {
    const v = inp.map((x) => x.value).join('');
    if (v === WORD) { sfx('solved'); inp.forEach((x) => { x.disabled = true; x.classList.add('ok'); }); w.win('<b>RADIOEN.</b> Han har ledt efter den hver dag. Den stod på bordet og spillede julesange.'); return; }
    tries++; sfx('wrong');
    const same = [...v].sort().join('') === [...WORD].sort().join('');
    w.$('.fb').innerHTML = same ? '❌ Bogstaverne er rigtige. Men rækkefølgen? Kig på dagene.' : `❌ Ikke helt.${tries > 1 ? ' Eksempel: 13·4 = afsnit 13, "Sporet i sneen": S-P-O-<b>R</b>.' : ''}`;
  };
  w.$('.ok').onclick = check;
  w.key((e) => { if (e.key === 'Enter') { if (w.$('.go')) w.end(true); else check(); } else if (e.key === 'Backspace' && document.activeElement?.value === '') inp[+document.activeElement.dataset.i - 1]?.focus(); });
  setTimeout(() => inp[0].focus(), 60);
  return w.done;
}

// ================= Birthe's Christmas cassette =================
export const CLIPS = [
  { a: 21, b: 33, d: 3, t: [['Maja', 'Hvorfor er jeg her, Henrik?'], ['Henrik', 'Drik nu din te. … Jeg gør dig ikke noget. Jeg skal bare have ro til at tænke.']] },
  { a: 74, b: 86, d: 8, t: [['Maja', 'Hvad var der i tasken ved laden?'], ['Henrik', 'Penge. Fire hundrede tusind. De lå bare der, i kosterlageret. Birthe var syg, og jeg … jeg ville bare have, at hun fik lov at beholde huset her.']] },
  { a: 129, b: 142, d: 13, t: [['Maja', 'Og Lotte?'], ['Henrik', 'Hun stod der med sin cykel. Den røde hjelm. Sytten år. Jeg sagde, at jeg vidste, hvor hendes mor boede. Jeg kan stadig høre mig selv sige det.']] },
  { a: 190, b: 203, d: 18, t: [['Maja', 'Hvem stoppede eftersøgningen?'], ['Henrik', 'Det gjorde jeg. Rask var på Bornholm. Jeg skrev hans navn og satte "e.f." foran mit eget nummer. Tre dage. Så holdt de op med at lede efter hende.']] },
  { a: 252, b: 268, d: 23, t: [['Henrik', 'Hun har skrevet til mig i aften. Din kriminalassistent. "Krogh har sendt os alle på juleferie."'], ['Henrik', '(han ler, helt stille) Tredive år har jeg kendt Birgitte Krogh. Hun har aldrig givet nogen juleferie.'], ['Henrik', 'De kommer i morgen, Maja. Så vi to må hellere stå tidligt op.']] },
];
export function tapeGame() {
  const w = open(`<h2>"Julesange 1989 – Birthes"</h2><div class="sub">Side B. Glade jul på klokkespil. Men Maja har trykket REC. Spol, og <b>kig på nålen</b>: Musik svinger jævnt, en stemme gør ikke. Tryk ▶, når du er dér. <b class="cnt">0 af 5 fundet</b></div>
    <div class="d24-deck"><div class="reels"><i class="r1"></i><i class="r2"></i><span>JULESANGE 1989</span></div><div class="ctr">000</div><canvas class="vu" width="240" height="84"></canvas></div>
    <div class="d24-bar"><i class="head"></i></div>
    <div class="d24-keys"><button class="btn rw">◀◀ hold</button><button class="btn pl">▶ Afspil</button><button class="btn ff">hold ▶▶</button></div><div class="d24-says"></div>${FB}${CLOSE}`, 'd22-wide');
  let pos = 0, dir = 0, playing = false, got = {}, ang = 0, needle = 0, tick = 0, idle = 0;
  const vu = w.$('.vu'), g = vu.getContext('2d'), clipAt = () => CLIPS.findIndex((c) => pos >= c.a && pos <= c.b);
  const stop = () => { playing = false; music(null); w.$('.pl').textContent = '▶ Afspil'; };
  const play = () => {
    if (playing) return stop();
    dir = 0; const i = clipAt();
    if (i >= 0 && !got[i]) {
      got[i] = true; idle = 0; sfx('relay'); music(null);
      const n = Object.keys(got).length; w.$('.cnt').textContent = `${n} af 5 fundet`;
      const mk = document.createElement('b'); mk.style.left = `${(CLIPS[i].a + CLIPS[i].b) / 6}%`; w.$('.d24-bar').append(mk);
      w.$('.d24-says').innerHTML = `<small>Musikken bliver klippet over. Et klik. Dag ${CLIPS[i].d}:</small>${CLIPS[i].t.map(([a, b]) => `<p><b>${a}:</b> ${b}</p>`).join('')}`;
      if (n === 5) { stop(); sfx('solved'); w.win('<b>Hans egen stemme. Alt sammen.</b> Pengene, laden, truslen, ordren. Optaget af Maja, lige for næsen af ham.'); }
      return;
    }
    playing = true; music('gladejul'); w.$('.pl').textContent = '■ Stop';
    w.$('.d24-says').innerHTML = i >= 0 ? `<small>Dag ${CLIPS[i].d} – den har du hørt.</small>` : '<small>♪ Glade jul på klokkespil. En nål knitrer. Ingen stemme her.</small>';
  };
  const hold = (el, v) => { el.onpointerdown = () => { stop(); dir = v; }; el.onpointerup = el.onpointerleave = () => { if (dir === v) dir = 0; }; };
  hold(w.$('.rw'), -1); hold(w.$('.ff'), 1); w.$('.pl').onclick = play;
  w.key((e) => { if (e.code === 'ArrowLeft') { if (!e.repeat) stop(); dir = -1; } else if (e.code === 'ArrowRight') { if (!e.repeat) stop(); dir = 1; } else if (isPress(e)) { e.preventDefault(); if (w.$('.go')) w.end(true); else play(); } }, (e) => { if (e.code.startsWith('Arrow')) dir = 0; });
  w.loop((dt, now) => {
    if (dir || playing) { pos = Math.max(0, Math.min(300, pos + (dir ? dir * 26 : 1.6) * dt)); ang += (dir ? dir * 9 : 1.4) * dt; }
    const voice = clipAt() >= 0, on = dir || playing;
    tick += dt; if (dir && tick > (voice ? 0.05 + Math.random() * 0.12 : 0.13)) { tick = 0; sfx(voice ? 'scribble' : 'tick'); }
    const target = !on ? 0 : voice ? (Math.sin(now * 3.1) * Math.sin(now * 17) > 0.1 ? 0.95 : 0.08) : 0.45 + Math.sin(now * 5) * 0.14;
    needle += (target - needle) * Math.min(1, dt * 14);
    g.fillStyle = '#efe2b8'; g.fillRect(0, 0, 240, 84); g.fillStyle = '#c4232b'; g.fillRect(168, 14, 56, 4); g.fillStyle = '#3a2f20'; for (let i = 0; i <= 10; i++) g.fillRect(16 + i * 20, 20, 2, 8);
    g.font = '18px VT323, monospace'; g.fillText('VU', 110, 46); g.strokeStyle = '#1b1d24'; g.lineWidth = 3; g.beginPath(); g.moveTo(120, 96); const a = -Math.PI * (0.82 - needle * 0.64); g.lineTo(120 + Math.cos(a) * 86, 96 + Math.sin(a) * 86); g.stroke();
    w.$('.ctr').textContent = String(Math.round(pos)).padStart(3, '0'); w.$('.head').style.left = `${pos / 3}%`; w.$('.r1').style.transform = w.$('.r2').style.transform = `rotate(${ang}rad)`;
    idle += dt; if (idle > 40 && !w.$('.go')) { idle = 0; const c = CLIPS.find((_, i) => !got[i]); w.$('.fb').textContent = `${D()} løfter ørerne, når tælleren er omkring ${Math.round((c.a + c.b) / 20) * 10}.`; }
    BOT.tape = { pos, next: CLIPS.findIndex((_, i) => !got[i]) };
  });
  return w.done.then((r) => { music(null); return r; });
}

// ================= the footprints =================
export function trackGame() {
  // a strip of prints seen from above, walking to the left (towards the fjord). back: toes deepest, short steps, snow dragged the other way
  const strip = (back, id) => { const step = back ? 62 : 96; let s = ''; for (let i = 0; i < (back ? 8 : 5); i++) { const x = 30 + i * step, y = i % 2 ? 74 : 34; s += `<g transform="translate(${x} ${y})"><path d="M0 8Q0 0 12 0H22L26 3H40Q50 4 50 12Q50 20 40 21H26L22 24H12Q0 24 0 16Z" fill="#8fa0b8"/>${back ? '<ellipse cx="9" cy="12" rx="8" ry="9" fill="#4a5a74"/><path d="M-12 6l-8-3M-12 12h-10M-12 18l-8 3" stroke="#eef4fb" stroke-width="3"/>' : '<ellipse cx="41" cy="12" rx="8" ry="8" fill="#4a5a74"/><path d="M58 6l8-3M58 12h10M58 18l8 3" stroke="#eef4fb" stroke-width="3"/>'}</g>`; } return `<svg viewBox="0 12 ${id === 's3' ? 540 : 372} 106" class="d24-strip" id="${id}"><rect width="540" height="118" fill="#cbd6e4"/>${s}<text x="8" y="112" font-size="13" fill="#5a6a82">← fjorden</text><text x="${id === 's3' ? 488 : 322}" y="112" font-size="13" fill="#5a6a82">huset →</text></svg>`; };
  const Q = [
    { q: 'Hvor er Henriks spor <b>dybest</b>?', a: ['Ved hælen', 'Ved tåspidsen'], ok: 1, why: 'Når man går forlæns, lander man på hælen. Han landede på tæerne.' },
    { q: 'Hvordan er <b>skridtene</b>?', a: ['Lange, som når man har travlt', 'Korte og forsigtige'], ok: 1, why: 'En mand på flugt tager lange skridt. De her er korte. Han kunne ikke se, hvor han gik.' },
    { q: 'Hvor er den <b>løse sne</b> skubbet hen?', a: ['Ud mod fjorden, foran tæerne', 'Ind mod huset, bag hælen'], ok: 0, why: 'Skoen er trukket baglæns ud af sneen. Han gik den anden vej.' },
    { q: 'Så hvad betyder det?', a: ['Han er flygtet ud over isen', 'Han gik først derud og løb så hjem', 'Han gik baglæns fra broen og ind i huset – og er her endnu', 'Sporene er fra i går'], ok: 2, why: 'Et af de ældste tricks i bogen. Han har selv undervist i det på politiskolen.' },
  ];
  const w = open(`<h2>Fodsporene mod isen</h2><div class="sub">Hassan går en tur i sneen ved siden af, først forlæns, så baglæns. Sammenlign med Henriks spor. Alle tåspidser peger mod fjorden.</div>
    <div class="d24-tr"><div class="two"><div><p>Hassan, <b>forlæns</b></p>${strip(false, 's1')}</div><div><p>Hassan, <b>baglæns</b></p>${strip(true, 's2')}</div></div><p class="hen">Henriks spor</p>${strip(true, 's3')}</div><div class="d24-q"></div>${FB}${CLOSE}`, 'd22-wide');
  let k = 0;
  const ask = () => {
    const q = Q[k]; w.$('.d24-q').innerHTML = `<p>${k + 1}/4 · ${q.q}</p>${q.a.map((a, i) => `<button class="btn small ghost" data-a="${i}">${a}</button>`).join('')}`;
    w.$$('[data-a]').forEach((b) => b.onclick = () => {
      if (+b.dataset.a !== q.ok) { sfx('wrong'); w.$('.fb').textContent = '❌ Kig en gang til på de tre striber. Hvilken af Hassans ligner?'; return; }
      sfx('tick'); w.$('.fb').textContent = `✓ ${q.why}`; k++;
      if (k < Q.length) ask(); else { sfx('solved'); w.$('.d24-q').innerHTML = ''; w.win(`<b>Han er her endnu.</b> ${q.why}`); }
    });
  };
  ask(); return w.done;
}

// ================= the hatch =================
export function hatchGame(knows) {
  const d = [0, 0, 0, 0];
  const w = open(`<h2>Lemmen under gulvtæppet</h2><div class="sub">En tung egelem med en messinglås. Fire hjul. ${knows ? 'Birthe skrev: <i>"Koden er dagen, vi mødtes. H. glemmer den hvert år, så jeg har syet den."</i>' : 'Nogen i huset må have skrevet koden ned.'}</div>
    <div class="d24-wheels">${d.map((_, i) => `<div><button class="btn small" data-u="${i}">▲</button><b data-w="${i}">0</b><button class="btn small" data-n="${i}">▼</button></div>`).join('')}</div>${FB}<div class="row"><button class="btn ghost close">Luk</button><button class="btn ok">Træk i ringen</button></div>`);
  const show = () => d.forEach((v, i) => { w.$(`[data-w="${i}"]`).textContent = v; });
  const turn = (i, v) => { d[i] = (d[i] + v + 10) % 10; sfx('tick'); show(); };
  w.$$('[data-u]').forEach((b) => b.onclick = () => turn(+b.dataset.u, 1)); w.$$('[data-n]').forEach((b) => b.onclick = () => turn(+b.dataset.n, -1));
  const HINT = { 4471: '4471. Hans tjenestenummer. Nej. Det her er ikke hans lås. Det er Birthes.', 1203: '12/3. Birthes fødselsdag. Tæt på hende – men "dagen, vi mødtes".', 1978: '1978. Året, de blev gift. Men mødtes gør man jo først.', 1976: '1976 er året. Hvilken <b>dag</b> brænder man bål på stranden?', 2406: 'Skt. Hans <i>dag</i> er den 24. Men bålet tænder man aftenen før.', 1989: 'Nej. Det er bare året på billedet.', 2412: 'Juleaften? Så havde han kunnet huske det.', 1507: 'Lottes nat. Birthe vidste intet om den.' };
  w.$('.ok').onclick = () => {
    const v = d.join('');
    if (v === '2306') { sfx('unlock'); w.$('.d24-wheels').classList.add('ok'); w.win('<b>23/6. Sankt Hans aften.</b> Hjulene falder på plads. Lemmen giver sig med et suk, og kold luft slår op i ansigtet på dig. Den lugter af jord.'); return; }
    sfx('wrong'); w.$('.fb').innerHTML = `❌ ${HINT[v] || HINT[+v] || 'Låsen rokker sig ikke.'}`;
  };
  w.key((e) => { if (/^\d$/.test(e.key)) { d.push(+e.key); d.shift(); sfx('tick'); show(); } else if (e.key === 'Enter') { e.preventDefault(); if (w.$('.go')) w.end(true); else w.$('.ok').click(); } });
  return w.done;
}

// ================= the knocking =================
const RH = [{ n: 'Tre korte', p: [0, 0.4, 0.8] }, { n: 'Kendingsmelodien, første halvdel', p: [0, 0.35, 0.7, 1.4, 1.75] }, { n: 'Hele kendingsmelodien', p: [0, 0.35, 0.7, 1.4, 1.75, 2.45, 3.15] }];
export function knockGame() {
  const w = open(`<h2>Bank, bank, bank</h2><div class="sub">Der er nogen bag jerndøren. Bank den samme rytme tilbage med <b>mellemrum</b>, så hun ved, at du har lyttet.</div>
    <div class="d24-door"><div class="wave"></div><div class="who">…</div></div><div class="d24-beats"></div>${FB}<div class="row"><button class="btn ghost close">Luk</button><button class="btn ghost again">Hør igen</button><button class="btn hit">Bank [mellemrum]</button></div>`);
  let r = 0, taps = [], mode = 'listen', timers = [], fails = 0;
  const wave = () => { const e = w.$('.wave'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
  const dots = (n) => { w.$('.d24-beats').innerHTML = RH[r].p.map((t, i) => `<i style="left:${4 + (t / 3.3) * 90}%" class="${i < n ? 'on' : ''}"></i>`).join(''); };
  const play = () => {
    mode = 'listen'; taps = []; timers.forEach(clearTimeout); dots(0); w.$('.who').textContent = `Hun banker (${r + 1}/3)`;
    timers = RH[r].p.map((t, i) => setTimeout(() => { if (!w.alive) return; sfx('knock'); wave(); dots(i + 1); }, 500 + t * 1000));
    timers.push(setTimeout(() => { if (!w.alive) return; mode = 'tap'; dots(0); w.$('.who').textContent = 'Din tur'; BOT.knock = { r, t: performance.now(), p: RH[r].p }; }, 1000 + RH[r].p.at(-1) * 1000));
  };
  const hit = () => {
    if (mode !== 'tap') return; sfx('knock'); wave(); taps.push(performance.now() / 1000); dots(taps.length);
    const P = RH[r].p; if (taps.length < P.length) return;
    mode = 'wait'; const span = taps.at(-1) - taps[0], k = span / P.at(-1); // her own tempo is fine, the rhythm must fit
    const ok = k > 0.55 && k < 1.9 && P.every((t, i) => Math.abs((taps[i] - taps[0]) / k - t) < 0.16 + fails * 0.04);
    if (!ok) { fails++; sfx('wrong'); w.$('.fb').textContent = 'Stilhed på den anden side. Det var ikke rytmen. Lyt igen.'; timers.push(setTimeout(play, 1200)); return; }
    r++; sfx('clue');
    if (r === 3) { mode = 'done'; w.$('.hit').remove(); w.$('.again').remove(); w.win('En lang pause. Så et enkelt bank. Meget tæt på. Som en hånd, der lægges fladt mod døren.'); return; }
    w.$('.fb').textContent = r === 1 ? 'Der bliver stille. Så banker det igen, hurtigere.' : 'Du kender den rytme. Det er kendingsmelodien til "Kolde Spor".'; timers.push(setTimeout(play, 1100));
  };
  w.$('.hit').onclick = hit; w.$('.again').onclick = () => { if (mode === 'tap') play(); };
  w.key((e) => { if (isPress(e)) { e.preventDefault(); if (mode === 'done') w.end(true); else hit(); } });
  play(); return w.done.then((x) => { timers.forEach(clearTimeout); return x; });
}

// ================= Henrik in the tunnel =================
export const PROOFS = {
  kat: ['Dag 2', 'Hans sms: "Tjek kattekalenderen i køkkenet"'], haar: ['Dag 22', 'Det grå hår i trusselsbrevet: 6 af 6'], ur: ['Dag 21', 'Tænd/sluk-uret på lampen i Glostrup'], mast: ['Dag 21', 'Masterne: Nørrebro 23:54, fjorden 00:58'],
  bil: ['Dag 22', 'Motorregistret: CX 47 318, Birthe Holst'], kort: ['Dag 22', 'Personalekortet: 4471 i juli 2006'], baand: ['Dag 9', 'Pengebåndet fra laden'], kass: ['I dag', 'Birthes julebånd, side B'],
  ring: ['Dag 13', 'Emils ring: "Jeg lover. – E"'], quiz: ['Dag 15', 'Torbens svarark, 23:22'], log: ['Dag 23', 'Adgangsloggen: HBA4471'], radio: ['Lige nu', 'Radioen i din lomme'],
};
export const ROUNDS = [
  { t: 'Lejligheden', s: ['Maja var min ven. Vi talte sammen hele efteråret.', 'Vi mødtes altid på café. Jeg har aldrig sat mine ben i hendes lejlighed.', 'Hun drak te. Jeg drak kaffe.'], lie: 1, ev: ['kat', 'haar'],
    hit: ['Den 2. december skrev du, at jeg skulle tjekke kattekalenderen i køkkenet. Den hang på indersiden af skabslågen, Henrik.', 'Kattekalenderen … Ja. Den var fin. Det var en dum fejl.'] },
  { t: 'Alibiet', s: ['Jeg er en gammel mand. Jeg går tidligt i seng.', 'Den 30. november var jeg hjemme i Glostrup hele aftenen.', 'Spørg Gunhild. Hun så lyset.'], lie: 1, ev: ['ur', 'mast'],
    hit: ['Gunhild så en lampe på et tænd/sluk-ur. Din telefon var på Nørrebro kl. 23:54. Sammen med Majas.', 'Hun er en sød dame. Jeg havde det ikke godt med at bruge hende.'] },
  { t: 'Bilen', s: ['Jeg har ikke haft bil, siden Birthe døde.', 'Hun kunne godt lide at køre. Med vinduet nede. Også om vinteren.', 'Hun døde i april 2020.'], lie: 0, ev: ['bil'],
    hit: ['CX 47 318. Grå Volvo V70. Den står ude i carporten i din døde kones navn. Du betaler forsikringen.', 'Jeg kunne ikke få mig selv til at skifte navnet. Det var ikke for at skjule noget. … Ikke i starten.'] },
  { t: 'Ordren', s: ['Tyve politifolk ledte efter Lotte i tre døgn.', 'Jeg ledede efterforskningen, det er rigtigt.', 'Men ordren om at stoppe kom oppefra. Det var Rasks underskrift.'], lie: 2, ev: ['kort', 'kass'],
    hit: ['"e.f." Efter fuldmagt. Nummer 4471 var dit. Rask var på Bornholm og fiskede.', '(han ser ned på sine hænder) Tre døgn. Jeg håbede, de ville finde hende den første dag. Og jeg håbede, de ikke ville.'] },
  { t: 'Pengene', s: ['Fire hundrede tusind forsvandt fra kosterlageret. Det var en skandale.', 'Laden i Sandby har jeg aldrig været ved. Ikke før sagen.', 'Alle i Næstved troede, det var Torben. Det gjorde jeg også.'], lie: 1, ev: ['baand', 'kass'],
    hit: ['Politiets eget papirbånd lå under gulvet i laden. Sammen med Lottes hjelm.', 'Hjelmen … Hun tabte den, da hun løb. Jeg kunne ikke tage den med. Jeg kunne ikke lade den ligge.'] },
  { t: 'Vidnet', s: ['Du er dygtig. Dygtigere, end jeg var.', 'Men alt det dér er papir. Ingen så noget den nat.', 'Lotte Kjær er død. Hun har været død i tyve år.'], lie: 2, ev: ['radio'], final: true, hit: [] },
];
export function accuseGame({ onRound } = {}) {
  let r = 0, step = 0, picked = null;
  const w = open(`<div class="d24-acc"><div class="stair"><div class="lampglow"></div><div class="hen">${face({ hairCol: '#a8885a', eyeCol: '#9fb4c4', skin: '#e6b892', top: '#4a4a40', bg: 'transparent', ...HENRIK_NOW }, { w: 230 })}</div><div class="onair">● SENDER</div><div class="near"></div></div>
    <div class="talk"><h2 class="ti"></h2><div class="sub hint"></div><div class="sts"></div><div class="evs"></div>${FB}<div class="row"></div></div></div>`, 'd22-wide d24-dim', { esc: false });
  const near = () => { w.$('.hen').style.transform = `scale(${1 + step * 0.13})`; w.$('.near').textContent = ['Han står for enden af gangen.', 'Han går ét skridt frem.', 'Han er halvvejs henne ved jer.', 'Han står lige foran dig nu.'][step]; };
  const round = () => {
    const R = ROUNDS[r]; picked = null; near(); onRound?.(r);
    w.$('.ti').textContent = `${r + 1} af 6 · ${R.t}`; w.$('.hint').innerHTML = '<b>Hold ham til ilden.</b> Hvilken af de tre sætninger er løgn?';
    w.$('.sts').innerHTML = R.s.map((s, i) => `<button class="st" data-s="${i}">"${s}"</button>`).join(''); w.$('.evs').innerHTML = ''; w.$('.row').innerHTML = '';
    w.$$('.st').forEach((b) => b.onclick = () => {
      if (picked !== null) return;
      if (+b.dataset.s !== R.lie) { bad(['"Det passer jo," siger han roligt.', 'Han ryster på hovedet. "Hør efter, kriminalassistent."', '"Den var sand. Du gætter."'][Math.floor(Math.random() * 3)]); return; }
      picked = R.lie; b.classList.add('lie'); sfx('string'); w.$('.hint').innerHTML = R.final ? '<b>Det er løgn.</b> Og han ved det ikke engang. Hvad knækker den?' : '<b>Dér.</b> Hvilket bevis knækker løgnen?';
      w.$('.evs').innerHTML = shuffle(Object.entries(PROOFS)).map(([k, [d, t]]) => `<button class="ev" data-k="${k}"><small>${d}</small>${t}</button>`).join('');
      w.$$('.ev').forEach((e) => e.onclick = () => {
        if (w.$('.go')) return;
        if (!R.ev.includes(e.dataset.k)) { e.classList.add('no'); bad(R.final ? '"Papir," siger han. "Det er bare papir."' : '"Og hvad har det med sagen at gøre?" spørger han. Han lyder næsten venlig.'); return; }
        e.classList.add('yes'); sfx('slam'); w.box.classList.remove('shake'); void w.box.offsetWidth; w.box.classList.add('shake'); step = Math.max(0, step - 1); near();
        if (R.final) { w.end(true); return; }
        w.$('.fb').innerHTML = `<p><b>${N()}:</b> "${R.hit[0]}"</p><p><b>Henrik:</b> "${R.hit[1]}"</p>`;
        w.$('.row').innerHTML = '<button class="btn go">Næste</button>'; const go = w.$('.go'); go.onclick = () => { w.$('.fb').innerHTML = ''; r++; round(); }; setTimeout(() => go.focus(), 200);
      });
    });
  };
  const bad = (t) => {
    step++; sfx('step'); near(); w.$('.fb').innerHTML = t;
    if (step >= 3) { sfx('wuf'); setTimeout(() => { if (!w.alive) return; step = 1; near(); w.$('.fb').innerHTML = `${D()} stiller sig foran Maja og knurrer. En lyd, du aldrig har hørt før. Henrik går to skridt tilbage igen.`; }, 900); }
  };
  w.key((e) => { if (isPress(e) && w.$('.go') && document.activeElement !== w.$('.go')) w.$('.go').click(); });
  round(); return w.done;
}

// ================= the dog runs =================
export function chaseGame(scene) {
  const w = open(`<h2>${D()} løber!</h2><div class="sub">Henrik er på vej mod broen. Du er <b>${D()}</b> nu. <b>Mellemrum</b> eller klik = hop. Hold inde for et længere hop.</div>
    <canvas class="d24-run" width="960" height="360"></canvas><div class="d24-bar gap"><i class="head"></i></div>${FB}<div class="row"><button class="btn jump">Hop [mellemrum]</button></div>`, 'd22-wide', { esc: false });
  const cv = w.$('canvas'), g = cv.getContext('2d'), dog = scene.textures.get('dog').getSourceImage(), hen = scene.textures.get('henrik').getSourceImage();
  let x, y, vy, lead, obs, stun, hold, over, startT, tries = 0;
  const L = 2350;
  const reset = () => { x = 0; y = 0; vy = 0; lead = 120; stun = 0; hold = false; over = false; startT = 1.2; obs = []; let k = 260; const kinds = ['log', 'fence', 'log', 'snow', 'boat', 'fence', 'snow']; let i = 0; while (k < L - 120) { const t = kinds[i++ % kinds.length]; obs.push({ x: k, t, w: { log: 16, fence: 10, snow: 18, boat: 34 }[t], h: { log: 11, fence: 17, snow: 13, boat: 14 }[t] }); k += 128 + ((i * 53) % 74) + [0, 14, 60, 120][Math.min(3, tries)]; } };
  reset();
  const jump = () => { if (y <= 0.01 && startT <= 0) { vy = 150; hold = true; sfx('whoosh'); } };
  w.key((e) => { if (['Space', 'ArrowUp', 'KeyW', 'KeyE', 'Enter'].includes(e.code)) { e.preventDefault(); if (over && w.$('.go')) return w.end(true); if (!e.repeat) jump(); } }, () => { hold = false; });
  cv.onpointerdown = jump; w.$('.jump').onpointerdown = jump; window.addEventListener('pointerup', () => { hold = false; }, { once: false });
  const R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), c, d); };
  w.loop((dt, now) => {
    if (!over) {
      startT -= dt;
      if (startT <= 0) {
        const sp = stun > 0 ? 55 : 122; stun -= dt; x += sp * dt; lead += (108 - sp) * dt * (sp < 108 ? [1, 0.75, 0.45, 0.2][Math.min(3, tries)] : 1 + tries * 0.5);
        vy -= (hold && vy > 0 ? 330 : 620) * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0;
        for (const o of obs) if (!o.hit && x + 13 > o.x && x + 3 < o.x + o.w && y < o.h - 4) { o.hit = true; stun = tries > 1 ? 0.4 : 0.75; vy = 70; sfx('wood'); w.$('.fb').textContent = ['Av! Videre!', 'Sne i snuden! Videre!', 'Den så jeg ikke!'][Math.floor(Math.random() * 3)]; }
        if (lead > 250) { tries++; over = true; w.$('.fb').textContent = tries > 1 ? `Han er for langt foran. Igen! (${D()} har lært vejen nu: færre ting at springe over.)` : 'Han er for langt foran. Igen!'; sfx('wrong'); setTimeout(() => { if (w.alive) reset(); }, 1300); }
        if (x >= L || lead < 26) { over = true; sfx('wuf'); w.$('.jump')?.remove(); w.win(`${D()} får fat i frakken! Den knapper op. Henrik river sig fri – og løber ud på isen med tomme ærmer.`); }
      }
    }
    BOT.run = { next: obs.find((o) => !o.hit && o.x + o.w > x + 3), x, y, over };
    g.save(); g.scale(4, 4); const cam = x - 60, par = (f) => -((cam * f) % 240);
    R(0, 0, 240, 90, '#1c2c50'); R(0, 26, 240, 22, '#34466e'); R(0, 40, 240, 14, '#5a5f86'); for (let i = 0; i < 14; i++) R((i * 67) % 240, (i * 13) % 26, 1, 1, '#dfe8f5');
    for (let k = 0; k < 2; k++) { const o = par(0.15) + k * 240; R(o + 20, 38, 70, 16, '#2c3c5e'); R(o + 130, 34, 90, 20, '#26355a'); }
    for (let k = -1; k < 7; k++) { const o = -((cam * 0.5) % 48) + k * 48; for (let q = 0; q < 5; q++) R(o + 8 - q * 1.6, 34 + q * 5, 4 + q * 3.2, 5, q % 2 ? '#22382e' : '#2b463a'); R(o + 7, 33, 6, 2, '#e9f0f8'); R(o + 8, 59, 4, 5, '#3a271c'); }
    R(0, 64, 240, 26, '#cbd6e4'); R(0, 64, 240, 2, '#eef4fb'); for (let i = 0; i < 26; i++) R(((i * 47 - cam) % 250 + 250) % 250 - 5, 68 + (i * 7) % 20, 5, 1, '#b3c0d4');
    for (const o of obs) { const a = o.x - cam; if (a < -40 || a > 245) continue;
      if (o.t === 'log') { R(a, 64, 16, 10, '#5a3e29'); R(a + 2, 66, 4, 4, '#c9a878'); R(a + 9, 66, 4, 4, '#c9a878'); R(a, 62, 16, 3, '#eef4fb'); } else if (o.t === 'fence') { R(a, 58, 2, 17, '#8a6544'); R(a + 8, 58, 2, 17, '#8a6544'); R(a, 61, 10, 2, '#a98058'); R(a, 68, 10, 2, '#a98058'); R(a, 57, 10, 2, '#eef4fb'); } else if (o.t === 'snow') { R(a, 67, 18, 7, '#eef4fb'); R(a + 3, 63, 12, 5, '#f8fbff'); R(a + 6, 61, 6, 3, '#f8fbff'); } else { R(a, 64, 34, 9, '#3f6b8a'); R(a + 3, 62, 28, 3, '#5a7a5a'); R(a, 72, 34, 2, '#2c4e66'); } }
    const f = Math.floor(now * 11) % 2, hx = 60 + lead * 0.75; g.imageSmoothingEnabled = false;
    if (!(over && w.$('.go'))) g.drawImage(hen, (6 + 1 + f) * 16, 0, 16, 16, Math.round(hx), 58, 16, 16);
    R(63, 74, 12, 1, '#00000033'); g.drawImage(dog, (6 + (y > 0 ? 1 : 1 + f)) * 16, 0, 16, 16, 60, Math.round(59 - y), 16, 16);
    g.restore();
    w.$('.gap .head').style.left = `${Math.min(100, (x / L) * 100)}%`;
  });
  return w.done;
}

// ================= the ice =================
// "Lyt til isen": Zille lies flat and crawls towards Henrik. The ice cracks while she moves and settles while she lies still.
// Dark patches are thin, snow-covered floes are safe to rest on (and where she starts again). The dog goes ahead along a path that holds.
// ✏️ how hard: SPEED she crawls (px/s), STRAIN per second on ordinary ice, on THIN ice, and how fast it settles (REST)
const SPEED = 23, STRAIN = 29, THIN = 96, REST = 44, ICE_H = 400;
function iceField(seed) {
  let q = seed; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const path = [[120, 376]]; for (let y = 336, i = 0; y > 70; y -= 38, i++) { const last = path.at(-1)[0], side = last > 120 ? -1 : 1; path.push([Math.max(40, Math.min(200, last + side * (26 + r() * 40))), y]); } path.push([120, 40]);
  const far = (x, y) => { let d = 1e9; for (let i = 1; i < path.length; i++) { const [ax, ay] = path[i - 1], [bx, by] = path[i], t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))); } return d; };
  const thin = []; for (let i = 0; i < 400 && thin.length < 40; i++) { const rx = 11 + r() * 15, ry = 8 + r() * 8, x = 10 + r() * 220, y = 52 + r() * 290; if (far(x, y) > rx + 7 && thin.every((t) => Math.hypot(t.x - x, t.y - y) > (t.rx + rx) * 0.62)) thin.push({ x, y, rx, ry }); }
  return { path, thin, rest: [path[2], path[4], path[6]].filter(Boolean).map(([x, y]) => ({ x, y })) };
}
function paintIce(F, scene) { // the ice from above, painted once
  const c = document.createElement('canvas'); c.width = 240; c.height = ICE_H; const g = c.getContext('2d'); let q = 99; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const R = (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), a, b); };
  const blob = (x, y, rx, ry, col, rag = 0.12) => { for (let dy = -Math.ceil(ry); dy <= ry; dy++) { const w = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * (1 + (((dy * 7 + Math.round(x)) % 5) - 2) * rag * 0.5); if (w > 0.5) R(x - w, y + dy, Math.round(w * 2), 1, col); } };
  R(0, 0, 240, ICE_H, '#7f9cb8'); for (let i = 0; i < 900; i++) R(r() * 240, r() * ICE_H, 2 + r() * 5, 1, ['#8ba7c1', '#7592ae', '#93aec6'][i % 3]);
  for (let i = 0; i < 26; i++) { const x = r() * 240, y = r() * ICE_H; blob(x, y, 8 + r() * 16, 2 + r() * 3, '#a4bbd0'); } // drifted snow
  for (const t of F.thin) { blob(t.x, t.y, t.rx + 2, t.ry + 2, '#6785a2'); blob(t.x, t.y, t.rx, t.ry, '#4d6c8b'); blob(t.x + 1, t.y + 1, t.rx * 0.62, t.ry * 0.6, '#3b5876'); for (let i = 0; i < 5; i++) { const a = r() * 6.3, d = r() * 0.6; R(t.x + Math.cos(a) * t.rx * d, t.y + Math.sin(a) * t.ry * d, 1, 1, '#9db9d2'); } } // air bubbles under the thin ice
  for (const p of F.rest) { blob(p.x, p.y + 2, 17, 11, '#5f7d9b'); blob(p.x, p.y, 17, 11, '#dfe9f3'); blob(p.x - 1, p.y - 1, 13, 7, '#f4f8fc'); }
  blob(120, 26, 25, 15, '#b9cde0'); blob(120, 26, 22, 12, '#22384f'); blob(120, 27, 19, 10, '#0c1a2b'); // the hole
  R(84, 384, 72, 16, '#5a3e29'); for (let x = 84; x < 156; x += 6) R(x, 384, 1, 16, '#432d1d'); R(84, 384, 72, 2, '#dfe9f3'); // the end of the jetty
  [['hassan', 90], ['maja_graa', 134], ['birgitte_ude', 112]].forEach(([k, x]) => { const im = scene?.textures.get(k)?.getSourceImage(); if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, 9 * 16, 0, 16, 16, x, 381, 16, 16); } });
  return c;
}
export function iceGame(scene) {
  const F = iceField([7, 21, 58, 104][Math.floor(Math.random() * 4)]), bg = paintIce(F, scene), tex = (k) => scene?.textures.get(k)?.getSourceImage();
  const w = open(`<h2>Lyt til isen</h2><div class="sub">Lig fladt, og kravl ud til Henrik med <b>piletasterne</b> (eller hold musen nede dér, hvor du vil hen). Isen knager, når du bevæger dig. <b>Lig stille</b>, så falder den til ro. Mørk is er tynd. Hvid is bærer. Følg ${D()}.</div>
    <canvas class="d24-run" width="960" height="440"></canvas><div class="d24-ice2"><span>Isen</span><div class="bar ice"><i></i></div><span>Henriks greb</span><div class="bar grip"><i></i></div></div>${FB}<div class="row"></div>`, 'd22-wide', { esc: false });
  const cv = w.$('canvas'), g = cv.getContext('2d'), img = { me: tex('player'), dog: tex('dog'), hen: tex('henrik') };
  const R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, b); };
  const me = { x: F.path[0][0], y: F.path[0][1] - 4 }, dog = { x: me.x + 12, y: me.y - 16, dir: 3, move: false }, held = new Set(), cracks = [], holes = [], trail = [{ ...me }];
  let base = { ...me }, stress = 0, grip = 100, falls = 0, still = 0, crawl = 0, mouse = null, done = false, busy = 0, cam = ICE_H - 110, step = 0, growl = 0, breath = 2, level = 0, told = 0;
  const say = (t) => { w.$('.fb').innerHTML = t; };
  const KEY = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  w.key((e) => { if (done) { if (isPress(e)) { e.preventDefault(); w.$('.go')?.click(); } return; } if (KEY[e.code]) { e.preventDefault(); held.add(e.code); } }, (e) => held.delete(e.code));
  const at = (e) => { const b = cv.getBoundingClientRect(); mouse = [((e.clientX - b.left) / b.width) * 240, ((e.clientY - b.top) / b.height) * 110]; };
  cv.onpointerdown = (e) => { cv.setPointerCapture?.(e.pointerId); at(e); }; cv.onpointermove = (e) => { if (mouse) at(e); }; cv.onpointerup = cv.onpointercancel = () => { mouse = null; };
  const thinAt = (x, y) => F.thin.some((t) => ((x - t.x) / t.rx) ** 2 + ((y - t.y) / t.ry) ** 2 < 1) || holes.some((h) => Math.hypot(h.x - x, h.y - y) < 9), restAt = (x, y) => F.rest.some((p) => ((x - p.x) / 16) ** 2 + ((y - p.y) / 10) ** 2 < 1);
  const crack = (n, len) => { for (let i = 0; i < n; i++) { let a = Math.random() * 6.3, x = me.x, y = me.y + 3; const p = [[x, y]]; for (let d = 0; d < len; d += 4) { a += (Math.random() - 0.5) * 1.1; x += Math.cos(a) * 4; y += Math.sin(a) * 3; p.push([x, y]); if (Math.random() < 0.16 && cracks.length < 160) cracks.push({ p: [[x, y], [x + Math.cos(a + 1) * 6, y + Math.sin(a + 1) * 5]], t: 0, life: 1 }); } cracks.push({ p, t: 0, life: 1 }); } while (cracks.length > 170) cracks.shift(); };
  const near = (x, y) => { let best = [1e9, 0]; for (let i = 0; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - x, pts[i][1] - y); if (d < best[0]) best = [d, i]; } return best[1]; };
  const pts = []; F.path.forEach((p, i) => { if (!i) return; const a = F.path[i - 1], n = Math.round(Math.hypot(p[0] - a[0], p[1] - a[1]) / 2); for (let k = 0; k < n; k++) pts.push([a[0] + ((p[0] - a[0]) * k) / n, a[1] + ((p[1] - a[1]) * k) / n]); });
  const fall = () => {
    falls++; busy = 1.5; holes.push({ x: me.x, y: me.y }); crack(9, 34); sfx('crack'); w.box.classList.remove('shake'); void w.box.offsetWidth; w.box.classList.add('shake'); level = 0;
    say(['KNÆK! Vandet er sort og koldt som jern. Hassan hiver dig ind i rebet. "Igen," siger du.', `Isen skriger og giver efter. Du ruller væk i sidste øjeblik. ${D()} løber frem og tilbage og sætter spor for dig. <b>Følg poterne.</b>`, 'Støvlen går igennem. Du når lige at kaste dig baglæns. Lig stille lidt oftere.'][Math.min(2, falls - 1)]);
  };
  say('Der er helt stille. Du kan høre isen.');
  w.loop((dt, now) => {
    const ease = falls > 3 ? 0.45 : falls > 1 ? 0.68 : 1; let moving = false, vx = 0, vy = 0;
    if (!done) {
      if (busy > 0) { busy -= dt; if (busy <= 0) { me.x = base.x; me.y = base.y; stress = 0; trail.length = 0; trail.push({ x: F.path[0][0], y: F.path[0][1] }); for (let i = 0, e = near(me.x, me.y); i < e; i += 6) trail.push({ x: pts[i][0], y: pts[i][1] }); trail.push({ ...me }); } } else {
        held.forEach((c) => { vx += KEY[c][0]; vy += KEY[c][1]; }); if (mouse && !vx && !vy) { vx = mouse[0] - me.x; vy = mouse[1] + cam - me.y; if (Math.hypot(vx, vy) < 4) vx = vy = 0; }
        const l = Math.hypot(vx, vy); moving = l > 0;
        const onThin = thinAt(me.x, me.y), onRest = restAt(me.x, me.y);
        if (moving) {
          vx /= l; vy /= l; still = 0; crawl += dt; me.x = Math.max(8, Math.min(232, me.x + vx * SPEED * dt)); me.y = Math.max(30, Math.min(378, me.y + vy * SPEED * dt));
          if (Math.hypot(trail.at(-1).x - me.x, trail.at(-1).y - me.y) > 6) trail.push({ ...me });
          stress += (onRest ? 6 : onThin ? THIN : me.y < 84 ? STRAIN * 1.3 : STRAIN) * ease * dt; step -= dt; if (step < 0) { step = 0.62; sfx('step'); }
        } else { still += dt; if (still > 0.2) stress = Math.max(0, stress - REST * (onRest ? 1.7 : onThin ? 0.45 : 1) * dt); breath -= dt; if (breath < 0) { breath = 4.5; sfx('breath'); } }
        if (onRest && Math.hypot(base.x - me.x, base.y - me.y) > 24 && me.y < base.y) { base = { x: me.x, y: me.y }; sfx('tick'); say('Hvid is. Den bærer. Du kan trække vejret her.'); }
        const lv = stress > 80 ? 3 : stress > 55 ? 2 : stress > 28 ? 1 : 0;
        if (lv > level) { crack(2 + lv, 9 + lv * 9); sfx(lv === 1 ? 'creak' : 'crack'); if (lv === 3) { sfx('heart'); say('<b>LIG STILLE!</b>'); } else if (lv === 2 && told < 3) { told++; say('Isen synger under dig. Stop, og lad den falde til ro.'); } }
        if (lv < level && lv === 0) say('Stille igen. Videre.'); level = lv;
        growl -= dt; if (moving && growl <= 0 && !onThin && [9, 16].some((d) => thinAt(me.x + vx * d, me.y + vy * d))) { growl = 2.2; sfx('sniff'); say(`${D()} stivner og knurrer. <b>Tynd is foran dig.</b>`); }
        if (stress >= 100) fall();
        grip -= dt * 1.15; if (grip < 6) { grip = 48; sfx('breath'); say('Hans hoved ryger under. Så er det der igen. "Hold fast, Henrik! Hun er der næsten!" råber Hassan.'); }
        if (Math.hypot(me.x - 120, me.y - 40) < 11) { done = true; held.clear(); mouse = null; stress = 0; sfx('clue'); w.win('Du ligger fladt på maven med rebet om livet. To hænder i kanten af isen. Blå. De slipper snart. <b>Du griber fat.</b>'); }
      }
      // the dog keeps a little ahead on the ice that holds, and waits
      const i = Math.min(pts.length - 8, near(me.x, me.y) + 13), [gx, gy] = pts[Math.max(0, i)], ddx = gx + 5 - dog.x, ddy = gy - dog.y, dd = Math.hypot(ddx, ddy); dog.move = dd > 2; if (dog.move) { const s = Math.min(dd, 46 * dt); dog.x += (ddx / dd) * s; dog.y += (ddy / dd) * s; dog.dir = Math.abs(ddx) > Math.abs(ddy) ? (ddx < 0 ? 1 : 2) : ddy < 0 ? 3 : 0; } else dog.dir = 0;
    }
    BOT.ice = { x: me.x, y: me.y, stress, pts, i: near(me.x, me.y), done, falls, cam };
    cracks.forEach((c) => { c.t += dt; c.life = Math.max(0.2, c.life - dt * (moving ? 0.02 : 0.16)); });
    cam += (Math.max(0, Math.min(ICE_H - 110, me.y - 66)) - cam) * Math.min(1, dt * 4);
    // ---- draw
    g.save(); g.scale(4, 4); g.imageSmoothingEnabled = false; const sh = stress > 80 && moving ? Math.round(Math.sin(now * 50) * 0.6) : 0, C = Math.round(cam * 4) / 4; g.translate(sh, -C); g.drawImage(bg, 0, 0);
    for (const c of cracks) { const n = Math.min(c.p.length, 1 + Math.floor(c.t * 40)); for (let i = 1; i < n; i++) { const [ax, ay] = c.p[i - 1], [bx, by] = c.p[i]; g.globalAlpha = c.life; for (let k = 0; k < 4; k++) { const x = ax + ((bx - ax) * k) / 4, y = ay + ((by - ay) * k) / 4; R(x, y, 1, 1, '#27415c'); R(x, y + 1, 1, 1, '#d5e4f1'); } } } g.globalAlpha = 1;
    for (const h of holes) { for (let k = -7; k <= 7; k++) { const q = Math.sqrt(1 - (k / 7.5) ** 2) * 10; R(h.x - q, h.y + k * 0.8, q * 2, 1, Math.abs(k) > 5 ? '#c3d5e6' : '#0c1a2b'); } }
    if (falls > 1 || window.__hints) for (let i = near(me.x, me.y) + 4; i < pts.length - 6; i += 5) { const [x, y] = pts[i]; if (y < C || y > C + 110) continue; const s = i % 2 ? 2 : -2; R(x + s, y, 2, 2, '#f2c76b'); R(x + s - 1, y - 1, 1, 1, '#f2c76b'); R(x + s + 2, y - 1, 1, 1, '#f2c76b'); }
    g.strokeStyle = '#c9a25a'; g.lineWidth = 1; g.beginPath(); trail.forEach((p, i) => (i ? g.lineTo(p.x, p.y + 6) : g.moveTo(p.x, p.y + 8))); g.lineTo(me.x, me.y + 6); g.stroke(); // the rope back to the jetty
    // Henrik: head and hands at the edge, lower as his grip goes
    const sink = (1 - grip / 100) * 4 + Math.sin(now * 2) * 0.7; for (let k = 0; k < 2; k++) { const u = (now * 0.5 + k * 0.5) % 1; g.globalAlpha = 0.4 * (1 - u); g.strokeStyle = '#9db9d2'; g.beginPath(); g.ellipse(120, 28, 6 + u * 11, 3 + u * 6, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
    if (img.hen) g.drawImage(img.hen, 0, 0, 16, Math.round(10 - sink * 0.6), 112, Math.round(18 + sink), 16, Math.round(10 - sink * 0.6)); R(109, 35 + (sink > 3 ? 1 : 0), 4, 3, '#c9b4ac'); R(127, 35 + (sink > 3 ? 1 : 0), 4, 3, '#c9b4ac'); R(108, 34, 1, 3, '#4a4a40'); R(131, 34, 1, 3, '#4a4a40');
    // the dog
    R(dog.x - 6, dog.y + 7, 12, 1, '#4d6c8b'); if (img.dog) g.drawImage(img.dog, (dog.dir * 3 + (dog.move ? 1 + (Math.floor(now * 9) % 2) : 0)) * 16, 0, 16, 16, Math.round(dog.x - 8), Math.round(dog.y - 8), 16, 16); if (growl > 1.2) { R(dog.x + 7, dog.y - 12, 2, 5, '#ffd84a'); R(dog.x + 7, dog.y - 6, 2, 2, '#ffd84a'); }
    // Zille, flat on the ice: arms ahead, legs behind
    if (busy <= 0 || Math.floor(now * 10) % 2) {
      const a = moving ? Math.sin(crawl * 7) * 2.5 : 0, L = state.look || {}, x = Math.round(me.x), y = Math.round(me.y); R(x - 8, y + 9, 16, 1, '#5f7d9b');
      R(x - 7, y - 5 - a, 2, 8, L.top || '#3f6b8a'); R(x - 7, y - 7 - a, 2, 2, L.skin || '#f0c6a0'); R(x + 5, y - 5 + a, 2, 8, L.top || '#3f6b8a'); R(x + 5, y - 7 + a, 2, 2, L.skin || '#f0c6a0');
      R(x - 4, y + 6 + a * 0.6, 3, 8, L.bottom || '#2a2a35'); R(x + 1, y + 6 - a * 0.6, 3, 8, L.bottom || '#2a2a35'); if (img.me) g.drawImage(img.me, 9 * 16, 0, 16, 13, x - 8, y - 8, 16, 13);
      if (!moving && !done) { const u = (now * 0.45) % 1; g.globalAlpha = 0.6 * (1 - u); R(x + 2 + u * 5, y - 10 - u * 5, 2 + u * 2, 2 + u, '#ffffff'); g.globalAlpha = 1; }
    }
    if (stress > 40 && !done) { g.globalAlpha = Math.min(0.5, (stress - 40) / 110); g.strokeStyle = '#ffffff'; for (let k = 0; k < 2; k++) { const u = (now * 1.6 + k * 0.5) % 1; g.beginPath(); g.ellipse(me.x, me.y + 3, 8 + u * 20, 5 + u * 13, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
    for (let k = 0; k < 24; k++) R((k * 41 + now * 5) % 240, C + ((k * 29 + now * (9 + (k % 4) * 3)) % 110), 1, 1, '#eef4fb');
    g.restore(); const vg = g.createRadialGradient(480, 220, 200, 480, 220, 560); vg.addColorStop(0, 'rgba(8,14,34,0)'); vg.addColorStop(1, 'rgba(8,14,34,0.62)'); g.fillStyle = vg; g.fillRect(0, 0, 960, 440);
    const b = w.$('.ice i'); b.style.width = `${Math.min(100, stress)}%`; b.style.background = stress > 80 ? '#e0503a' : stress > 55 ? '#f2a93b' : '#8ad16a'; w.$('.grip i').style.width = `${grip}%`;
  });
  return w.done;
}

// ================= the rope =================
export function ropeGame() {
  const w = open(`<h2>Træk!</h2><div class="sub">Hassan, Krogh og ${D()} har fat i den anden ende. <b>Hold mellemrum</b> nede, og <b>slip i det grønne</b>. Alle på én gang.</div>
    <div class="d24-rope"><div class="lane"><i class="man"></i></div><div class="pow"><i class="ok"></i><b></b></div></div>${FB}<div class="row"><button class="btn pull">Hold og slip</button></div>`, '', { esc: false });
  let p = 0, on = false, n = 0; const lo = () => 58 + (n % 3) * 7, wd = () => 19 - Math.min(6, n);
  const zone = () => { const z = w.$('.pow .ok'); z.style.left = `${lo()}%`; z.style.width = `${wd()}%`; w.$('.man').style.left = `${8 + n * 15}%`; }; zone();
  const down = () => { if (n < 5 && !on) { on = true; p = 0; } };
  const up = () => {
    if (!on) return; on = false;
    if (p >= lo() && p <= lo() + wd()) { n++; sfx('string'); w.$('.fb').textContent = ['', 'Skuldrene er fri!', 'Isen knækker under albuerne. Igen!', `${D()} graver kløerne i og bakker.`, 'Knæene er oppe!', ''][n]; } else { sfx('creak'); n = Math.max(0, n - (p > 97 ? 1 : 0)); w.$('.fb').textContent = p < lo() ? 'For tidligt. Tag ved igen.' : 'For sent. Rebet brænder i hænderne.'; }
    p = 0; zone(); if (n === 5) { sfx('solved'); w.$('.pull').remove(); w.win('Han ligger på isen og gisper. Du ligger ved siden af. Over jer er himlen begyndt at blive blå.'); }
  };
  w.key((e) => { if (isPress(e)) { e.preventDefault(); if (w.$('.go')) w.end(true); else down(); } }, (e) => { if (['Space', 'Enter', 'KeyE'].includes(e.code)) up(); });
  const b = w.$('.pull'); b.onpointerdown = down; b.onpointerup = up; b.onpointerleave = up;
  w.loop((dt) => { if (on) { p = Math.min(100, p + dt * (62 + n * 6)); if (p >= 100) up(); } w.$('.pow b').style.width = `${p}%`; BOT.rope = { p, lo: lo(), wd: wd(), n }; });
  return w.done;
}

// ================= afsnit 48 =================
const CUTS = [
  { t: '"Du lytter til Kolde Spor. Jeg hedder Maja Lund. Det her er afsnit 48. Det skulle have været udkommet den 1. december."', w: 'Maja · intro' },
  { t: '"Den 8. juli 2006 så en pige på sytten år en mand i uniform grave et hul ved en lade i Sandby."', w: 'Maja · 8. juli 2006' },
  { t: '"Jeg sagde, at jeg vidste, hvor hendes mor boede. Jeg kan stadig høre mig selv sige det."', w: 'Henrik · om natten til 16. juli' },
  { t: '"Tre dage. Så holdt de op med at lede efter hende."', w: 'Henrik · om 19. juli' },
  { t: '"Jeg fandt hende tyve år senere. Hun gav mig kaffe og bad mig om én ting: at jeg spurgte først."', w: 'Maja · november 2026' },
  { t: '"Jeg hedder Lotte. Jeg lever."', w: 'Lotte · i dag' },
];
const LAST = ['"Og husk: Abonnér og giv os fem stjerner."', '"Den skyldige er fundet. Sagen er lukket."', '"Hvis du mangler nogen i aften, så ring til dem. Nogle gange tager de den. Glædelig jul."'];
export function episodeGame() {
  let order = shuffle([0, 1, 2, 3, 4, 5]); if (order.every((v, i) => v === i)) order.reverse(); let sel = null, last = null;
  const w = open(`<h2>Afsnit 48 · "Sandheden om Sandby"</h2><div class="sub">Majas laptop på køleren af Kroghs bil. Hun vil udgive nu. Klik på to klip for at bytte dem, så historien kommer i den rigtige rækkefølge. Vælg så den sidste sætning.</div>
    <div class="d24-cuts"></div><p class="lasth">Sidste sætning:</p><div class="d24-last">${LAST.map((t, i) => `<button class="btn small ghost" data-l="${i}">${t}</button>`).join('')}</div>${FB}<div class="row"><button class="btn big pub">● UDGIV</button></div>`, 'd22-wide', { esc: false });
  const draw = () => { w.$('.d24-cuts').innerHTML = order.map((c, i) => `<button data-i="${i}" class="${sel === i ? 'on' : ''}"><small>${i + 1}. ${CUTS[c].w}</small>${CUTS[c].t}</button>`).join(''); w.$$('.d24-cuts button').forEach((b) => b.onclick = () => { const i = +b.dataset.i; if (sel === null) sel = i; else { [order[sel], order[i]] = [order[i], order[sel]]; sel = null; sfx('relay'); } draw(); }); };
  draw(); w.$$('[data-l]').forEach((b) => b.onclick = () => { last = +b.dataset.l; w.$$('[data-l]').forEach((x) => x.classList.toggle('on', x === b)); });
  w.$('.pub').onclick = () => {
    const bad = order.findIndex((v, i) => v !== i);
    if (bad >= 0) { sfx('wrong'); w.$('.fb').textContent = `Maja lytter med lukkede øjne. "Vent. Klip ${bad + 1} kommer på et forkert tidspunkt. Datoerne."`; return; }
    if (last === null) { w.$('.fb').textContent = '"Den mangler en slutning," siger Maja.'; return; }
    if (last !== 2) { sfx('wrong'); w.$('.fb').textContent = last ? '"Det er rigtigt. Men det er ikke det, den handler om."' : 'Sofie: "Teknisk set er det en god idé." Alle kigger på Sofie. "… Nej. Okay."'; return; }
    sfx('card'); w.end(true);
  };
  return w.done;
}

// a slow row of pictures: who is listening
export function airing(list) {
  return new Promise((resolve) => {
    const w = open('<div class="d24-air"><div class="play">▶ KOLDE SPOR · AFSNIT 48 <span></span></div><div class="ppl"></div><p class="cap"></p><div class="cnt2">1 lytter</div><div class="more">▼</div></div>', 'd22-wide d24-dim', { esc: false });
    let i = -1; const C = [1, 214, 1906, 7340, 18222, 31004, 48048, 61500];
    const next = () => { i++; if (i >= list.length) { w.end(true); return; } const [who, cap] = list[i]; w.$('.ppl').innerHTML = who.map((k) => `<img src="${portraitDataURL(k)}">`).join(''); w.$('.cap').innerHTML = cap; w.$('.cnt2').textContent = `${(C[i] || 61500).toLocaleString('da-DK')} ${i ? 'lyttere' : 'lytter'}`; w.$('.play span').textContent = `${String(2 + i * 6).padStart(2, '0')}:1${i}`; const a = w.$('.d24-air'); a.classList.remove('in'); void a.offsetWidth; a.classList.add('in'); sfx('tick'); };
    let t = 0; const go = () => { if (performance.now() - t < 450) return; t = performance.now(); next(); };
    w.box.onclick = go; w.key((e) => { if (isPress(e)) { e.preventDefault(); go(); } }); next(); w.done.then(resolve);
  });
}

// ================= the sunrise, seen from the jetty =================
export function sunrise(people, lines, scene) {
  return new Promise((resolve) => {
    const w = open('<canvas class="d24-sun" width="1200" height="600"></canvas><p class="cap"></p><div class="more">▼</div>', 'd24-cine', { esc: false });
    const cv = w.$('canvas'), g = cv.getContext('2d'), R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, b); };
    const imgs = people.map((k) => scene.textures.get(k === 'player' ? 'player' : k).getSourceImage()), dog = scene.textures.get('dog').getSourceImage();
    const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
    let t = 0, i = 0, last = 0, lie = 0;
    const show = () => { w.$('.cap').innerHTML = lines[i]; };
    const go = () => { if (performance.now() - last < 700) return; last = performance.now(); i++; if (i >= lines.length) w.end(true); else show(); };
    show(); w.box.onclick = go; w.key((e) => { if (isPress(e)) { e.preventDefault(); go(); } });
    w.loop((dt, now) => {
      const goal = Math.min(1, (i + 1) / lines.length); t += Math.max(-0.2, Math.min(0.2, goal - t)) * dt * 0.8;
      g.save(); g.scale(5, 5); // 240 × 120
      for (let y = 0; y < 62; y += 2) { const f = y / 62; R(0, y, 240, 2, mix([[30, 38, 78], [92, 74, 112]][0].map((v, k) => v + ([92, 74, 112][k] - v) * f), [120, 158, 206].map((v, k) => v + ([255, 196, 128][k] - v) * f), t)); }
      const sy = 66 - t * 24, sx = 150; for (let r = 34; r > 9; r -= 5) { g.globalAlpha = 0.05 + t * 0.07; g.fillStyle = '#ffd890'; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = mix([240, 120, 70], [255, 226, 140], t); g.beginPath(); g.arc(sx, sy, 9, 0, 7); g.fill();
      for (let k = 0; k < 5; k++) R(((k * 61 + now * 1.2) % 270) - 30, 12 + k * 7, 34, 2, mix([70, 62, 104], [255, 190, 160], t));
      // the field, the hedge, the red house with the flag up, the annex
      R(0, 58, 240, 14, mix([56, 62, 96], [214, 196, 200], t)); for (let x = 0; x < 240; x += 9) { const h = 5 + (x * 7) % 7; R(x, 58 - h, 5, h + 2, mix([24, 30, 48], [74, 74, 84], t)); }
      R(58, 46, 54, 20, mix([54, 24, 34], [168, 66, 52], t)); R(54, 40, 62, 8, mix([90, 96, 130], [246, 226, 220], t)); for (let k = 0; k < 4; k++) R(63 + k * 12, 52, 7, 7, mix([255, 200, 120], [255, 236, 190], t)); R(124, 52, 22, 13, mix([50, 34, 34], [130, 90, 70], t)); R(122, 48, 26, 5, mix([90, 96, 130], [246, 226, 220], t));
      R(40, 26, 1, 40, mix([120, 126, 150], [255, 255, 255], t)); const fy = 58 - t * 30, wv = Math.sin(now * 3); R(41, fy, 14, 8, '#c4232b'); R(41, fy + 3 + wv * 0.4, 14, 2, '#f4f1ea'); R(45, fy, 2, 8, '#f4f1ea');
      // beach, ice with a path of light, the jetty with everyone from behind
      R(0, 70, 240, 6, mix([70, 72, 98], [222, 204, 190], t)); R(0, 76, 240, 44, mix([44, 58, 96], [236, 178, 176], t)); for (let k = 0; k < 40; k++) R((k * 53) % 240, 78 + (k * 7) % 40, 9, 1, mix([70, 86, 124], [255, 220, 206], t)); for (let k = 0; k < 11; k++) { g.globalAlpha = t * 0.55; R(sx - 7 - k + Math.sin(now * 2 + k) * 2, 77 + k * 4, 14 + k * 2, 2, '#ffe6a8'); } g.globalAlpha = 1;
      R(6, 104, 228, 5, mix([48, 36, 34], [150, 108, 82], t)); R(6, 109, 228, 2, mix([28, 22, 26], [96, 66, 54], t)); for (let k = 0; k < 10; k++) R(12 + k * 24, 109, 3, 11, mix([28, 22, 26], [96, 66, 54], t));
      const n = imgs.length, st = Math.min(20, 214 / n), x0 = 120 - (n * st) / 2; g.imageSmoothingEnabled = false;
      imgs.forEach((im, k) => { g.filter = `brightness(${0.5 + t * 0.5})`; g.drawImage(im, 9 * 16, 0, 16, 16, Math.round(x0 + k * st), 89 + Math.round(Math.sin(now * 1.3 + k) * 0.3), 16, 16); });
      const me = Math.round(x0 + people.indexOf('player') * st); // from the second picture on: lying across her feet (legs tucked away)
      if (i < 1) { lie = 0; g.drawImage(dog, 9 * 16, 0, 16, 16, me + Math.round(st / 2), 93, 16, 16); } else { lie = Math.min(1, lie + dt * 1.4); g.drawImage(dog, 3 * 16, 0, 16, 13, me + Math.round((st / 2) * (1 - lie)), 92 + Math.round(lie * 3), 16, 13 - Math.round(lie * 3)); }
      g.filter = 'none'; g.restore();
    });
    w.done.then(resolve);
  });
}

// the wedding photo: what is on the screen right now, as a polaroid
export function polaroid(scene, text) {
  return new Promise((resolve) => {
    scene.game.renderer.snapshot(async (img) => { // (the picture first, then the flash)
      sfx('shutter'); scene.cameras.main.flash(420, 255, 255, 255); await new Promise((r) => setTimeout(r, 450)); const u = img?.src || ''; const w = open(`<div class="d24-pol">${u ? `<img src="${u}">` : ''}<p>${text}</p></div><div class="row"><button class="btn go">Behold billedet</button></div>`, 'd24-cine2', { esc: false }); w.$('.go').onclick = () => w.end(true); w.key((e) => { if (isPress(e)) { e.preventDefault(); w.end(true); } }); await w.done; resolve(true); });
  });
}

// ================= through the window =================
// Henrik lays the second plate. Four small pictures; she clicks on.
export function windowScene(scene) {
  const LINES = ['Du kigger to centimeter over karmen. Henrik dækker bord. Han har strøget dugen.', 'Han stiller den anden tallerken. Han retter på gaflen. Så retter han på den igen.', 'Så ser han op. Lige ud i mørket. Lige på <b>dig</b>.', 'Han ser kun sig selv i ruden. Han retter på kraven. Så går han ud i køkkenet.'];
  const w = open('<canvas class="d24-sun" width="1200" height="600"></canvas><p class="cap"></p><div class="more">▼</div>', 'd24-cine', { esc: false });
  const cv = w.$('canvas'), g = cv.getContext('2d'), hen = scene.textures.get('henrik').getSourceImage(); let i = 0, t = 0, last = performance.now();
  const R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, b); };
  const show = () => { t = 0; w.$('.cap').innerHTML = LINES[i]; if (i === 2) sfx('heart'); };
  const go = () => { if (performance.now() - last < 700) return; last = performance.now(); i++; if (i >= LINES.length) w.end(true); else show(); };
  show(); w.box.onclick = go; w.key((e) => { if (isPress(e)) { e.preventDefault(); go(); } });
  w.loop((dt, now) => {
    t += dt; g.save(); g.scale(5, 5); g.imageSmoothingEnabled = false;
    R(0, 0, 240, 120, '#3a1a1c'); for (let y = 0; y < 120; y += 9) R(0, y, 240, 1, '#2a1214'); // the red planks, dark
    R(46, 6, 148, 98, '#cfd6e2'); R(50, 10, 140, 90, '#5a3a24'); R(50, 10, 140, 58, '#8a5c34'); for (let x = 50; x < 190; x += 14) R(x, 10, 1, 58, '#7a4e2a');
    R(158, 18, 22, 28, '#4a2e1c'); R(161, 21, 16, 22, '#d8c8a0'); R(166, 26, 6, 8, '#a08058'); // her picture on the wall
    const hx = i === 0 ? 62 + Math.min(1, t / 2.2) * 26 : i === 3 ? 96 + Math.min(1, Math.max(0, t - 1.6) / 2) * 96 : 96, walk = (i === 0 && t < 2.2) || (i === 3 && t > 1.6), row = i >= 2 && !walk ? 0 : i === 1 || walk ? 2 : 2;
    g.save(); g.beginPath(); g.rect(50, 10, 140, 90); g.clip(); g.drawImage(hen, (row * 3 + (walk ? 1 + (Math.floor(now * 5) % 2) : 0)) * 16, 0, 16, 16, Math.round(hx) - 24, 24, 56, 56); if (i === 3 && t < 1.4) R(hx + 1, 60 - Math.min(8, t * 9), 5, 4, '#e6b892'); g.restore();
    R(50, 74, 140, 26, '#e9e6da'); R(50, 74, 140, 2, '#ffffff'); for (let x = 54; x < 190; x += 12) R(x, 84, 6, 16, '#dcd8c8');
    R(68, 77, 22, 4, '#9fb4c4'); R(71, 77, 16, 2, '#f4f8fb'); const px2 = i === 0 ? hx + 14 : 132, py = i === 0 ? 66 : i === 1 ? Math.min(77, 66 + t * 12) : 77; R(px2, py, 22, 4, '#9fb4c4'); R(px2 + 3, py, 16, 2, '#f4f8fb'); if (i > 0) { R(128 + (i === 1 ? Math.sin(t * 4) : 0), 76, 1, 6, '#8c919c'); R(157, 76, 1, 6, '#8c919c'); }
    for (const x of [106, 118]) { R(x, 64, 3, 13, '#f4f1ea'); const f = Math.sin(now * 9 + x) * 0.6; R(x + f, 60, 2, 4, '#ffd84a'); g.globalAlpha = 0.12; g.fillStyle = '#ffc060'; g.beginPath(); g.arc(x + 1, 62, 20 + f * 2, 0, 7); g.fill(); g.globalAlpha = 1; }
    R(119, 10, 3, 90, '#cfd6e2'); R(50, 48, 140, 3, '#cfd6e2'); R(50, 10, 13, 62, '#a8302a'); R(177, 10, 13, 62, '#a8302a'); for (let y = 12; y < 70; y += 6) { R(52, y, 9, 1, '#c4504a'); R(179, y, 9, 1, '#c4504a'); }
    R(40, 102, 160, 7, '#eef4fb'); R(46, 100, 148, 3, '#f8fbff'); // snow on the sill, and the top of two heads
    g.globalAlpha = 0.16; R(54, 12, 3, 84, '#ffffff'); R(126, 12, 5, 84, '#ffffff'); g.globalAlpha = 1;
    const duck = i === 2 ? Math.min(9, t * 40) : i === 3 ? 7 : 0, top = state.look?.hair || '#e8c96a'; R(92, 107 + duck, 18, 14, top); R(90, 111 + duck, 22, 10, top); R(134, 111 + duck, 6, 7, '#a8763e'); R(146, 111 + duck, 6, 7, '#a8763e'); R(136, 113 + duck, 14, 9, '#c98f4e');
    for (let k = 0; k < 26; k++) R((k * 47 + now * (6 + k % 4)) % 240, (k * 31 + now * (14 + (k % 5) * 3)) % 120, 1, 1, '#eef4fb');
    g.restore();
  });
  return w.done;
}

// ================= Lyttetragten =================
// Turn the great horn to where the knocking is loudest and keep it there for three knocks. When Henrik walks overhead: do not move it.
export function hornGame() {
  const w = open(`<h2>Lyttetragten</h2><div class="sub">Drej tragten med <b>← →</b> (eller hold knapperne). Find retningen, hvor <b>bankelyden</b> er kraftigst, og hold den dér i <b>tre bank</b>. Når Henrik går hen over jer: <b>rør den ikke</b>. Den knirker.</div>
    <canvas class="d24-run d24-horn" width="960" height="420"></canvas>${FB}<div class="row"><button class="btn ghost close">Luk</button><button class="btn tl">◀ Drej</button><button class="btn tr">Drej ▶</button></div>`, 'd22-wide');
  const cv = w.$('canvas'), g = cv.getContext('2d'), R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, b); };
  const AIM = 118, OTHER = [[205, 'generatoren', 24], [318, 'vinden i stigen', 22], [48, 'vand i et rør', 18]]; // degrees, 0 = north
  const diff = (a, b) => Math.abs(((a - b + 540) % 360) - 180), near = (a) => Math.max(0, 1 - diff(ang, a) / 55);
  let ang = 330, dir = 0, hits = 0, knockT = 1.4, pulse = 0, phase = 'quiet', ph = 5, foot = 0, footT = 0, caught = 0, squeak = 0, done = false; const ripple = [];
  const say = (h) => { w.$('.fb').innerHTML = h; };
  const hold = (b, d) => { b.onpointerdown = (e) => { e.preventDefault(); dir = d; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { if (dir === d) dir = 0; }; };
  hold(w.$('.tl'), -1); hold(w.$('.tr'), 1);
  w.key((e) => { if (done) { if (isPress(e)) { e.preventDefault(); w.$('.go')?.click(); } return; } if (['ArrowLeft', 'KeyA'].includes(e.code)) dir = -1; else if (['ArrowRight', 'KeyD'].includes(e.code)) dir = 1; else return; e.preventDefault(); }, (e) => { if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) dir = 0; });
  w.loop((dt, now) => {
    if (!done) {
      ph -= dt;
      if (ph <= 0) { if (phase === 'quiet') { phase = 'warn'; ph = caught > 1 ? 1.9 : 1.2; sfx('step'); say('Et brædt giver sig over jer …'); foot = -20; } else if (phase === 'warn') { phase = 'walk'; ph = 2.6; footT = 0; say('<b>Han går hen over jer. Rør ikke tragten.</b>'); } else { phase = 'quiet'; ph = 6 + Math.random() * 2.5; say(`Skridtene forsvinder. ${D()} ånder ud.`); } }
      if (phase === 'walk') { foot += dt * 108; footT -= dt; if (footT <= 0) { footT = 0.55; sfx('step'); } if (dir) { caught++; hits = 0; phase = 'freeze'; ph = 1.8; squeak = 1; dir = 0; sfx('creak'); sfx('wrong'); say('❌ <b>KNIIIRK.</b> Skridtene standser. Støv drysser ned. Han lytter også. … Så går han videre.'); } } else if (phase !== 'freeze') ang = (ang + dir * dt * 62 + 360) % 360;
      if (phase === 'freeze') dir = 0;
      knockT -= dt; if (knockT <= 0) { knockT = 2.1; const n = near(AIM); pulse = 1; ripple.push({ t: 0, n }); if (n > 0.25) { sfx('knock'); setTimeout(() => w.alive && sfx('knock'), 190); }
        if (diff(ang, AIM) < 13) { hits++; sfx('tick'); if (hits >= 3) { done = true; sfx('clue'); w.$('.tl').remove(); w.$('.tr').remove(); w.win(`<b>Dér.</b> Ikke op. Ikke ud. Sydøst: <b>bag væggen i køjerummet.</b> Der er et rum mere på den anden side.`); } else say(`✓ Bank. Bank. Lige dér. Hold den (${hits} af 3).`); } else { if (hits) say('Du mistede lyden igen.'); hits = 0; } }
      BOT.horn = { ang, aim: AIM, phase };
    }
    pulse = Math.max(0, pulse - dt * 1.6); squeak = Math.max(0, squeak - dt); ripple.forEach((r) => { r.t += dt; }); if (ripple[0]?.t > 1.4) ripple.shift();
    g.save(); g.scale(4, 4); R(0, 0, 240, 105, '#2a2e2c'); for (let y = 14; y < 105; y += 13) R(0, y, 240, 1, '#232725'); for (let x = 0; x < 240; x += 30) R(x, 0, 1, 105, '#232725');
    R(0, 0, 240, 11, '#4a3222'); for (let x = 0; x < 240; x += 20) R(x, 0, 1, 11, '#2e1f14'); R(0, 11, 240, 2, '#1a120c'); // the floor above
    if (phase === 'walk' || phase === 'freeze') { const x = foot; R(x, 7 - (Math.floor(now * 4) % 2), 9, 4, '#0c0a08'); R(x + 13, 7 - (Math.floor(now * 4 + 1) % 2), 9, 4, '#0c0a08'); for (let k = 0; k < 9; k++) R(x + ((k * 13) % 26), 14 + ((now * 34 + k * 9) % 40), 1, 1, '#a89a80'); } else if (phase === 'warn') for (let k = 0; k < 5; k++) R(6 + k * 5, 14 + ((now * 34 + k * 9) % 30), 1, 1, '#a89a80');
    const cx = 86, cy = 58, a = ((ang - 90) * Math.PI) / 180, jig = squeak ? Math.sin(now * 60) * 1.5 : 0;
    g.strokeStyle = '#4c524e'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 38, 0, 7); g.stroke(); for (let k = 0; k < 24; k++) { const b = (k * Math.PI) / 12; R(cx + Math.cos(b) * 38, cy + Math.sin(b) * 38, k % 6 ? 1 : 2, k % 6 ? 1 : 2, k % 6 ? '#6d7a70' : '#d9b45e'); }
    g.font = '8px VT323'; g.fillStyle = '#c9c2ae'; g.fillText('N', cx - 2, cy - 38); g.fillText('S', cx - 2, cy + 45); g.fillText('Ø', cx + 41, cy + 3); g.fillText('V', cx - 46, cy + 3);
    for (const r of ripple) { g.globalAlpha = Math.max(0, r.n * (1 - r.t / 1.4)); g.strokeStyle = '#ffd84a'; g.beginPath(); g.arc(cx + Math.cos(a) * (40 - r.t * 24), cy + Math.sin(a) * (40 - r.t * 24), 3 + r.t * 9, 0, 7); g.stroke(); g.globalAlpha = 1; }
    g.save(); g.translate(cx + jig, cy); g.rotate(a); for (let i = 0; i < 26; i++) { const h = 3 + i * 0.85; R(4 + i, -h / 2, 1, Math.max(2, h), i % 5 ? '#7d8a80' : '#a9b8ac'); } R(30, -12, 2, 24, '#c3d0c6'); R(-8, -3, 13, 6, '#55625a'); R(-12, -2, 5, 4, '#d9b45e'); g.restore(); R(cx - 3, cy - 3, 6, 6, '#3a3f46');
    // the meter: what the horn hears
    R(150, 24, 78, 64, '#14171a'); R(151, 25, 76, 62, '#1d2226'); g.fillStyle = '#c9c2ae'; g.fillText('Det, du hører', 155, 34);
    const bars = [['bank', near(AIM) * (0.35 + pulse * 0.65), '#ffd84a'], ...OTHER.map(([b, n, wd]) => [n, Math.max(0, 1 - diff(ang, b) / (wd + 14)) * (0.75 + Math.sin(now * 5 + b) * 0.12), '#6d8a9c'])];
    bars.forEach(([n, v, c], k) => { g.fillStyle = '#a8b0aa'; g.fillText(n, 155, 44 + k * 11.5); R(155, 45 + k * 11.5, 68, 2, '#2c3338'); R(155, 45 + k * 11.5, 68 * v, 2, c); });
    for (let k = 0; k < 3; k++) R(155 + k * 9, 91, 7, 5, k < hits ? '#7ad17a' : '#3a423e'); g.restore();
  });
  return w.done;
}

// ================= Fluffy in the air duct =================
export function ventGame(scene) {
  // smells: l = lavender and tea (Maja) · u = wool and pipe (Henrik) · k = potatoes · s = snow and cold. flow 1 = towards the dog, -1 = away from it
  const J = [
    { t: 'Tre åbninger. Snus først.', o: [['k', 1], ['l', 1], ['s', 1]], ok: 1, bad: ['Kartofler. Meget fristende. Men nej.', '', 'Kulde. Det er vejen ud. Vi skal ind.'] },
    { t: 'Lavendel to steder. Men det ene sted er der nogen anden med.', o: [['l', 1], ['s', 1], ['lu', 1]], ok: 0, bad: ['', 'Sne og stjerner. Ikke hende.', 'Uld og kold pibe. HAN har båret hendes tæpper her forbi. Pelsen rejser sig.'] },
    { t: 'Lavendel til begge sider. Luften kommer dér, hvor nogen <b>trækker vejret</b>.', o: [['l', -1], ['u', 1], ['l', 1]], ok: 2, bad: ['Duften blæser væk fra dig. Den er på vej derind, ikke derfra. Blind vej.', 'Ham. NEJ.', ''] },
    { t: 'Sidste kryds. Langt inde: nogen, der hvisker et tal for sig selv.', o: [['lu', -1], ['l', 1], ['l', -1]], ok: 1, bad: ['Gammel uld. En krog, hvor han har stået og lyttet.', '', 'Samme duft, men den er gammel og på vej væk.'] },
  ];
  const w = open(`<h2>${D()} i luftskakten</h2><div class="sub">Du er <b>${D()}</b> nu. Vanten er i munden. <b>Mellemrum</b> = snus. Vælg så en åbning med <b>← ↑ →</b> eller klik på den.<br><span class="d24-key"><i style="background:#b89ae8"></i> lavendel og te <i style="background:#8c919c"></i> uld og pibe <i style="background:#c9a24a"></i> kartofler <i style="background:#bfe2f4"></i> sne</span></div>
    <canvas class="d24-run" width="960" height="400"></canvas>${FB}<div class="row"><button class="btn sn">👃 Snus [mellemrum]</button></div>`, 'd22-wide', { esc: false });
  const COL = { l: '#b89ae8', u: '#8c919c', k: '#c9a24a', s: '#bfe2f4' }, X = [44, 120, 196], cv = w.$('canvas'), g = cv.getContext('2d'), dog = scene.textures.get('dog').getSourceImage(), R = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, b); };
  let n = 0, sniff = 0, smelled = false, move = null, done = false, wrong = 0;
  const say = (h) => { w.$('.fb').innerHTML = h; }; say(J[0].t);
  const snus = () => { if (done || move) return; sniff = 4.5; smelled = true; sfx('sniff'); };
  const take = (k) => {
    if (done || move) return; if (!smelled) return say('Det er helt mørkt. Brug næsen først.');
    move = { k, t: 0, ok: k === J[n].ok }; sfx('step'); setTimeout(() => w.alive && sfx('step'), 260);
  };
  w.$('.sn').onclick = snus; cv.onpointerdown = (e) => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 240; take(x < 82 ? 0 : x < 158 ? 1 : 2); };
  w.key((e) => { if (done) { if (isPress(e)) { e.preventDefault(); w.$('.go')?.click(); } return; } if (['Space', 'KeyE', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) snus(); return; } const k = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, KeyW: 1, ArrowRight: 2, KeyD: 2 }[e.code]; if (k !== undefined) { e.preventDefault(); if (!e.repeat) take(k); } });
  w.loop((dt, now) => {
    sniff = Math.max(0, sniff - dt); BOT.vent = done ? null : { ok: J[n].ok, busy: !!move };
    if (move) { move.t += dt; if (move.t > 1) { const m = move; move = null; if (m.ok) { n++; smelled = false; sniff = 0; if (n >= J.length) { n = J.length - 1; done = true; sfx('heart'); w.$('.sn').remove(); w.win(`En rist. En stribe stearinlys. En hånd uden vante. ${D()} lægger det, den har i munden, lige midt i den.`); } else { sfx('tick'); say(`✓ Rigtigt. ${J[n].t}`); } } else { wrong++; sfx('wrong'); say(`${J[n].bad[m.k]} ${D()} bakker ud igen.${wrong > 1 ? ' <i>(Følg det lilla, der driver <b>hen imod</b> dig, og som ikke er blandet med gråt.)</i>' : ''}`); } } }
    const z = move ? Math.min(1, move.t) : 0; g.save(); g.scale(4, 4); g.imageSmoothingEnabled = false; R(0, 0, 240, 100, '#1a1d1f');
    if (move) { const f = 1 + z * (move.ok ? 2.2 : 0.8 * Math.sin(z * Math.PI)); g.translate(X[move.k], 46); g.scale(f, f); g.translate(-X[move.k], -46); }
    for (let y = 0; y < 100; y += 10) for (let x = -((y / 10) % 2) * 10; x < 240; x += 20) R(x + 1, y + 1, 18, 8, ['#33383a', '#2d3234', '#383d3f'][(x * 3 + y) % 3 < 0 ? 0 : Math.abs(x * 3 + y) % 3]); R(0, 84, 240, 16, '#26292b');
    X.forEach((x, k) => { R(x - 21, 24, 42, 48, '#4c5355'); R(x - 19, 26, 38, 46, '#15181a'); R(x - 14, 31, 28, 41, '#0b0d0e'); R(x - 9, 37, 18, 35, '#050607'); R(x - 21, 72, 42, 3, '#5a6163');
      if (sniff > 0) { const [sm, fl] = J[n].o[k], al = Math.min(1, sniff); for (let q = 0; q < 26; q++) { const u = ((q * 0.137 + now * 0.32) % 1), v = fl > 0 ? u : 1 - u, c = COL[sm[q % sm.length]]; g.globalAlpha = al * (fl > 0 ? 0.35 + v * 0.6 : 0.95 - (1 - v) * 0.6); const s = 1 + v * 2.2; R(x + Math.sin(q * 2.4 + now * 1.5) * (4 + v * 17), 50 + v * 30 + Math.cos(q * 1.7) * 4, s, s, c); } g.globalAlpha = 1; } });
    g.restore(); g.save(); g.scale(4, 4); g.imageSmoothingEnabled = false;
    g.fillStyle = '#c9c2ae'; g.font = '9px VT323'; ['←', '↑', '→'].forEach((c, k) => g.fillText(c, X[k] - 2, 21));
    if (!done) { const bob = move ? Math.floor(now * 9) % 2 : sniff > 0 ? Math.floor(now * 12) % 2 : 0; g.drawImage(dog, (9 + (move ? 1 + (Math.floor(now * 9) % 2) : 0)) * 16, 0, 16, 16, 104 + (move ? (X[move.k] - 120) * z : 0), 70 + bob - z * 14, 32 - z * 10, 32 - z * 10); }
    g.restore();
  });
  return w.done;
}
