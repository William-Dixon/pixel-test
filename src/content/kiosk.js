// ✏️ DAY 10: the kiosk game at Sandby Strand ("Ruths Kiosk"). A cooking time-management game in the browser.
// Customers queue at the counter with an order bubble and hearts that run down. Make each order from its parts:
// grill, toast, warm, add the toppings, and serve. Serving quickly in a row gives a combo.
// The one rule for toppings: click an unfinished item to select it, then click the toppings. A finished item that
// someone ordered is served with one click. runRound(cfg) → Promise<{ win, coins, regularOk, quit }>.
import { ui } from '../ui.js';
import { sfx } from '../audio.js';
import { PEOPLE, personDataURL } from '../art.js';

// ---------- pixel icons (one character = one pixel) ----------
const PAL = {
  b: '#d9a05a', B: '#b07a3a', p: '#e89a9a', s: '#9a4a2a', S: '#6a2a1a', k: '#2a1a14', r: '#d8322c', y: '#e8c032', o: '#a8742a',
  w: '#f4f1ea', W: '#d8d2c4', c: '#6a3a1e', C: '#8a5a32', g: '#e8b85a', G: '#c08a32', d: '#f0e0b0', m: '#9a2a3a', M: '#c0405a',
  x: '#8c919c', X: '#5c6066', t: '#e9e3d0', '1': '#3f6b8a', '2': '#c0302a', R: '#c9a25a', Q: '#8a5a22', e: '#e8e2a0', E: '#c9c06a', a: '#4a8f3a', A: '#2c6a2a',
  h: '#f0a8a8', H: '#d88a8a', z: '#f2d24a', Z: '#d8b02a', n: '#f6f0e8', N: '#f0b8d0', j: '#b0203a', J: '#d84060', l: '#c99a6a', L: '#8a6040', v: '#3a2a20',
};
function icon(rows, cls = '') {
  const h = rows.length, w = rows[0].length;
  let s = '';
  rows.forEach((r, y) => { for (let x = 0; x < w; x++) if (r[x] !== '.') s += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[r[x]]}"/>`; });
  return `<svg class="px ${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${s}</svg>`;
}
const I = {
  bun: icon(['............', '...bbbbbb...', '.bbBbbbbBbb.', 'bbbbbbbbbbbb', 'bBbbbbbbbbBb', '.bbbbbbbbbb.', '..BBBBBBBB..', '............']),
  raw: icon(['............', '............', '.pppppppppp.', 'pppppppppppp', 'pppppppppppp', '.pppppppppp.', '............', '............']),
  cooked: icon(['............', '............', '.ssssssssss.', 'sSssssSsssss', 'sssssSssssSs', '.ssssssssss.', '............', '............']),
  burnt: icon(['............', '............', '.kkkkkkkkkk.', 'kSkkkkSkkkkk', 'kkkkkSkkkkSk', '.kkkkkkkkkk.', '............', '............']),
  pack: icon(['............', '.xxxxxxxxxx.', '.xppppppppx.', '.xppppppppx.', '.xxxxxxxxxx.', '.xppppppppx.', '.xppppppppx.', '.xxxxxxxxxx.']),
  ketchup: icon(['....rr......', '....rr......', '...rrrr.....', '..rrrrrr....', '..rwwwwr....', '..rwrrwr....', '..rrrrrr....', '..rrrrrr....']),
  sennep: icon(['....yy......', '....yy......', '...yyyy.....', '..yyyyyy....', '..ywwwwy....', '..ywyywy....', '..yyyyyy....', '..yyyyyy....']),
  loeg: icon(['............', '..WWWWWWWW..', '..WoGoGoGW..', '..WGoGoGoW..', '..WoGoGoGW..', '..WGoGoGoW..', '..WWWWWWWW..', '............']),
  cup: icon(['............', '..wwwwwwww..', '..wWWWWWWwww', '..wWWWWWWw.w', '..wwwwwwwwww', '...wwwwww...', '............', '............']),
  cocoa: icon(['............', '..wwwwwwww..', '..wcCccCcwww', '..wwwwwwww.w', '..wwwwwwwwww', '...wwwwww...', '............', '............']),
  cream: icon(['....wwww....', '...wwwwww...', '..wwwwwwww..', '..wcCccCcwww', '..wwwwwwww.w', '..wwwwwwwwww', '...wwwwww...', '............']),
  can: icon(['....xx......', '...wwww.....', '...w11w.....', '...w11w.....', '...w11w.....', '...w11w.....', '...wwww.....', '............']),
  batter: icon(['............', '............', '.WWWWWWWWWW.', 'WddddddddddW', 'WWddddddddWW', '.WWWWWWWWWW.', '..WWWWWWWW..', '............']),
  doughy: icon(['............', '..dd..dd....', '.dddddddd...', '.dddddddd.dd', '..dd..dd.ddd', '.........dd.', '............', '............']),
  half: icon(['............', '..gg..gg....', '.gdddgddd...', '.dddddddd.gg', '..dd..dd.gdd', '.........dd.', '............', '............']),
  aeble: icon(['............', '..gg..gg....', '.gwggGwgg...', '.GgggGggg.gg', '..GG..GG.gwg', '.........GG.', '............', '............']),
  aburnt: icon(['............', '..kk..kk....', '.kSkkkSkk...', '.kkkkkkkk.kk', '..kk..kk.kSk', '.........kk.', '............', '............']),
  mug: icon(['............', '..tttttt....', '..t....ttt..', '..t....t.t..', '..t....ttt..', '..t....t....', '..tttttt....', '............']),
  glogg: icon(['............', '..tttttt....', '..tmMmmttt..', '..tmmmmt.t..', '..tmmMmttt..', '..tmmmmt....', '..tttttt....', '............']),
  pot: icon(['............', '.XX......XX.', '.XxxxxxxxxX.', '.XmMmmmMmmX.', '.XmmmmMmmmX.', '.XxxxxxxxxX.', '..XXXXXXXX..', '............']),
  hd: (t) => icon(t ? ['............', '...RRRRRR...', '.RRsssssssR.', 'RsSsssSsssR.', 'RRsssssssRRR', '.RRRRRRRRRR.', '..QQQQQQQQ..', '............'] : ['............', '...bbbbbb...', '.bbsssssssb.', 'bsSsssSsssb.', 'bbsssssssbbb', '.bbbbbbbbbb.', '..BBBBBBBB..', '............']),
  bunR: icon(['............', '...RRRRRR...', '.RRQRRRRQRR.', 'RRRRRRRRRRRR', 'RQRRRRRRRRQR', '.RRRRRRRRRR.', '..QQQQQQQQ..', '............']),
  bunB: icon(['............', '...kkkkkk...', '.kkSkkkkSkk.', 'kkkkkkkkkkkk', 'kSkkkkkkkkSk', '.kkkkkkkkkk.', '..SSSSSSSS..', '............']),
  remo: icon(['....EE......', '....EE......', '...eeee.....', '..eeeeee....', '..ewwwwe....', '..weEEew....', '..eeeeee....', '..eeeeee....']),
  agurk: icon(['............', '..aaa..aaa..', '.aEeEaaEeEa.', '.aeEeaaeEea.', '.aEeEaaEeEa.', '..aaa..aaa..', '............', '............']),
  skum: icon(['............', '..nnn..NNN..', '..nnn..NNN..', '..nnn..NNN..', '....NNN.....', '....NNN.....', '....NNN.....', '............']),
  cocoa2: icon(['..n..N......', '..wwwwwwww..', '..wcCcnCcwww', '..wwwwwwww.w', '..wwwwwwwwww', '...wwwwww...', '............', '............']),
  sukker: icon(['...xxxx.....', '..xwwwwx....', '..xwwwwx....', '..xxxxxx....', '...x.x.x....', '..w.w.w.w...', '...w.w.w....', '............']),
  sylt: icon(['............', '...xxxxx....', '..jjjjjjj...', '..jJJjjjj...', '..jjjjjjj...', '..jjjJJjj...', '..jjjjjjj...', '............']),
  mandler: icon(['............', '............', '.lLl..vv.lL.', '.llL.vvv.Ll.', '..Ll..v..ll.', '.LLLLLLLLLL.', '..LLLLLLLL..', '............']),
  tbread: icon(['............', '.nnnnnnnnnn.', '.nWWWWWWWWn.', '.nWnnnnnnWn.', '.nWnnnnnnWn.', '.nWWWWWWWWn.', '.nnnnnnnnnn.', '............']),
  ham: icon(['............', '...hhhhhh...', '..hHhhhhHh..', '.hhhhwhhhhh.', '.hhwhhhhwhh.', '..hhhhhhhh..', '...hhhhhh...', '............']),
  ost: icon(['............', '.......zz...', '.....zzzzz..', '...zzzZzzz..', '.zzZzzzzzZz.', '.zzzzzzZzzz.', '.ZZZZZZZZZZ.', '............']),
  toast: icon(['............', '.RRRRRRRRRR.', '.RQQQQQQQQR.', '.RhhzzhhzzR.', '.RQQQQQQQQR.', '.RRRRRRRRRR.', '..QQQQQQQQ..', '............']),
  traw: icon(['............', '.nnnnnnnnnn.', '.nnnnnnnnnn.', '.nhhzzhhzzn.', '.nnnnnnnnnn.', '.nnnnnnnnnn.', '............', '............']),
  tburnt: icon(['............', '.kkkkkkkkkk.', '.kSSSSSSSSk.', '.kSkkSkkSSk.', '.kSSSSSSSSk.', '.kkkkkkkkkk.', '..SSSSSSSS..', '............']),
  toaster: icon(['............', '..xxxxxxxx..', '.xXvvXXvvXx.', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '.xxxxxxx2xx.', '.XXXXXXXXXX.', '............']),
  press: icon(['............', '.XXXXXXXXXX.', '.XxxxxxxxxX.', '.XXXXXXXXXX.', '.XxxxxxxxxX.', '.XXXXXXXXXX.', '..X......X..', '............']),
  board: icon(['............', '............', '.LLLLLLLLLl.', '.LllllllllLl', '.LllllllllL.', '.LLLLLLLLLL.', '............', '............']),
  coin: icon(['..yyyy..', '.yyGGyy.', 'yyGyyGyy', 'yyGyyGyy', 'yyGyyGyy', '.yyGGyy.', '..yyyy..']),
  heart: icon(['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...']),
  heart0: icon(['.xx.xx.', 'x..x..x', 'x.....x', '.x...x.', '..x.x..', '...x...']),
};
// ---------- what can go on what ----------
const EXTRAS = {
  hd: [['ketchup', 'ketchup', 'ketchup'], ['sennep', 'sennep', 'sennep'], ['remo', 'remoulade', 'remo'], ['loeg', 'ristede løg', 'loeg'], ['agurk', 'agurk', 'agurk']],
  cocoa: [['floede', 'flødeskum', 'can'], ['skum', 'skumfiduser', 'skum']],
  aeble: [['sukker', 'flormelis', 'sukker'], ['sylt', 'syltetøj', 'sylt']],
  glogg: [['mandler', 'mandler og rosiner', 'mandler']],
  toast: [],
};
const XNAME = Object.fromEntries(Object.values(EXTRAS).flat().map(([k, n]) => [k, n]));
const XICON = Object.fromEntries(Object.values(EXTRAS).flat().map(([k, , i]) => [k, i]));
const KIND = Object.fromEntries(Object.entries(EXTRAS).flatMap(([kind, l]) => l.map(([k]) => [k, kind])));
const BASE = { hd: (it) => I.hd(it.t), cocoa: (it) => (it.x.length ? I.cocoa2 : I.cocoa), aeble: () => I.aeble, glogg: () => I.glogg, toast: () => I.toast };
const NAME = { hd: 'hotdog', cocoa: 'kakao', aeble: 'æbleskiver', glogg: 'gløgg', toast: 'parisertoast' };
const PRICE = { hd: 8, cocoa: 6, aeble: 7, glogg: 7, toast: 11 };
const itemKey = (it) => `${it.k}|${it.t ? 'r' : ''}|${[...it.x].sort().join('+')}`;
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const itemName = (it) => `${it.t ? 'ristet ' : ''}${NAME[it.k]}${it.x.length === 5 ? ' m. det hele' : it.x.length ? ` m. ${[...it.x].map((k) => XNAME[k]).join(', ')}` : ''}`;
const itemPrice = (it) => PRICE[it.k] + 2 * it.x.length + (it.t ? 2 : 0);
function orderHtml(it) {
  return `<span class="ks-it" data-k="${itemKey(it)}" data-tip="${cap(itemName(it))}"><i>${BASE[it.k](it)}</i>${it.t ? '<b class="ks-r">ristet</b>' : ''}<em>${[...it.x].map((k) => I[XICON[k]]).join('')}</em></span>`;
}

// random, but the same every time for one round (so a replay is fair)
function rng(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const SKIN = ['#f0c6a0', '#e3b48f', '#c68a5c', '#f8e0cc', '#b07a52', '#e9c09b'], HAIR = ['#2a1a14', '#6b4a2e', '#e8c96a', '#b8b0a0', '#9a3a32', '#e9ecef', '#141010'];
const COAT = [['#3f6b8a', '#2c4e66'], ['#8a3a4a', '#6e2e3b'], ['#4a8f5a', '#376a43'], ['#c9a25a', '#a57e2e'], ['#5a4632', '#463624'], ['#2c2c33', '#1b1d24'], ['#d87a9a', '#b8607e']];
function pick(r, list, n) { const l = [...list], out = []; while (out.length < n && l.length) out.push(l.splice(Math.floor(r() * l.length), 1)[0]); return out; }
function randomItem(r, menu, lvl) {
  const k = menu[Math.floor(r() * menu.length)], xs = EXTRAS[k].map(([x]) => x);
  if (k === 'hd') return { k, t: r() < 0.5, x: r() < 0.08 * lvl ? xs : pick(r, xs, Math.floor(r() * (lvl + 2))) };
  if (k === 'cocoa') return { k, x: pick(r, xs, Math.floor(r() * 3)) };
  if (k === 'aeble') return { k, x: pick(r, xs, 1 + Math.floor(r() * 2)) };
  if (k === 'glogg') return { k, x: r() < 0.6 ? xs : [] };
  return { k, x: [] };
}
function randomOrder(r, menu, lvl) {
  const n = lvl === 1 ? (r() < 0.6 ? 1 : 2) : lvl === 2 ? 1 + Math.floor(r() * 3) : 2 + Math.floor(r() * 2);
  return Array.from({ length: n }, () => randomItem(r, menu, lvl));
}
const portraitCache = new Map();
function portrait(key, pal) {
  const id = key || JSON.stringify(pal);
  if (!portraitCache.has(id)) portraitCache.set(id, personDataURL(pal || PEOPLE[key], 'down', 4));
  return portraitCache.get(id);
}

// ================= one round =================
// cfg: { n, title, menu, count, gap, patience, goal, specials: [{ at, key, name, order, say, thanks, regular }], up, easy, tutorial, dogName, start, calm }
export function runRound(cfg) {
  return new Promise((resolve) => {
    const easy = cfg.easy ? 1 : 0, up = cfg.up || {};
    if (easy) cfg = { ...cfg, goal: Math.round(cfg.goal * 0.75 / 5) * 5, gap: cfg.gap * 1.15 };
    const SLOW = easy ? 1.35 : 1, LAMP = up.lamp ? 1.8 : 1;
    const T = {
      cook: 5200, burn: 12000 * LAMP * SLOW, rist: 3500, ristBurn: 9500 * LAMP * SLOW, fill: up.cocoa ? 1300 : 2400,
      aFlip: 4200, aBurn: 9000 * SLOW, aDone: 4200, aKeep: 14000 * LAMP * SLOW, gFill: 1800, heat: 4000, hot: 40000,
      press: 5000, pressBurn: 11000 * LAMP * SLOW,
    };
    const has = (k) => cfg.menu.includes(k);
    const r = rng(cfg.n * 977 + 13);
    // the round lasts a fixed time (cfg.duration); customers keep coming until closing. Specials come at cfg.specials[].at seconds
    const DUR = cfg.duration || 240000;
    const specials = cfg.specials.map((sp) => ({ ...sp, order: sp.order.map((o) => ({ ...o, x: [...(o.x || [])] })), patience: cfg.patience * (sp.regular ? 1.35 : 1.2) }));
    function nextCustomer() {
      const i = specials.findIndex((sp) => S.t >= sp.at * 1000);
      let c;
      if (i >= 0) c = specials.splice(i, 1)[0];
      else { const coat = COAT[Math.floor(r() * COAT.length)]; c = { pal: { skin: SKIN[Math.floor(r() * SKIN.length)], hair: HAIR[Math.floor(r() * HAIR.length)], top: coat[0], topDark: coat[1], bottom: '#2a2a35', long: r() < 0.45 }, order: randomOrder(r, cfg.menu, cfg.n), patience: cfg.patience }; }
      c.patience *= (up.music ? 1.25 : 1) * (easy ? 1.5 : 1) * (cfg.calm ? 1.1 : 1) * (1 + 0.12 * (c.order.length - 1)); c.left = c.order.map((o) => ({ ...o }));
      return c;
    }
    const S = {
      t: 0, coins: cfg.start || 0, combo: 0, lastServe: -99999, next: 1200, served: 0, missed: 0, regularOk: true, paused: !!cfg.tutorial, done: false,
      slots: [null, null, null, null], grill: Array(up.grill ? 3 : 2).fill(null), toaster: [null, null], plates: [null, null, null],
      boards: [null, null], press: [null, null], cups: [null, null], pans: [null, null], mugs: [null, null], pot: { hot: 0, heat: -1 },
      sel: null, dumpArm: null,
    };
    const slot = (kind, i, label) => `<button class="ks-slot ${kind}" data-a="${kind}" data-i="${i}"><small>${label}</small></button>`;
    const src = (a, ic, label, sm) => `<button class="ks-src${sm ? ' sm' : ''}" data-a="${a}">${I[ic]}<small>${label}</small></button>`;
    const xbtn = (kind) => EXTRAS[kind].map(([k, n, ic]) => `<button class="ks-src sm x" data-a="x" data-x="${k}">${I[ic]}<small>${n === 'mandler og rosiner' ? 'Mandler' : n[0].toUpperCase() + n.slice(1)}</small></button>`).join('');
    const sec = (k, title, body, from) => `<section class="${!k || has(k) ? '' : 'off'}"><h3>${title}</h3><div class="ks-row">${body}</div>${!k || has(k) ? '' : `<em>Fra runde ${from}</em>`}</section>`;
    const m = ui.modal(`<div class="ks">
      <div class="ks-top"><b>${cfg.title}</b><span class="ks-goal"><i></i><span></span></span><span class="ks-combo"></span><span class="ks-doghint">🐾 Brændt: klik · Forkert: klik 2× → ${cfg.dogName}</span><span class="ks-left"></span><button class="ks-pause" title="Pause [Esc]">❚❚</button></div>
      <div class="ks-counter">${[0, 1, 2, 3].map((i) => `<div class="ks-cust" data-i="${i}"></div>`).join('')}</div>
      <div class="ks-say"></div>
      <div class="ks-work">
        ${sec('hd', 'Pølsevogn', `${src('pack', 'pack', 'Pølser')}${S.grill.map((_, i) => slot('grill', i, 'Grill')).join('')}${src('bun', 'bun', 'Brød')}${S.toaster.map((_, i) => slot('toaster', i, 'Brødrister')).join('')}${S.plates.map((_, i) => slot('plate', i, 'Tallerken')).join('')}<span class="ks-gap"></span>${xbtn('hd')}`)}
        ${sec('cocoa', 'Kakao', `${src('cupsrc', 'cup', 'Kop')}${S.cups.map((_, i) => slot('cup', i, 'Maskine')).join('')}${xbtn('cocoa')}`)}
        ${sec('toast', 'Parisertoast', `${src('tbread', 'tbread', 'Toastbrød')}${src('ham', 'ham', 'Skinke', 1)}${src('ost', 'ost', 'Ost', 1)}${S.boards.map((_, i) => slot('board', i, 'Bræt')).join('')}${S.press.map((_, i) => slot('press', i, 'Toastjern')).join('')}`, 2)}
        ${sec('aeble', 'Æbleskiver', `${src('batter', 'batter', 'Dej')}${S.pans.map((_, i) => slot('pan', i, 'Pande')).join('')}${xbtn('aeble')}`, 2)}
        ${sec('glogg', 'Gløgg', `<button class="ks-src pot" data-a="pot">${I.pot}<small>Varm op</small></button>${S.mugs.map((_, i) => slot('mug', i, 'Krus')).join('')}${xbtn('glogg')}`, 3)}
      </div>
      <div class="ks-over hidden"></div>
    </div>`, 'kiosk');
    const box = m.box, $ = (q) => box.querySelector(q), $$ = (q) => [...box.querySelectorAll(q)];
    const over = $('.ks-over');

    // ---------- the state of each slot (also written to data-s, which tests read) ----------
    const plateSpec = (p) => p && p.sausage ? { k: 'hd', t: p.toasted, x: p.x } : null;
    const cupSpec = (c) => c && c.t >= T.fill ? { k: 'cocoa', x: c.x } : null;
    const panState = (p) => !p ? '' : !p.flipped ? (p.t < T.aFlip ? 'doughy' : p.t < T.aBurn ? 'flip' : 'aburnt') : p.t < T.aDone ? 'half' : p.t < T.aDone + T.aKeep ? 'done' : 'aburnt';
    const panSpec = (p) => panState(p) === 'done' ? { k: 'aeble', x: p.x } : null;
    const mugSpec = (g) => g && g.t >= T.gFill ? { k: 'glogg', x: g.x } : null;
    const pressState = (p) => !p ? '' : p.t < T.press ? 'toasting' : p.t < T.press + T.pressBurn ? 'done' : 'burnt';
    const pressSpec = (p) => pressState(p) === 'done' ? { k: 'toast', x: [] } : null;
    const SPEC = { plate: (i) => plateSpec(S.plates[i]), cup: (i) => cupSpec(S.cups[i]), pan: (i) => panSpec(S.pans[i]), mug: (i) => mugSpec(S.mugs[i]), press: (i) => pressSpec(S.press[i]) };
    const wanted = (spec) => spec && S.slots.some((c) => c && c.left.some((o) => itemKey(o) === itemKey(spec)));

    // ---------- drawing ----------
    const ring = (f, col) => `background: conic-gradient(${col} ${Math.round(Math.min(1, f) * 360)}deg, #ffffff14 0)`;
    function put(el, html, st, cls, style = '') {
      if (el._h !== html) { el.innerHTML = html; el._h = html; }
      el.dataset.s = st; el.className = `ks-slot ${el.dataset.a}${cls ? ` ${cls}` : ''}`; el.style.cssText = style;
    }
    const xs = (x) => (x.length ? `<em class="ks-xs">${[...x].map((k) => I[XICON[k]]).join('')}</em>` : '');
    function draw() {
      S.slots.forEach((c, i) => {
        const el = $$('.ks-cust')[i];
        if (!c) { if (el.dataset.who) { el.innerHTML = ''; el.dataset.who = ''; el.className = 'ks-cust'; } return; }
        if (el.dataset.who !== String(c.uid)) {
          el.dataset.who = String(c.uid); el.className = `ks-cust in${c.regular ? ' regular' : c.name ? ' cameo' : ''}`;
          el.innerHTML = `<img src="${portrait(c.key, c.pal)}" alt=""><div class="ks-name">${c.name || ''}</div><div class="ks-order"></div><div class="ks-hearts"></div><div class="ks-tip"></div>`;
        }
        const o = c.left.map(orderHtml).join('');
        const oe = el.querySelector('.ks-order'); if (oe._h !== o) { oe.innerHTML = o; oe._h = o; el.querySelector('.ks-tip').innerHTML = `<b>${c.name || 'Kunden'} vil have:</b>${c.left.map((it) => `<span>${itemName(it) === 'hotdog' ? 'Hotdog uden noget' : cap(itemName(it))}</span>`).join('')}`; }
        const h = Math.max(0, Math.ceil(5 * c.p)), he = el.querySelector('.ks-hearts');
        if (he._n !== h) { he.innerHTML = Array.from({ length: 5 }, (_, k) => (k < h ? I.heart : I.heart0)).join(''); he._n = h; }
        el.classList.toggle('angry', c.p < 0.3);
      });
      const sel = (kind, i) => (S.sel && S.sel.kind === kind && S.sel.i === i ? ' sel' : '') + (S.dumpArm === `${kind}${i}` ? ' armed' : '');
      const ready = (kind, i) => (wanted(SPEC[kind](i)) ? ' ready' : '');
      $$('.ks-slot.grill').forEach((el, i) => {
        const g = S.grill[i];
        if (!g) return put(el, '<small>Grill</small>', '');
        const st = g.t < T.cook ? 'raw' : g.t < T.burn ? 'cooked' : 'burnt';
        put(el, I[st] + (st === 'cooked' && g.t > T.burn - 2500 ? '<b class="warn">!</b>' : ''), st, st, st === 'raw' ? ring(g.t / T.cook, '#e0b83f88') : st === 'cooked' ? ring((g.t - T.cook) / (T.burn - T.cook), '#c0302a66') : '');
      });
      $$('.ks-slot.toaster').forEach((el, i) => {
        const b = S.toaster[i];
        if (!b) return put(el, `${I.toaster}<small>Brødrister</small>`, '', 'empty');
        const st = b.t < T.rist ? 'toasting' : b.t < T.rist + T.ristBurn ? 'toasted' : 'burnt';
        put(el, st === 'burnt' ? I.bunB : st === 'toasted' ? I.bunR : I.bun, st, st === 'toasted' ? 'cooked' : st, st === 'toasting' ? ring(b.t / T.rist, '#e0b83f88') : st === 'toasted' ? ring((b.t - T.rist) / T.ristBurn, '#c0302a66') : '');
      });
      $$('.ks-slot.plate').forEach((el, i) => {
        const p = S.plates[i], sp = plateSpec(p);
        if (!p) return put(el, '<small>Tallerken</small>', '');
        put(el, (sp ? I.hd(p.toasted) + xs(p.x) : p.toasted ? I.bunR : I.bun), sp ? itemKey(sp) : `bun:${p.toasted ? 'r' : 'p'}`, sel('plate', i) + ready('plate', i));
      });
      $$('.ks-slot.cup').forEach((el, i) => {
        const c = S.cups[i], sp = cupSpec(c);
        if (!c) return put(el, '<small>Maskine</small>', '');
        put(el, (sp ? (c.x.length ? I.cocoa2 : I.cocoa) + xs(c.x) : I.cup), sp ? itemKey(sp) : 'fill', sel('cup', i) + ready('cup', i), sp ? '' : ring(c.t / T.fill, '#8a5a3288'));
      });
      $$('.ks-slot.board').forEach((el, i) => {
        const b = S.boards[i];
        if (!b) return put(el, `${I.board}<small>Bræt</small>`, '', 'empty');
        const st = `b${b.ham ? 'h' : ''}${b.cheese ? 'c' : ''}`;
        put(el, I.traw + `<em class="ks-xs">${b.ham ? I.ham : ''}${b.cheese ? I.ost : ''}</em>`, st, (st === 'bhc' ? 'cooked' : '') + sel('board', i));
      });
      $$('.ks-slot.press').forEach((el, i) => {
        const p = S.press[i], st = pressState(p);
        if (!p) return put(el, `${I.press}<small>Toastjern</small>`, '', 'empty');
        put(el, st === 'burnt' ? I.tburnt : st === 'done' ? I.toast : I.traw, st === 'done' ? itemKey(pressSpec(p)) : st, (st === 'burnt' ? 'burnt' : '') + sel('press', i) + ready('press', i),
          st === 'toasting' ? ring(p.t / T.press, '#e0b83f88') : st === 'done' ? ring((p.t - T.press) / T.pressBurn, '#c0302a66') : '');
      });
      $$('.ks-slot.pan').forEach((el, i) => {
        const p = S.pans[i], st = panState(p);
        if (!p) return put(el, '<small>Pande</small>', '');
        const f = st === 'doughy' ? p.t / T.aFlip : st === 'flip' ? (p.t - T.aFlip) / (T.aBurn - T.aFlip) : st === 'half' ? p.t / T.aDone : st === 'done' ? (p.t - T.aDone) / T.aKeep : 0;
        put(el, (st === 'aburnt' ? I.aburnt : st === 'done' ? I.aeble + xs(p.x) : st === 'flip' || st === 'half' ? I.half : I.doughy) + (st === 'flip' ? '<b class="warn">VEND!</b>' : ''),
          st === 'done' ? itemKey(panSpec(p)) : st, (st === 'flip' ? 'flip' : st === 'aburnt' ? 'aburnt' : '') + sel('pan', i) + ready('pan', i), st === 'aburnt' ? '' : ring(f, st === 'flip' || st === 'done' ? '#c0302a66' : '#e0b83f88'));
      });
      $$('.ks-slot.mug').forEach((el, i) => {
        const g = S.mugs[i], sp = mugSpec(g);
        if (!g) return put(el, '<small>Krus</small>', '');
        put(el, sp ? I.glogg + xs(g.x) : I.mug, sp ? itemKey(sp) : 'fill', sel('mug', i) + ready('mug', i), sp ? '' : ring(g.t / T.gFill, '#9a2a3a88'));
      });
      const pot = $('.ks-src.pot'), pst = S.pot.heat >= 0 ? 'heating' : S.pot.hot > 0 ? 'hot' : 'cold';
      pot.dataset.s = pst; pot.classList.toggle('hot', pst === 'hot');
      pot.querySelector('small').textContent = pst === 'heating' ? 'Varmer …' : pst === 'hot' ? 'Hæld op' : 'Varm op';
      pot.style.cssText = pst === 'heating' ? ring(S.pot.heat / T.heat, '#c0302a88') : pst === 'hot' ? ring(S.pot.hot / T.hot, '#c0302a44') : '';
      const f = Math.min(1, S.coins / cfg.goal);
      $('.ks-goal i').style.width = `${f * 100}%`; $('.ks-goal span').innerHTML = `${I.coin} ${S.coins} / ${cfg.goal}`;
      $('.ks-goal').classList.toggle('met', S.coins >= cfg.goal);
      $('.ks-combo').innerHTML = S.combo > 1 ? `Combo ×${S.combo}` : '';
      const s = Math.max(0, Math.ceil((DUR - S.t) / 1000));
      $('.ks-left').textContent = S.t >= DUR ? 'Lukketid!' : `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      $('.ks-left').classList.toggle('low', s <= 20);
    }
    function float(el, txt, col = '#ffd84a') {
      const b = el.getBoundingClientRect(), k = box.firstElementChild.getBoundingClientRect(), f = document.createElement('div');
      f.className = 'ks-float'; f.innerHTML = txt; f.style.color = col; f.style.left = `${b.left - k.left + b.width / 2}px`; f.style.top = `${b.top - k.top}px`;
      box.firstElementChild.append(f); setTimeout(() => f.remove(), 1100);
    }
    const shake = (el, msg) => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); if (msg) float(el, msg, '#ff8a7a'); sfx('wrong'); };
    let sayTimer;
    function speech(c, txt) {
      if (!txt) return;
      const el = $('.ks-say'); el.innerHTML = `<b>${c.name}:</b> ${txt}`; el.classList.add('on');
      clearTimeout(sayTimer); sayTimer = setTimeout(() => el.classList.remove('on'), 4500);
    }

    // ---------- serving ----------
    let uid = 0;
    function serve(spec) {
      const key = itemKey(spec);
      const c = S.slots.filter(Boolean).sort((a, b) => a.arrived - b.arrived).find((x) => x.left.some((o) => itemKey(o) === key));
      if (!c) return false;
      c.left.splice(c.left.findIndex((o) => itemKey(o) === key), 1);
      sfx('click'); S.sel = null;
      if (!c.left.length) leave(c, true);
      return true;
    }
    function leave(c, happy) {
      const i = S.slots.indexOf(c), el = $$('.ks-cust')[i];
      S.slots[i] = null;
      if (happy) {
        S.combo = S.t - S.lastServe < 8000 ? S.combo + 1 : 1; S.lastServe = S.t;
        const tip = Math.max(0, Math.ceil(5 * c.p)) * 2, bonus = S.combo > 1 ? (S.combo - 1) * 3 : 0;
        const pay = c.order.reduce((a, o) => a + itemPrice(o), 0) + tip + bonus;
        S.coins += pay; S.served++; sfx('coin');
        float(el, `+${pay}${bonus ? ' <small>combo!</small>' : ''}`);
        speech(c, c.thanks);
      } else {
        S.missed++; S.combo = 0; sfx('wrong'); float(el, 'Gik sur 😤', '#ff8a7a');
        if (c.regular) { S.regularOk = false; finish(); }
      }
      if (!S.slots.some(Boolean)) S.next = Math.min(S.next, S.t + 1500); // an empty counter fills up again soon
    }

    // ---------- clicks ----------
    const firstFree = (arr) => arr.findIndex((x) => !x);
    const toDog = (el, clear) => { clear(); S.sel = null; S.dumpArm = null; sfx('heart'); float(el, `${cfg.dogName}: nam! 🐾`, '#ffb0c0'); };
    // a finished item: serve it if someone ordered it, else select it (for toppings); clicked again while selected → to the dog
    function readyClick(kind, i, el, spec, clear) {
      if (serve(spec)) { clear(); return; }
      const isSel = S.sel && S.sel.kind === kind && S.sel.i === i;
      if (isSel && S.dumpArm === `${kind}${i}`) return toDog(el, clear);
      S.sel = { kind, i };
      if (isSel) { S.dumpArm = `${kind}${i}`; float(el, 'Klik igen: til hunden', '#ffb0c0'); setTimeout(() => { if (S.dumpArm === `${kind}${i}`) S.dumpArm = null; }, 1800); } else sfx('click');
    }
    // where a topping goes: the selected item if it fits, else the first one of the right kind without it
    function target(kind, x) {
      const ARR = { hd: ['plate', S.plates, plateSpec], cocoa: ['cup', S.cups, cupSpec], aeble: ['pan', S.pans, panSpec], glogg: ['mug', S.mugs, mugSpec] }[kind];
      const [sk, arr, spec] = ARR, okAt = (i) => spec(arr[i]) && !arr[i].x.includes(x);
      if (S.sel && S.sel.kind === sk && okAt(S.sel.i)) return [sk, S.sel.i, arr[S.sel.i]];
      const i = arr.findIndex((_, j) => okAt(j));
      return i < 0 ? null : [sk, i, arr[i]];
    }
    function act(a, i, el, x) {
      if (S.paused || S.done) return;
      switch (a) {
        case 'pack': { const k = firstFree(S.grill); if (k < 0) return shake(el); S.grill[k] = { t: 0 }; sfx('sizzle'); break; }
        case 'grill': {
          const g = S.grill[i]; if (!g) return act('pack', 0, el);
          if (g.t >= T.burn) return toDog(el, () => { S.grill[i] = null; });
          if (g.t < T.cook) return shake(el, 'Ikke færdig');
          const okP = (j) => S.plates[j] && !S.plates[j].sausage;
          const k = S.sel && S.sel.kind === 'plate' && okP(S.sel.i) ? S.sel.i : S.plates.findIndex((_, j) => okP(j));
          if (k < 0) return shake(el, 'Læg et brød først');
          S.plates[k].sausage = true; S.grill[i] = null; S.sel = { kind: 'plate', i: k }; sfx('click'); break;
        }
        case 'bun': { const k = firstFree(S.plates); if (k < 0) return shake(el); S.plates[k] = { sausage: false, toasted: false, x: [] }; sfx('click'); break; }
        case 'toaster': {
          const b = S.toaster[i];
          if (!b) { S.toaster[i] = { t: 0 }; sfx('click'); break; }
          if (b.t >= T.rist + T.ristBurn) return toDog(el, () => { S.toaster[i] = null; });
          if (b.t < T.rist) return shake(el, 'Ikke ristet endnu');
          const k = firstFree(S.plates); if (k < 0) return shake(el, 'Ingen tom tallerken');
          S.plates[k] = { sausage: false, toasted: true, x: [] }; S.toaster[i] = null; sfx('click'); break;
        }
        case 'plate': {
          const p = S.plates[i]; if (!p) return act('bun', 0, el);
          if (!p.sausage) { if (S.dumpArm === `plate${i}`) return toDog(el, () => { S.plates[i] = null; }); S.sel = { kind: 'plate', i }; S.dumpArm = `plate${i}`; setTimeout(() => { if (S.dumpArm === `plate${i}`) S.dumpArm = null; }, 1800); float(el, 'Mangler en pølse', '#ff8a7a'); break; }
          readyClick('plate', i, el, plateSpec(p), () => { S.plates[i] = null; }); break;
        }
        case 'x': {
          const kind = KIND[x], t = target(kind, x);
          if (!t) return shake(el, { hd: 'Ingen hotdog at komme det på', cocoa: 'Ingen færdig kakao', aeble: 'Ingen færdige æbleskiver', glogg: 'Ingen gløgg' }[kind]);
          t[2].x.push(x); S.sel = { kind: t[0], i: t[1] }; sfx('click'); break;
        }
        case 'cupsrc': { const k = firstFree(S.cups); if (k < 0) return shake(el); S.cups[k] = { t: 0, x: [] }; sfx('pour'); break; }
        case 'cup': {
          const c = S.cups[i]; if (!c) return act('cupsrc', 0, el);
          if (c.t < T.fill) return shake(el);
          readyClick('cup', i, el, cupSpec(c), () => { S.cups[i] = null; }); break;
        }
        case 'tbread': { const k = firstFree(S.boards); if (k < 0) return shake(el); S.boards[k] = { ham: false, cheese: false }; sfx('click'); break; }
        case 'ham': case 'ost': {
          const f = a === 'ham' ? 'ham' : 'cheese', okB = (j) => S.boards[j] && !S.boards[j][f];
          const k = S.sel && S.sel.kind === 'board' && okB(S.sel.i) ? S.sel.i : S.boards.findIndex((_, j) => okB(j));
          if (k < 0) return shake(el, 'Læg toastbrød på et bræt');
          S.boards[k][f] = true; S.sel = { kind: 'board', i: k }; sfx('click'); break;
        }
        case 'board': {
          const b = S.boards[i]; if (!b) return act('tbread', 0, el);
          if (!(b.ham && b.cheese)) { S.sel = { kind: 'board', i }; return shake(el, 'Skinke og ost'); }
          const k = firstFree(S.press); if (k < 0) return shake(el, 'Toastjernet er fyldt');
          S.press[k] = { t: 0 }; S.boards[i] = null; S.sel = null; sfx('sizzle'); break;
        }
        case 'press': {
          const p = S.press[i], st = pressState(p); if (!p) return;
          if (st === 'burnt') return toDog(el, () => { S.press[i] = null; });
          if (st === 'toasting') return shake(el, 'Ikke færdig');
          readyClick('press', i, el, pressSpec(p), () => { S.press[i] = null; }); break;
        }
        case 'batter': { if (!has('aeble')) return; const k = firstFree(S.pans); if (k < 0) return shake(el); S.pans[k] = { t: 0, flipped: false, x: [] }; sfx('sizzle'); break; }
        case 'pan': {
          const p = S.pans[i]; if (!p) return act('batter', 0, el);
          const st = panState(p);
          if (st === 'aburnt') return toDog(el, () => { S.pans[i] = null; });
          if (st === 'doughy') return shake(el, 'Ikke endnu');
          if (st === 'flip') { p.flipped = true; p.t = 0; sfx('wood'); float(el, 'Vendt!'); break; }
          if (st === 'half') return shake(el);
          readyClick('pan', i, el, panSpec(p), () => { S.pans[i] = null; }); break;
        }
        case 'pot': {
          if (!has('glogg')) return;
          if (S.pot.heat >= 0) return shake(el, 'Den varmer');
          if (!S.pot.hot) { S.pot.heat = 0; sfx('sizzle'); break; }
          const k = firstFree(S.mugs); if (k < 0) return shake(el); S.mugs[k] = { t: 0, x: [] }; sfx('pour'); break;
        }
        case 'mug': {
          const g = S.mugs[i]; if (!g) return act('pot', 0, $('.ks-src.pot'));
          if (g.t < T.gFill) return;
          readyClick('mug', i, el, mugSpec(g), () => { S.mugs[i] = null; }); break;
        }
      }
      draw();
    }
    box.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('[data-a]'); if (!b || !box.contains(b)) return;
      e.preventDefault(); act(b.dataset.a, +b.dataset.i, b, b.dataset.x);
    });

    // ---------- the clock ----------
    let last = performance.now(), raf;
    function step(now) {
      const dt = Math.min(100, now - last); last = now;
      if (!S.paused && !S.done) {
        S.t += dt;
        for (const l of [S.grill, S.toaster, S.press, S.pans]) for (const g of l) if (g) g.t += dt;
        for (const c of S.cups) if (c && c.t < T.fill) c.t += dt;
        for (const g of S.mugs) if (g && g.t < T.gFill) g.t += dt;
        if (S.pot.heat >= 0) { S.pot.heat += dt; if (S.pot.heat >= T.heat) { S.pot.heat = -1; S.pot.hot = T.hot; sfx('clue'); } } else if (S.pot.hot > 0) S.pot.hot = Math.max(0, S.pot.hot - dt);
        for (const c of S.slots) if (c) { c.waited += dt; c.p = 1 - c.waited / c.patience; if (c.p <= 0) leave(c, false); }
        const free = firstFree(S.slots);
        if (S.t < DUR - 15000 && free >= 0 && S.t >= S.next) {
          const c = nextCustomer(); c.uid = ++uid; c.waited = 0; c.p = 1; c.arrived = S.t; S.slots[free] = c;
          S.next = S.t + cfg.gap * (0.8 + r() * 0.4);
          if (c.say) speech(c, c.say);
          sfx(c.regular || c.name ? 'heart' : 'click');
        }
        // closing time: no new customers in the last 15 s; at 0:00 the ones still waiting are told to come back tomorrow
        if (S.t >= DUR || (S.t >= DUR - 15000 && !S.slots.some(Boolean))) {
          if (S.slots.some((c) => c && c.regular)) S.regularOk = false;
          if (specials.some((sp) => sp.regular)) S.regularOk = false;
          finish();
        }
        draw();
      }
      raf = requestAnimationFrame(step);
    }

    // ---------- pause, the start and the end ----------
    function showOver(html, buttons) {
      over.innerHTML = `<div class="ks-panel">${html}<div class="row">${buttons.map((b, i) => `<button class="btn${i ? ' ghost' : ''}" data-b="${i}">${b}</button>`).join('')}</div></div>`;
      over.classList.remove('hidden');
      return new Promise((res) => over.querySelectorAll('[data-b]').forEach((b) => { b.onclick = () => { over.classList.add('hidden'); res(+b.dataset.b); }; }));
    }
    async function pause() {
      if (S.done || S.paused) return; S.paused = true;
      const b = await showOver('<h2>Pause</h2><p>Kunderne venter pænt.</p>', ['Fortsæt', 'Luk kiosken (prøv senere)']);
      if (b === 1) return end({ quit: true });
      S.paused = false; last = performance.now();
    }
    $('.ks-pause').onclick = pause;
    const key = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); pause(); } };
    window.addEventListener('keydown', key, true);
    const vis = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', vis);
    function finish() {
      if (S.done) return; S.done = true;
      const win = S.coins >= cfg.goal && S.regularOk;
      setTimeout(() => end({ win, coins: S.coins, regularOk: S.regularOk, served: S.served, missed: S.missed }), 900);
    }
    function end(res) {
      S.done = true; cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key, true); document.removeEventListener('visibilitychange', vis);
      m.close(); resolve(res);
    }
    draw();
    const how = (ic, html) => `<li>${ic}<span>${html}</span></li>`;
    const tutorial = cfg.tutorial === 1 ? [
      how(I.pack, 'Klik på <b>pølserne</b> for at lægge en på grillen. Brun = færdig. <b>Pas på, den brænder!</b>'),
      how(I.bunR, 'Klik på <b>brød</b> for et almindeligt brød på en tallerken. Vil kunden have et <b>ristet</b> brød, så læg det i <b>brødristeren</b> først (klik på den).'),
      how(I.hd(false), 'Klik på den færdige pølse, så kommer den i brødet. Klik så på <b>toppings</b>: ketchup, sennep, remoulade, løg, agurk. "Det hele" = alle fem.'),
      how(I.cocoa2, 'Klik på en <b>kop</b> for kakao. Flødeskum og skumfiduser kommer på, når den er færdig.'),
      how(I.coin, 'Er en ting færdig og bestilt, så <b>klik på den for at servere</b>. Ellers bliver den <b>valgt</b> (den lyser), og så kommer de næste toppings på den.'),
      how(I.heart, 'Hjerterne viser kundens tålmodighed. Hurtig service = drikkepenge. Flere i træk = <b>combo</b>.'),
      how('<i class="ks-paw">🐾</i>', `Brændt? Klik på det. Forkert? Klik to gange. Så får ${cfg.dogName} det.`),
    ] : cfg.tutorial === 2 ? [
      how(I.toast, '<b>Parisertoast:</b> toastbrød på et bræt, så skinke og ost. Klik på brættet, så kommer det i <b>toastjernet</b>. Den kan brænde!'),
      how(I.aeble, '<b>Æbleskiver:</b> dej på panden. Når der står <b>VEND!</b>, så klik. Når de er færdige: flormelis og syltetøj, og så servér.'),
    ] : cfg.tutorial === 3 ? [
      how(I.pot, '<b>Gløgg:</b> gryden skal <b>varmes op</b> først (klik på den). Når den er varm, hælder du op med et klik. Den <b>køler af</b> efter et stykke tid.'),
      how(I.mandler, 'Mandler og rosiner på gløggen, hvis kunden vil have det.'),
    ] : null;
    if (tutorial) {
      showOver(`<h2>${cfg.tutorial === 1 ? 'Ruths Kiosk · sådan gør du' : 'Nyt i denne runde'}</h2><ul class="ks-how">${tutorial.join('')}</ul><p>Mål for runden: <b>${cfg.goal} mønter</b>. Og sørg for, at <b>stamkunden</b> (med guldkant) får sin mad.</p>`, ['Åbn kiosken!'])
        .then(() => { S.paused = false; last = performance.now(); });
    }
    raf = requestAnimationFrame(step);
  });
}

// the upgrade picker between rounds
export function pickUpgrade(owned, coins) {
  const ALL = [
    ['grill', 'Ekstra grillplads', 'Tre pølser på grillen ad gangen.'],
    ['cocoa', 'Turbo-kakaomaskine', 'Kakaoen er færdig næsten dobbelt så hurtigt.'],
    ['music', 'Julemusik i højttaleren', 'Kunderne venter en fjerdedel længere.'],
    ['lamp', 'Varmelampe', 'Maden brænder meget langsommere.'],
  ].filter(([k]) => !owned[k]);
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>Du tjente ${coins} mønter!</h2><div class="sub">Ruth: "Vælg én ting til kiosken. Den betaler jeg."</div><div class="ks-ups">${ALL.map(([k, t, d]) => `<button class="ks-up" data-k="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`, 'kiosk-up');
    m.box.querySelectorAll('.ks-up').forEach((b) => { b.onclick = () => { sfx('coin'); m.close(); resolve(b.dataset.k); }; });
  });
}
