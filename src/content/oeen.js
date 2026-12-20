// ✏️ ØEN – a settlers board game on the coffee table at home (asked for by William, 18 Dec).
// Classic rules on a random island of 19 hexes: two settlements and two roads each to start (snake order),
// roll the dice, collect resources, build roads, settlements and cities, buy development cards, trade with the
// bank, the harbours or each other. A 7 moves the robber (and everyone with more than 7 cards discards half).
// Longest road (5+) and largest army (3+ knights) are worth 2 points each. First to 10 points wins (10–15, chosen on the start screen; saved as G.win).
// 2–4 players at one screen (pass it around), each a person or the computer. The game is saved in
// state.flags.oeen after every move, so she can stop and carry on another evening.
import { ui } from '../ui.js';
import { state, save } from '../state.js';
import { sfx } from '../audio.js';
import { PEOPLE, personDataURL, dogDataURL, DEFAULT_DOG } from '../art.js';

// ✏️ the characters she can pick for each seat (a person at the screen, or the computer playing as them)
const CHARS = () => [
  ['player', state.name || 'Zille'], ['william_home', 'William'], ['dog', state.dog?.name || 'Fluffy'],
  ['jasmina', 'Jasmina'], ['laura', 'Laura'], ['lea', 'Lea'], ['aksel', 'Aksel'], ['ida', 'Ida'],
  ['ea', 'Ea'], ['pia', 'Pia'], ['tommy', 'Tommy'], ['anton', 'Anton'], ['alberte', 'Alberte'], ['nanni', 'Nanni'],
  ['janne', 'Janne'], ['louis', 'Louis'], ['birgitte', 'Krogh'], ['kasper', 'Kasper'], ['betjent', 'Hassan'],
  ['maja', 'Maja'], ['lene', 'Lotte'], ['jytte', 'Jytte'], ['kirsten', 'Kirsten'], ['ole', 'Ole'], ['rask', 'Rask'], ['asta', 'Asta'],
].filter(([k]) => k === 'dog' || PEOPLE[k]);
const PICS = {};
const face = (who) => {
  if (!who) return '';
  if (!PICS[who]) { try { PICS[who] = who === 'dog' ? dogDataURL(state.dog || DEFAULT_DOG, 'down', 4) : personDataURL(PEOPLE[who], 'down', 4); } catch { PICS[who] = ''; } }
  return PICS[who];
};

// ---------- the pieces of the game ----------
const RES = ['tr', 'le', 'ul', 'ko', 'ma'];
const RN = { tr: 'Træ', le: 'Ler', ul: 'Uld', ko: 'Korn', ma: 'Malm' };
const RI = { tr: '🌲', le: '🧱', ul: '🐑', ko: '🌾', ma: '⛰️' };
const HEXCOL = { tr: '#2f6b3a', le: '#b4582e', ul: '#8cc56a', ko: '#e3bd45', ma: '#7d8694', de: '#e4d3a0' };
const COST = { road: { tr: 1, le: 1 }, settle: { tr: 1, le: 1, ul: 1, ko: 1 }, city: { ko: 2, ma: 3 }, dev: { ul: 1, ko: 1, ma: 1 } };
const DEVN = { ridder: 'Ridder', point: 'Sejrspoint', vej: 'Vejbygning', overflod: 'Overflod', monopol: 'Monopol' };
const DEVHOW = { ridder: 'Flyt røveren, og tag et kort fra en nabo.', point: 'Ét skjult point. Tæller af sig selv.', vej: 'Byg to veje gratis.', overflod: 'Tag to valgfrie råvarer fra banken.', monopol: 'Vælg en råvare: alle andre giver dig alt, hvad de har af den.' };
const COLORS = [['#c8322c', 'Rød'], ['#2f6fd0', 'Blå'], ['#f08a24', 'Orange'], ['#f4f1ea', 'Hvid']];
const LIMIT = { road: 15, settle: 5, city: 4 };
const WIN = 10, GOALS = [10, 11, 12, 13, 14, 15]; // ✏️ how many points she can choose to play to
let GOAL = WIN; // the choice on the start screen
const goal = () => G?.win || WIN; // old saves have no G.win: 10

const S = 46, SQ3 = Math.sqrt(3);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sum = (h) => RES.reduce((n, r) => n + (h[r] || 0), 0);
const empty = () => ({ tr: 0, le: 0, ul: 0, ko: 0, ma: 0 });
const pips = (n) => (n ? 6 - Math.abs(7 - n) : 0);

// ---------- the board: hexes, corners (vertices), sides (edges), harbours ----------
// Built from the hex list every time (only the random parts are saved).
function geometry(hexes) {
  const V = [], Vk = new Map(), E = [], Ek = new Map();
  const vid = (x, y) => { const k = `${Math.round(x)},${Math.round(y)}`; if (!Vk.has(k)) { Vk.set(k, V.length); V.push({ x, y, hexes: [], adj: [], edges: [] }); } return Vk.get(k); };
  hexes.forEach((h, hi) => {
    h.cx = S * SQ3 * (h.q + h.r / 2); h.cy = S * 1.5 * h.r; h.v = [];
    for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 30); const v = vid(h.cx + S * Math.cos(a), h.cy + S * Math.sin(a)); h.v.push(v); V[v].hexes.push(hi); }
    for (let k = 0; k < 6; k++) {
      const a = h.v[k], b = h.v[(k + 1) % 6], key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!Ek.has(key)) { Ek.set(key, E.length); E.push({ a: Math.min(a, b), b: Math.max(a, b), hexes: [] }); V[a].adj.push(b); V[b].adj.push(a); V[a].edges.push(E.length - 1); V[b].edges.push(E.length - 1); }
      E[Ek.get(key)].hexes.push(hi);
    }
  });
  return { V, E };
}
function newBoard() {
  const hexes = [];
  for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2) hexes.push({ q, r });
  const kinds = shuffle(['tr', 'tr', 'tr', 'tr', 'ul', 'ul', 'ul', 'ul', 'ko', 'ko', 'ko', 'ko', 'le', 'le', 'le', 'ma', 'ma', 'ma', 'de']);
  hexes.forEach((h, i) => { h.res = kinds[i]; });
  const near = (a, b) => Math.abs(a.q - b.q) <= 1 && Math.abs(a.r - b.r) <= 1 && Math.abs(a.q + a.r - b.q - b.r) <= 1 && a !== b;
  for (let tries = 0; tries < 500; tries++) { // no 6 or 8 next to each other
    const nums = shuffle([2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12]);
    let k = 0; hexes.forEach((h) => { h.num = h.res === 'de' ? 0 : nums[k++]; });
    const hot = hexes.filter((h) => h.num === 6 || h.num === 8);
    if (!hot.some((a) => hot.some((b) => near(a, b)))) break;
  }
  const { V, E } = geometry(hexes);
  // nine harbours on the coast, spread around: four 3:1 and one 2:1 for each resource
  const coast = E.map((e, i) => ({ e, i })).filter(({ e }) => e.hexes.length === 1)
    .sort((A, B) => Math.atan2((V[A.e.a].y + V[A.e.b].y) / 2, (V[A.e.a].x + V[A.e.b].x) / 2) - Math.atan2((V[B.e.a].y + V[B.e.b].y) / 2, (V[B.e.a].x + V[B.e.b].x) / 2));
  const types = shuffle(['3', '3', '3', '3', 'tr', 'le', 'ul', 'ko', 'ma']), ports = [], used = new Set();
  const off = Math.floor(Math.random() * coast.length);
  for (let k = 0; k < 9; k++) {
    let j = (off + Math.round((k * coast.length) / 9)) % coast.length;
    while (used.has(coast[j].e.a) || used.has(coast[j].e.b)) j = (j + 1) % coast.length;
    const e = coast[j].e; used.add(e.a); used.add(e.b);
    ports.push({ edge: coast[j].i, type: types[k] });
  }
  return { hexes: hexes.map(({ q, r, res, num }) => ({ q, r, res, num })), ports };
}

// ---------- a new game ----------
function newGame(players) {
  const board = newBoard();
  const deck = shuffle([...Array(14).fill('ridder'), ...Array(5).fill('point'), 'vej', 'vej', 'overflod', 'overflod', 'monopol', 'monopol']);
  return {
    v: 1, board, deck, robber: board.hexes.findIndex((h) => h.res === 'de'),
    players: players.map((p, i) => ({ who: p.who, name: p.name, ai: p.ai, remote: !!p.remote, cid: p.cid || null, col: COLORS[i][0], res: empty(), dev: [], fresh: [], knights: 0, played: false })),
    build: {}, roads: {}, turn: 0, phase: 'setup', setup: 0, dice: null, longest: -1, army: -1, log: [], winner: -1, free: 0, discard: [], fx: [], fxn: 0,
  };
}
// the order of setup turns: 0 1 2 3 3 2 1 0 (each places a settlement and then a road)
const setupOrder = (n) => [...Array(n).keys(), ...[...Array(n).keys()].reverse()];

// ---------- the rules ----------
let G = null, GEO = null;
const P = () => G.players[G.turn];
const geo = () => GEO || (GEO = geometry(G.board.hexes.map((h) => ({ ...h }))));
const can = (p, cost) => RES.every((r) => (p.res[r] || 0) >= (cost[r] || 0));
const pay = (p, cost) => RES.forEach((r) => { p.res[r] -= cost[r] || 0; });
const count = (pi, kind) => kind === 'road' ? Object.values(G.roads).filter((x) => x === pi).length : Object.values(G.build).filter((b) => b.p === pi && !!b.city === (kind === 'city')).length;
const log = (t) => { G.log.unshift(t); G.log = G.log.slice(0, 40); };
// what just happened, for the animations (PC and phones play the ones they haven't shown yet)
const fx = (e) => { if (!G.fx) { G.fx = []; G.fxn = 0; } G.fxn++; G.fx.push({ n: G.fxn, ...e }); if (G.fx.length > 30) G.fx.splice(0, G.fx.length - 30); };

function settleOk(pi, v, setup) {
  const { V } = geo();
  if (G.build[v]) return false;
  if (V[v].adj.some((a) => G.build[a])) return false; // nobody right next to another
  if (setup) return true;
  return V[v].edges.some((e) => G.roads[e] === pi);
}
function roadOk(pi, e, fromV = null) {
  const { E, V } = geo();
  if (G.roads[e] != null) return false;
  const ed = E[e];
  if (fromV != null) return ed.a === fromV || ed.b === fromV;
  return [ed.a, ed.b].some((v) => (G.build[v]?.p === pi) || (!G.build[v] && V[v].edges.some((o) => o !== e && G.roads[o] === pi)));
}
function portsOf(pi) {
  const { E } = geo(), out = new Set();
  for (const pt of G.board.ports) { const e = E[pt.edge]; if (G.build[e.a]?.p === pi || G.build[e.b]?.p === pi) out.add(pt.type); }
  return out;
}
const rate = (pi, r) => { const ps = portsOf(pi); return ps.has(r) ? 2 : ps.has('3') ? 3 : 4; };

function points(pi, hidden = true) {
  let n = 0;
  for (const b of Object.values(G.build)) if (b.p === pi) n += b.city ? 2 : 1;
  if (G.longest === pi) n += 2;
  if (G.army === pi) n += 2;
  if (hidden) { const p = G.players[pi]; n += [...p.dev, ...p.fresh].filter((d) => d === 'point').length; }
  return n;
}
function longestOf(pi) {
  const { E, V } = geo();
  const mine = Object.keys(G.roads).filter((e) => G.roads[e] === pi).map(Number);
  let best = 0;
  const dfs = (v, used, len) => {
    best = Math.max(best, len);
    if (len > 0 && G.build[v] && G.build[v].p !== pi) return; // someone else's house breaks the road
    for (const e of V[v].edges) if (G.roads[e] === pi && !used.has(e)) { used.add(e); dfs(E[e].a === v ? E[e].b : E[e].a, used, len + 1); used.delete(e); }
  };
  for (const e of mine) { dfs(E[e].a, new Set(), 0); dfs(E[e].b, new Set(), 0); }
  return best;
}
function checkLongest() {
  const L = G.players.map((_, i) => longestOf(i)), cur = G.longest;
  const max = Math.max(...L);
  if (max < 5) { if (cur !== -1) { log('Ingen har længere den længste vej.'); fx({ k: 'badge', kind: 'road', from: cur, to: -1 }); } G.longest = -1; return; }
  if (cur !== -1 && L[cur] === max) return;
  const top = L.map((l, i) => (l === max ? i : -1)).filter((i) => i >= 0);
  const next = top.length === 1 ? top[0] : -1;
  if (next !== cur) { fx({ k: 'badge', kind: 'road', from: cur, to: next, len: max }); G.longest = next; if (next >= 0) { log(`🛣️ ${G.players[next].name} har nu den længste vej (${max}).`); sfx('clue'); } }
}
function checkArmy() {
  const p = P(), cur = G.army;
  if (p.knights >= 3 && (cur === -1 || p.knights > G.players[cur].knights) && cur !== G.turn) { fx({ k: 'badge', kind: 'army', from: cur, to: G.turn, len: p.knights }); G.army = G.turn; log(`⚔️ ${p.name} har nu den største hær (${p.knights}).`); sfx('clue'); }
}
function checkWin() {
  if (G.winner >= 0) return true;
  if (points(G.turn) >= goal()) { fx({ k: 'win', p: G.turn, pts: points(G.turn) }); G.winner = G.turn; G.phase = 'over'; log(`🏆 ${P().name} vinder med ${points(G.turn)} point!`); sfx('solved'); return true; }
  return false;
}

function rollDice() {
  const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6), n = a + b;
  ROLLED = Date.now(); GAIN = null;
  G.dice = [a, b]; sfx('dice');
  log(`🎲 ${P().name} slår ${a} + ${b} = ${n}.`);
  if (n === 7) {
    G.discard = G.players.map((p, i) => (sum(p.res) > 7 ? i : -1)).filter((i) => i >= 0);
    G.phase = G.discard.length ? 'discard' : 'robber';
    if (!G.discard.length) log('Røveren! Flyt den til et nyt felt.');
    fx({ k: 'roll', p: G.turn, a, b, pay: [] });
    return;
  }
  ROLLED = Date.now();
  const { V } = geo(), got = G.players.map(() => empty()), payl = [];
  GAIN = got;
  G.board.hexes.forEach((h, hi) => {
    if (h.num !== n || hi === G.robber) return;
    for (let v = 0; v < V.length; v++) if (V[v].hexes.includes(hi) && G.build[v]) { got[G.build[v].p][h.res] += G.build[v].city ? 2 : 1; payl.push([hi, G.build[v].p, h.res, G.build[v].city ? 2 : 1]); }
  });
  fx({ k: 'roll', p: G.turn, a, b, pay: payl });
  got.forEach((g, i) => { RES.forEach((r) => { G.players[i].res[r] += g[r]; }); if (sum(g)) log(`  ${G.players[i].name} får ${fmt(g)}.`); });
  G.phase = 'main';
}
const fmt = (h) => RES.filter((r) => h[r]).map((r) => `${h[r]} ${RI[r]}`).join(' ') || 'ingenting';

function moveRobber(hi) {
  fx({ k: 'robber', from: G.robber, to: hi });
  G.robber = hi; sfx('thunk');
  log(`🦹 Røveren flytter til ${RN[G.board.hexes[hi].res] || 'ørkenen'} (${G.board.hexes[hi].num || '–'}).`);
  const { V } = geo(), victims = new Set();
  for (let v = 0; v < V.length; v++) if (V[v].hexes.includes(hi) && G.build[v] && G.build[v].p !== G.turn && sum(G.players[G.build[v].p].res)) victims.add(G.build[v].p);
  G.victims = [...victims];
  G.phase = G.victims.length > 1 ? 'steal' : (G.back || 'main');
  if (G.victims.length === 1) steal(G.victims[0]);
  if (G.phase !== 'steal') G.back = null;
}
function steal(vi) {
  const v = G.players[vi], bag = RES.flatMap((r) => Array(v.res[r]).fill(r));
  if (bag.length) { const r = bag[Math.floor(Math.random() * bag.length)]; v.res[r]--; P().res[r]++; fx({ k: 'steal', t: G.turn, v: vi, r }); log(`  ${P().name} tager et kort fra ${v.name}.`); }
  G.phase = G.back || 'main'; G.back = null;
}
function endTurn() {
  const p = P(); p.dev.push(...p.fresh); p.fresh = []; p.played = false;
  G.turn = (G.turn + 1) % G.players.length; G.phase = 'roll'; G.dice = null; G.free = 0; G.offer = null;
  log(`— ${P().name}s tur —`); fx({ k: 'turn', p: G.turn });
}

// ---------- building ----------
function placeSettlement(v) {
  const pi = G.turn, setup = G.phase === 'setup';
  G.build[v] = { p: pi }; sfx('wood');
  if (!setup) pay(P(), COST.settle);
  log(`🏠 ${P().name} bygger en bosættelse.`);
  let got = null;
  if (setup && G.setup >= G.players.length) { // the second settlement gives its resources at once
    got = empty();
    for (const hi of geo().V[v].hexes) { const r = G.board.hexes[hi].res; if (r !== 'de') got[r]++; }
    RES.forEach((r) => { P().res[r] += got[r]; });
    if (sum(got)) log(`  og får ${fmt(got)}.`);
  }
  fx({ k: 'settle', p: pi, v, got: got && sum(got) ? true : false });
  if (setup) G.lastV = v;
  checkLongest(); checkWin();
}
function placeRoad(e) {
  G.roads[e] = G.turn; sfx('wood'); fx({ k: 'road', p: G.turn, e });
  if (G.free > 0) G.free--; else if (G.phase !== 'setup') pay(P(), COST.road);
  log(`🛤️ ${P().name} bygger en vej.`);
  checkLongest(); checkWin();
  if (G.phase === 'setup') {
    G.setup++; G.lastV = null;
    const order = setupOrder(G.players.length);
    const was = G.turn;
    if (G.setup >= order.length) { G.turn = 0; G.phase = 'roll'; log(`— Spillet begynder. ${P().name}s tur —`); }
    else G.turn = order[G.setup];
    if (G.turn !== was) fx({ k: 'turn', p: G.turn });
  }
}
function placeCity(v) { G.build[v].city = true; pay(P(), COST.city); sfx('wood'); log(`🏰 ${P().name} bygger en by.`); fx({ k: 'city', p: G.turn, v }); checkWin(); }
function buyDev() {
  if (!G.deck.length) return;
  pay(P(), COST.dev); const c = G.deck.pop(); P().fresh.push(c); sfx('paper');
  log(`🃏 ${P().name} køber et udviklingskort.`);
  fx({ k: 'buy', p: G.turn });
  checkWin();
}

// ---------- the computer ----------
function aiSpotScore(pi, v) {
  const { V } = geo(); let s = 0; const kinds = new Set();
  for (const hi of V[v].hexes) { const h = G.board.hexes[hi]; if (h.res === 'de') continue; s += pips(h.num) * (hi === G.robber ? 0.4 : 1); kinds.add(h.res); }
  s += kinds.size * 0.8;
  for (const pt of G.board.ports) { const e = geo().E[pt.edge]; if (e.a === v || e.b === v) s += 1.2; }
  return s + Math.random() * 0.3;
}
function aiBestSettle(pi, setup) {
  const { V } = geo(); let best = null, bs = -1;
  for (let v = 0; v < V.length; v++) if (settleOk(pi, v, setup)) { const s = aiSpotScore(pi, v); if (s > bs) { bs = s; best = v; } }
  return best;
}
function aiRoad(pi, fromV = null) {
  const { E, V } = geo(), opts = E.map((_, e) => e).filter((e) => roadOk(pi, e, fromV));
  if (!opts.length) return null;
  // head for the best free corner nearby
  let best = opts[0], bs = -1;
  for (const e of opts) {
    const ends = [E[e].a, E[e].b];
    let s = Math.random();
    for (const v of ends) { if (settleOk(pi, v, true)) s += aiSpotScore(pi, v); for (const a of V[v].adj) if (settleOk(pi, a, true)) s += aiSpotScore(pi, a) * 0.5; }
    if (s > bs) { bs = s; best = e; }
  }
  return best;
}
function aiTradeFor(cost) {
  const p = P();
  const need = RES.filter((r) => (p.res[r] || 0) < (cost[r] || 0));
  if (!need.length || need.length > (sum(p.res) >= 7 ? 2 : 1)) return false; // with a full hand it trades more boldly
  const want = need[0];
  for (const r of RES) {
    const spare = p.res[r] - (cost[r] || 0), k = rate(G.turn, r);
    if (r !== want && spare >= k) { p.res[r] -= k; p.res[want]++; fx({ k: 'bank', p: G.turn, give: r, n: k, get: want, port: k === 4 ? null : k === 2 ? r : '3' }); log(`🏦 ${p.name} bytter ${k} ${RI[r]} til 1 ${RI[want]}.`); return true; }
  }
  return false;
}
// one small step of the computer's turn; returns false when the turn is over
function aiStep() {
  const p = P(), pi = G.turn;
  if (G.phase === 'setup') {
    if (G.lastV == null) placeSettlement(aiBestSettle(pi, true)); else placeRoad(aiRoad(pi, G.lastV));
    return true;
  }
  if (G.phase === 'roll') {
    if (p.dev.includes('ridder') && !p.played && geoHasMine(G.robber, pi)) { playDev('ridder'); return true; }
    rollDice(); return true;
  }
  if (G.phase === 'discard') { aiDiscardAll(); return true; }
  if (G.phase === 'robber') { moveRobber(aiRobberHex(pi)); return true; }
  if (G.phase === 'steal') { steal(G.victims[Math.floor(Math.random() * G.victims.length)]); return true; }
  if (G.phase === 'free') { const e = aiRoad(pi); if (e == null) { G.free = 0; G.phase = 'main'; } else { placeRoad(e); if (!G.free) G.phase = 'main'; } return true; }
  if (G.phase !== 'main') return false;
  // play a card if it helps
  if (!p.played) {
    if (p.dev.includes('ridder') && geoHasMine(G.robber, pi)) { playDev('ridder'); return true; }
    if (p.dev.includes('overflod')) { playDev('overflod', { a: 'ma', b: 'ko' }); return true; }
    if (p.dev.includes('monopol')) { const r = RES.reduce((a, b) => (G.players.reduce((n, q, i) => n + (i !== pi ? q.res[b] : 0), 0) > G.players.reduce((n, q, i) => n + (i !== pi ? q.res[a] : 0), 0) ? b : a)); playDev('monopol', { r }); return true; }
    if (p.dev.includes('vej') && count(pi, 'road') < LIMIT.road - 1) { playDev('vej'); return true; }
  }
  const city = Object.keys(G.build).map(Number).find((v) => G.build[v].p === pi && !G.build[v].city);
  if (city != null && count(pi, 'city') < LIMIT.city) { if (can(p, COST.city)) { placeCity(city); return true; } if (aiTradeFor(COST.city)) return true; }
  const spot = count(pi, 'settle') < LIMIT.settle ? aiBestSettle(pi, false) : null;
  if (spot != null) { if (can(p, COST.settle)) { placeSettlement(spot); return true; } if (aiTradeFor(COST.settle)) return true; }
  if (spot == null && count(pi, 'road') < LIMIT.road && can(p, COST.road)) { const e = aiRoad(pi); if (e != null) { placeRoad(e); return true; } }
  if (can(p, COST.dev) && G.deck.length && Math.random() < 0.7) { buyDev(); return true; }
  return false;
}
function geoHasMine(hi, pi) { const { V } = geo(); for (let v = 0; v < V.length; v++) if (V[v].hexes.includes(hi) && G.build[v]?.p === pi) return true; return false; }
function aiRobberHex(pi) {
  const { V } = geo(); let best = 0, bs = -1;
  G.board.hexes.forEach((h, hi) => {
    if (hi === G.robber || geoHasMine(hi, pi)) return;
    let s = Math.random() * 0.2;
    for (let v = 0; v < V.length; v++) if (V[v].hexes.includes(hi) && G.build[v]) s += pips(h.num) * (G.build[v].city ? 2 : 1) * (1 + points(G.build[v].p, false) / 10);
    if (s > bs) { bs = s; best = hi; }
  });
  return best;
}
function aiDiscard(pi) {
  const p = G.players[pi]; let n = Math.floor(sum(p.res) / 2); const out = empty();
  while (n-- > 0) { const r = RES.reduce((a, b) => (p.res[b] > p.res[a] ? b : a)); p.res[r]--; out[r]++; }
  fx({ k: 'discard', p: pi, out });
  log(`  ${p.name} smider halvdelen af sine kort.`);
}
function aiDiscardAll() {
  for (const i of [...G.discard]) if (G.players[i].ai) { aiDiscard(i); G.discard = G.discard.filter((x) => x !== i); }
  if (!G.discard.length) { G.phase = 'robber'; log('Røveren! Flyt den til et nyt felt.'); }
}

// ---------- development cards ----------
function playDev(c, opt = {}) {
  const p = P(); p.dev.splice(p.dev.indexOf(c), 1); p.played = true; sfx('paper');
  log(`🃏 ${p.name} spiller ${DEVN[c]}.`);
  fx({ k: 'play', p: G.turn, c, a: opt.a, b: opt.b, r: opt.r, take: c === 'monopol' ? G.players.map((q, i) => (i === G.turn ? 0 : q.res[opt.r])) : null });
  if (c === 'ridder') { p.knights++; checkArmy(); checkWin(); G.back = G.phase; G.phase = 'robber'; }
  if (c === 'vej') { G.free = Math.min(2, LIMIT.road - count(G.turn, 'road')); G.phase = G.free ? 'free' : G.phase; }
  if (c === 'overflod') { p.res[opt.a]++; p.res[opt.b]++; log(`  og tager ${RI[opt.a]} ${RI[opt.b]} fra banken.`); }
  if (c === 'monopol') { let n = 0; G.players.forEach((q, i) => { if (i !== G.turn) { n += q.res[opt.r]; q.res[opt.r] = 0; } }); p.res[opt.r] += n; log(`  og tager alle ${n} ${RI[opt.r]}.`); }
}

// =================================================================================
// ---------- moves: every action goes through applyMove(seat, move), checked against the rules ----------
// The PC (the table) is the only one that changes the game. The phones only send moves; the robots use the same rules.
const okInt = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
const okHand = (h) => h && typeof h === 'object' && RES.every((r) => Number.isInteger(h[r] ?? 0) && (h[r] ?? 0) >= 0 && (h[r] ?? 0) <= 30);
const cleanHand = (h) => Object.fromEntries(RES.map((r) => [r, h?.[r] || 0]));
const has = (p, h) => RES.every((r) => p.res[r] >= (h[r] || 0));
export const cleanName = (s) => String(s || '').replace(/[<>&"'`\\]/g, '').trim().slice(0, 14);
function applyMove(seat, m) {
  if (!G || !m || typeof m !== 'object' || !okInt(seat, G.players.length)) return false;
  const { V, E } = geo(), p = G.players[seat], turn = seat === G.turn, main = turn && G.phase === 'main' && !G.offer;
  switch (m.k) {
    case 'settle':
      if (!turn || !okInt(m.v, V.length)) return false;
      if (G.phase === 'setup') { if (G.lastV != null || !settleOk(seat, m.v, true)) return false; }
      else if (!(main && can(p, COST.settle) && count(seat, 'settle') < LIMIT.settle && settleOk(seat, m.v, false))) return false;
      placeSettlement(m.v); return true;
    case 'road':
      if (!turn || !okInt(m.e, E.length)) return false;
      if (G.phase === 'setup') { if (G.lastV == null || !roadOk(seat, m.e, G.lastV)) return false; placeRoad(m.e); return true; }
      if (G.phase === 'free') { if (!roadOk(seat, m.e)) return false; placeRoad(m.e); if (!G.free) G.phase = 'main'; return true; }
      if (!(main && can(p, COST.road) && count(seat, 'road') < LIMIT.road && roadOk(seat, m.e))) return false;
      placeRoad(m.e); return true;
    case 'city':
      if (!(main && okInt(m.v, V.length) && G.build[m.v]?.p === seat && !G.build[m.v].city && can(p, COST.city) && count(seat, 'city') < LIMIT.city)) return false;
      placeCity(m.v); return true;
    case 'roll': if (!turn || G.phase !== 'roll') return false; rollDice(); return true;
    case 'end': if (!main) return false; endTurn(); return true;
    case 'dev': if (!(main && can(p, COST.dev) && G.deck.length)) return false; buyDev(); return true;
    case 'play': {
      const c = m.c;
      if (!turn || p.played || !p.dev.includes(c) || c === 'point' || G.offer) return false;
      if (!(G.phase === 'main' || (G.phase === 'roll' && c === 'ridder'))) return false;
      if (c === 'overflod' && !(RES.includes(m.a) && RES.includes(m.b))) return false;
      if (c === 'monopol' && !RES.includes(m.r)) return false;
      playDev(c, { a: m.a, b: m.b, r: m.r }); return true;
    }
    case 'robber': if (!turn || G.phase !== 'robber' || !okInt(m.h, G.board.hexes.length) || m.h === G.robber) return false; moveRobber(m.h); return true;
    case 'steal': if (!turn || G.phase !== 'steal' || !G.victims.includes(m.p)) return false; steal(m.p); return true;
    case 'bank': {
      if (!main || !RES.includes(m.give) || !RES.includes(m.get) || m.give === m.get) return false;
      const k = rate(seat, m.give); if (p.res[m.give] < k) return false;
      p.res[m.give] -= k; p.res[m.get]++; sfx('coin'); fx({ k: 'bank', p: seat, give: m.give, n: k, get: m.get, port: k === 4 ? null : k === 2 ? m.give : '3' }); log(`🏦 ${p.name} bytter ${k} ${RI[m.give]} til 1 ${RI[m.get]}.`); return true;
    }
    case 'offer': {
      const all = m.to === -1; // -1 = ask everyone at once
      if (!main || !(all || (okInt(m.to, G.players.length) && m.to !== seat)) || !okHand(m.give) || !okHand(m.want)) return false;
      const give = cleanHand(m.give), want = cleanHand(m.want);
      if (!sum(give) || !sum(want) || !has(p, give)) return false;
      if (all) { // everyone gets the same offer; the computer answers at once, the people answer on their screen or phone
        const ans = G.players.map((q, i) => (i === seat ? null : q.ai ? aiYes(q, give, want) : null));
        G.offer = { from: seat, to: -1, give, want, ans };
        log(`🤝 ${p.name} spørger alle om et byt …`);
        G.players.forEach((q, i) => { if (i !== seat && q.ai) log(`🤖 ${q.name} siger ${ans[i] ? 'ja' : 'nej tak'}.`); });
        closeIfAllNo(); return true;
      }
      const q = G.players[m.to];
      if (q.ai) { // the computer answers at once
        if (aiYes(q, give, want)) deal(seat, m.to, give, want); else { log(`🤖 ${q.name} siger nej tak til et byt.`); sfx('wrong'); fx({ k: 'no', a: seat, b: m.to, give }); }
        return true;
      }
      G.offer = { from: seat, to: m.to, give, want }; log(`🤝 ${p.name} tilbyder ${q.name} et byt …`); return true;
    }
    case 'answer': {
      const o = G.offer;
      if (o && o.to === -1) { // an answer to an offer to everyone: the one who asked picks among those who said yes
        if (seat === o.from || o.ans[seat] !== null) return false;
        o.ans[seat] = !!m.ok && has(p, o.want);
        log(o.ans[seat] ? `${p.name} siger ja.` : `${p.name} siger nej tak.`); sfx(o.ans[seat] ? 'tick' : 'wrong');
        closeIfAllNo(); return true;
      }
      if (!o || o.to !== seat) return false;
      G.offer = null;
      if (m.ok && has(G.players[o.from], o.give) && has(p, o.want)) deal(o.from, o.to, o.give, o.want);
      else { log(`${p.name} siger nej tak.`); fx({ k: 'no', a: o.from, b: seat, give: o.give }); }
      return true;
    }
    case 'pick': { // choose who to trade with, among those who said yes to an offer to everyone
      const o = G.offer; if (!o || o.to !== -1 || o.from !== seat || !okInt(m.p, G.players.length) || o.ans[m.p] !== true) return false;
      if (!has(p, o.give) || !has(G.players[m.p], o.want)) return false;
      G.offer = null; deal(seat, m.p, o.give, o.want); return true;
    }
    case 'cancel': if (!G.offer || G.offer.from !== seat) return false; G.offer = null; log(`${p.name} trækker sit tilbud tilbage.`); return true;
    case 'discard': {
      if (G.phase !== 'discard' || !G.discard.includes(seat) || !okHand(m.out)) return false;
      const out = cleanHand(m.out); if (sum(out) !== Math.floor(sum(p.res) / 2) || !has(p, out)) return false;
      RES.forEach((r) => { p.res[r] -= out[r]; }); log(`  ${p.name} smider ${fmt(out)}.`); fx({ k: 'discard', p: seat, out });
      G.discard = G.discard.filter((x) => x !== seat);
      if (!G.discard.length) { G.phase = 'robber'; log('Røveren! Flyt den til et nyt felt.'); }
      return true;
    }
  }
  return false;
}
// will the computer take this trade? (it gets more cards than it gives, and sometimes an even swap)
function aiYes(q, give, want) {
  return has(q, want) && (sum(give) > sum(want) || (sum(give) === sum(want) && Math.random() < 0.35 && !(want.ma && q.res.ma <= 3)));
}
// an offer to everyone ends by itself when everyone has said no
function closeIfAllNo() {
  const o = G.offer; if (!o || o.to !== -1) return;
  const others = G.players.map((_, i) => i).filter((i) => i !== o.from);
  if (others.every((i) => o.ans[i] === false)) { G.offer = null; log('Ingen vil bytte.'); }
}
function deal(a, b, give, want) {
  const p = G.players[a], q = G.players[b];
  RES.forEach((r) => { p.res[r] += want[r] - give[r]; q.res[r] += give[r] - want[r]; });
  sfx('coin'); log(`🤝 ${p.name} giver ${fmt(give)} til ${q.name} for ${fmt(want)}.`); fx({ k: 'trade', a, b, give, want });
}

// =================================================================================
// ---------- the window ----------
// VIEW: who this screen plays for. On the PC: every seat that is neither a robot nor a phone. On a phone: its own seat.
let M = null, mode = null, busy = false, PEND = null, PHONE = null, HOST = null, ASK = null; // ASK: the seat answering an offer on this screen
const saveGame = () => { if (PHONE) return; state.flags.oeen = JSON.parse(JSON.stringify(G)); save(); };
const local = (i) => !G.players[i].ai && !G.players[i].remote;
const meSeat = () => (PHONE ? PHONE.seat : local(G.turn) ? G.turn : null);
// send a move: the PC applies it itself; a phone sends it to the PC
function send(m, seat = meSeat()) {
  if (PHONE) { PHONE.conn?.send({ t: 'move', m }); busy = true; return; }
  if (seat == null) return;
  if (applyMove(seat, m)) { saveGame(); broadcast(); }
  render();
}

let ASKNEW = false;
export function openOeen() {
  return new Promise((resolve) => {
    G = null; GEO = null; mode = null; PEND = null; PHONE = null; ASKNEW = false; fxStop();
    const saved = state.flags.oeen;
    M = ui.modal('<div class="oe"></div>', 'oe-modal');
    const key = (e) => { if (e.target.tagName === 'INPUT') return; e.stopPropagation(); if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', key, true);
    const close = () => { fxStop(); window.removeEventListener('keydown', key, true); if (G && G.phase !== 'over') saveGame(); clearTimeout(aiT); stopHost(); M.close(); M = null; resolve(true); };
    M.closeGame = close;
    if (saved && saved.v === 1 && saved.phase !== 'over') { G = saved; GEO = null; if (G.players.some((p) => p.remote)) startHost(G.room); render(); }
    else startScreen();
  });
}

function startScreen() {
  const root = M.box.querySelector('.oe');
  const C = CHARS(), nameOf = (k) => (C.find((c) => c[0] === k) || [k, k])[1];
  // each seat: [character, name, kind] – kind: 'pc' (at this screen), 'phone' (a phone joins by QR code), 'ai' (the computer)
  const def = [['player', nameOf('player'), 'pc'], ['william_home', 'William', 'pc'], ['jasmina', 'Jasmina', 'ai'], ['birgitte', 'Krogh', 'ai']];
  let n = 2, picking = -1;
  const draw = () => {
    root.innerHTML = `<div class="oe-start">
      <h2>Øen</h2>
      <div class="sub">Et brætspil om nybyggere på en ø. Byg veje, bosættelser og byer, byt råvarer – og nå ${GOAL} point først. Spil ved skærmen, med telefoner (scan en QR-kode) eller mod computeren.</div>
      <div class="oe-n">Antal spillere: ${[2, 3, 4].map((k) => `<button class="btn ${k === n ? '' : 'ghost'} small" data-n="${k}">${k}</button>`).join(' ')}</div>
      <div class="oe-n">Point for at vinde: ${GOALS.map((k) => `<button class="btn ${k === GOAL ? '' : 'ghost'} small" data-goal="${k}">${k}</button>`).join(' ')}</div>
      <div class="oe-pl">${def.slice(0, n).map(([who, nm, kind], i) => `<div class="oe-row" style="--pc:${COLORS[i][0]}">
        <button class="oe-face" data-pick="${i}" title="Vælg person" ${kind === 'phone' ? 'disabled' : ''}>${kind === 'phone' ? '<span>📱</span>' : `<img src="${face(who)}" alt="">`}<i></i></button>
        <input value="${kind === 'phone' ? '' : nm}" data-i="${i}" maxlength="14" ${kind === 'phone' ? 'disabled placeholder="vælges på telefonen"' : ''}>
        <div class="oe-seg"><button class="${kind === 'pc' ? 'on' : ''}" data-a="${i}" data-v="pc">🖥️ Her</button><button class="${kind === 'phone' ? 'on' : ''}" data-a="${i}" data-v="phone">📱 Telefon</button><button class="${kind === 'ai' ? 'on' : ''}" data-a="${i}" data-v="ai">🤖 Computer</button></div></div>`).join('')}</div>
      ${picking >= 0 ? `<div class="oe-chars"><div class="oe-ch2">Hvem skal sidde på plads ${picking + 1}?</div>${C.map(([k, nm]) => `<button class="oe-char${def[picking][0] === k ? ' on' : ''}" data-c="${k}"><img src="${face(k)}" alt=""><span>${nm}</span></button>`).join('')}</div>` : '<div class="oe-hint">Klik på et ansigt for at vælge, hvem der sidder på pladsen. 📱 Telefon: personen scanner en QR-kode og vælger selv.</div>'}
      <div class="oe-rules"><b>Kort fortalt:</b> Alle sætter 2 bosættelser og 2 veje (den anden bosættelse giver råvarer med det samme). På din tur slår du med terningerne: felter med det tal giver råvarer til alle, der bor ved dem. Slår nogen 7, flytter de røveren. <br>Vej = 🌲🧱 · Bosættelse = 🌲🧱🐑🌾 (1 point) · By = 🌾🌾⛰️⛰️⛰️ (2 point) · Udviklingskort = 🐑🌾⛰️. Længste vej (5+) og største hær (3+ riddere) giver 2 point. <a class="oe-howai">Hvordan spiller computeren?</a></div>
      <div class="row"><button class="btn ghost quit">Luk</button><button class="btn go">${def.slice(0, n).some((d) => d[2] === 'phone') ? 'Videre: QR-kode ➜' : 'Start spillet'}</button></div></div>`;
    root.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { read(); n = +b.dataset.n; if (picking >= n) picking = -1; sfx('click'); draw(); });
    root.querySelectorAll('[data-goal]').forEach((b) => b.onclick = () => { read(); GOAL = +b.dataset.goal; sfx('click'); draw(); });
    root.querySelectorAll('[data-pick]').forEach((b) => b.onclick = () => { read(); picking = picking === +b.dataset.pick ? -1 : +b.dataset.pick; sfx('click'); draw(); });
    root.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { read(); const seat = def[picking], k = b.dataset.c; seat[1] = nameOf(k); seat[0] = k; picking = -1; sfx('tick'); draw(); });
    root.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { read(); def[+b.dataset.a][2] = b.dataset.v; if (picking === +b.dataset.a && b.dataset.v === 'phone') picking = -1; sfx('click'); draw(); });
    root.querySelector('.oe-howai').onclick = () => howAi();
    root.querySelector('.quit').onclick = () => M.closeGame();
    root.querySelector('.go').onclick = () => {
      read(); sfx('paper');
      const seats = def.slice(0, n).map(([who, name, kind]) => ({ who, name: cleanName(name) || nameOf(who) || 'Spiller', kind }));
      if (seats.some((s) => s.kind === 'phone')) lobby(seats);
      else begin(seats);
    };
  };
  const read = () => { root.querySelectorAll('[data-i]:not([disabled])').forEach((el) => { def[+el.dataset.i][1] = el.value.trim(); }); };
  draw();
}
function begin(seats) {
  G = newGame(seats.map((s) => ({ who: s.who, name: s.name, ai: s.kind === 'ai', remote: s.kind === 'phone', cid: s.cid || null })));
  if (HOST) G.room = HOST.room;
  G.win = GOAL;
  GEO = null; G.turn = 0; log(`— Nyt spil til ${G.win} point. ${P().name} starter med at bygge —`); saveGame(); broadcast(); render();
}

// ---------- the lobby: the QR code and the seats, until every phone seat is taken ----------
let LOBBY = null;
async function lobby(seats) {
  LOBBY = seats.map((s) => (s.kind === 'phone' ? { ...s, who: null, name: '', cid: null } : s));
  await startHost();
  drawLobby();
}
async function qrHtml() {
  if (!HOST?.room) return '<div class="oe-qr wait">Forbinder …</div>';
  const link = joinLink(HOST.room);
  try { const QR = (await import('qrcode')).default; const url = await QR.toDataURL(link, { margin: 1, width: 260, color: { dark: '#1b1d24', light: '#f4ecd6' } }); return `<img class="oe-qr" src="${url}" alt="QR-kode"><div class="oe-link">${link}</div>`; } catch { return `<div class="oe-link">${link}</div>`; }
}
const joinLink = (room) => `${location.origin}${location.pathname}?oeen=${room}`;
async function drawLobby() {
  if (!M || !LOBBY) return;
  const root = M.box.querySelector('.oe');
  const ready = LOBBY.every((s) => s.kind !== 'phone' || s.cid);
  root.innerHTML = `<div class="oe-start oe-lobby">
    <h2>Øen · scan og spil</h2>
    <div class="sub">Scan QR-koden med telefonens kamera. Telefonen åbner Øen, og man vælger selv sin plads og sin person.</div>
    <div class="oe-lob"><div class="oe-qrbox">${await qrHtml()}${HOST?.error ? `<div class="oe-err">${HOST.error}</div>` : ''}</div>
      <div class="oe-pl">${LOBBY.map((s, i) => `<div class="oe-row" style="--pc:${COLORS[i][0]}"><span class="oe-face">${s.who ? `<img src="${face(s.who)}" alt="">` : '<span>📱</span>'}<i></i></span>
        <b class="oe-ln">${s.kind === 'phone' ? (s.cid ? `${s.name} 📱` : '<i>venter på en telefon …</i>') : `${s.name}${s.kind === 'ai' ? ' 🤖' : ' 🖥️'}`}</b>
        ${s.kind === 'phone' && s.cid ? `<button class="btn ghost small" data-kick="${i}">Frigiv</button>` : ''}</div>`).join('')}</div></div>
    <div class="row"><button class="btn ghost back">Tilbage</button><button class="btn go" ${ready ? '' : 'disabled'}>${ready ? 'Start spillet' : 'Venter på telefoner …'}</button></div></div>`;
  root.querySelector('.back').onclick = () => { stopHost(); LOBBY = null; startScreen(); };
  root.querySelectorAll('[data-kick]').forEach((b) => b.onclick = () => { const s = LOBBY[+b.dataset.kick]; const c = HOST.conns.get(s.cid); s.cid = null; s.who = null; s.name = ''; c?.send({ t: 'kicked' }); sendLobby(); drawLobby(); });
  root.querySelector('.go').onclick = () => { if (!LOBBY.every((s) => s.kind !== 'phone' || s.cid)) return; const seats = LOBBY; LOBBY = null; sfx('paper'); begin(seats); };
}

// ---------- the host (the PC): a PeerJS room the phones connect to ----------
const peerOpts = () => { try { return JSON.parse(localStorage.getItem('oeen-peer') || 'null') || {}; } catch { return {}; } }; // (only the tests set this)
const newRoom = () => `oeen-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 10)}`;
async function startHost(room = null) {
  if (HOST) return;
  HOST = { room: null, peer: null, conns: new Map(), error: null };
  const h = HOST;
  try {
    const Peer = (await import('peerjs')).default;
    const open = (id) => new Promise((res, rej) => {
      const peer = new Peer(id, peerOpts());
      peer.on('open', () => res(peer)); peer.on('error', (e) => rej(e));
    });
    let peer;
    try { peer = await open(room || newRoom()); } catch { peer = await open(newRoom()); } // the old room name may still be taken for a minute
    if (HOST !== h) { peer.destroy(); return; }
    h.peer = peer; h.room = peer.id;
    if (G) { G.room = h.room; saveGame(); }
    peer.on('connection', (conn) => {
      conn.on('data', (msg) => fromPhone(conn, msg));
      conn.on('close', () => { if (conn.cid && h.conns.get(conn.cid) === conn) { h.conns.delete(conn.cid); if (LOBBY) drawLobby(); else render(); } });
    });
    peer.on('error', (e) => { h.error = `Forbindelsen drillede (${e.type || 'fejl'}). Prøv "Vis QR" igen.`; if (LOBBY) drawLobby(); });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch { /* ignore */ } });
  } catch (e) {
    h.error = 'Kunne ikke åbne et rum til telefonerne. Tjek internettet, og prøv igen.';
  }
  if (LOBBY) drawLobby(); else if (G) render();
}
function stopHost() { if (!HOST) return; for (const c of HOST.conns.values()) { try { c.send({ t: 'closed' }); } catch { /* */ } } try { HOST.peer?.destroy(); } catch { /* */ } HOST = null; }
// a message from a phone. The phone is only trusted with its own seat, and every move is checked.
function fromPhone(conn, msg) {
  if (!msg || typeof msg !== 'object') return;
  const h = HOST; if (!h) return;
  if (msg.t === 'hi' && typeof msg.cid === 'string' && msg.cid.length < 40) {
    conn.cid = msg.cid;
    const old = h.conns.get(msg.cid); if (old && old !== conn) { try { old.close(); } catch { /* */ } }
    h.conns.set(msg.cid, conn);
    if (LOBBY) sendLobby(); else sendTo(conn);
    if (LOBBY) drawLobby(); else render();
    return;
  }
  if (!conn.cid) return;
  if (msg.t === 'sit') {
    const seats = LOBBY || (G ? G.players.map((p) => ({ kind: p.remote ? 'phone' : p.ai ? 'ai' : 'pc', cid: p.cid, who: p.who, name: p.name })) : []);
    const i = msg.seat, s = seats[i];
    if (!okInt(i, seats.length) || s.kind !== 'phone') return;
    const freeNow = !s.cid || s.cid === conn.cid || (!LOBBY && !h.conns.has(s.cid));
    if (!freeNow) { conn.send({ t: 'taken' }); return; }
    const who = CHARS().some((c) => c[0] === msg.who) ? msg.who : 'jasmina';
    const name = cleanName(msg.name) || (CHARS().find((c) => c[0] === who) || [0, 'Spiller'])[1];
    if (LOBBY) { for (const o of LOBBY) if (o.cid === conn.cid) { o.cid = null; o.who = null; o.name = ''; } Object.assign(LOBBY[i], { cid: conn.cid, who, name }); sendLobby(); drawLobby(); return; }
    // joining a running game (scanning again after losing the connection): the seat keeps its name and cards
    G.players.forEach((p) => { if (p.cid === conn.cid) p.cid = null; });
    G.players[i].cid = conn.cid; log(`📱 ${G.players[i].name} er tilbage.`); saveGame(); broadcast(); render(); return;
  }
  if (msg.t === 'move' && G && !LOBBY) {
    const seat = G.players.findIndex((p) => p.remote && p.cid === conn.cid);
    if (seat >= 0 && applyMove(seat, msg.m)) { saveGame(); render(); }
    broadcast();
  }
}
function sendLobby() {
  if (!HOST) return;
  const seats = LOBBY.map((s) => ({ kind: s.kind, who: s.who, name: s.name, mine: false, taken: !!s.cid }));
  for (const [cid, c] of HOST.conns) c.send({ t: 'lobby', seats: seats.map((s, i) => ({ ...s, mine: LOBBY[i].cid === cid })) });
}
// what one phone may see: the board and everything public, but only its own cards
function viewFor(seat) {
  const g = JSON.parse(JSON.stringify(G));
  g.players.forEach((p, i) => {
    delete p.cid;
    if (i === seat) return;
    p.cards = sum(p.res); p.res = empty();
    p.dev = p.dev.map(() => 'x'); p.fresh = p.fresh.map(() => 'x');
  });
  g.deck = g.deck.map(() => 'x');
  (g.fx || []).forEach((e) => { if (e.k === 'steal' && e.t !== seat && e.v !== seat) delete e.r; });
  delete g.room;
  return g;
}
function sendTo(conn) {
  if (!G || LOBBY) return;
  const seat = G.players.findIndex((p) => p.remote && p.cid === conn.cid);
  if (seat < 0) { conn.send({ t: 'pick', seats: G.players.map((p) => ({ kind: p.remote ? 'phone' : p.ai ? 'ai' : 'pc', who: p.who, name: p.name, taken: !!(p.cid && HOST.conns.has(p.cid)) })) }); return; }
  conn.send({ t: 'state', g: viewFor(seat), seat });
}
function broadcast() { if (HOST && G && !LOBBY) for (const c of HOST.conns.values()) sendTo(c); }

// what she can click on the board right now (only on her own turn)
function targets() {
  const pi = G.turn, { V, E } = geo(), t = { v: [], e: [], h: [] };
  if (meSeat() !== pi || G.phase === 'over' || G.offer) return t;
  if (G.phase === 'setup') { if (G.lastV == null) t.v = V.map((_, v) => v).filter((v) => settleOk(pi, v, true)); else t.e = E.map((_, e) => e).filter((e) => roadOk(pi, e, G.lastV)); }
  else if (G.phase === 'robber') t.h = G.board.hexes.map((_, i) => i).filter((i) => i !== G.robber);
  else if (G.phase === 'free') t.e = E.map((_, e) => e).filter((e) => roadOk(pi, e));
  else if (G.phase === 'main' && mode === 'road') t.e = E.map((_, e) => e).filter((e) => roadOk(pi, e));
  else if (G.phase === 'main' && mode === 'settle') t.v = V.map((_, v) => v).filter((v) => settleOk(pi, v, false));
  else if (G.phase === 'main' && mode === 'city') t.v = Object.keys(G.build).map(Number).filter((v) => G.build[v].p === pi && !G.build[v].city);
  return t;
}

// ================= the look of the board (drawn as SVG) =================
const rnd = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const f1 = (n) => n.toFixed(1);
// random spots inside the hex (kept away from the number token in the middle)
function spots(R, n, min = 13, max = 33) {
  const out = [];
  for (let k = 0; k < n * 6 && out.length < n; k++) {
    const a = R() * Math.PI * 2, d = min + R() * (max - min), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.95;
    if (out.every((p) => Math.hypot(p[0] - x, p[1] - y) > 9)) out.push([x, y]);
  }
  return out.sort((a, b) => a[1] - b[1]);
}
const TERRAIN = {
  tr(R) { // forest: a carpet of pines
    let s = '<rect x="-50" y="-50" width="100" height="100" fill="url(#oe-g-tr)"/>';
    for (let k = 0; k < 7; k++) s += `<ellipse cx="${f1(R() * 70 - 35)}" cy="${f1(R() * 70 - 35)}" rx="${f1(8 + R() * 8)}" ry="${f1(5 + R() * 5)}" fill="#255a30" opacity=".6"/>`;
    for (const [x, y] of spots(R, 16, 8, 38)) {
      const h = 9 + R() * 5, w = h * 0.62, c = ['#1f5a2c', '#2a6f37', '#18492a'][Math.floor(R() * 3)];
      s += `<ellipse cx="${f1(x + 1)}" cy="${f1(y + 1)}" rx="${f1(w * 0.7)}" ry="2" fill="#0d2a16" opacity=".5"/><rect x="${f1(x - 0.8)}" y="${f1(y - 2)}" width="1.6" height="3" fill="#5a3a22"/>`
        + `<path d="M${f1(x)} ${f1(y - h)}L${f1(x + w / 2)} ${f1(y - h * 0.35)}L${f1(x - w / 2)} ${f1(y - h * 0.35)}Z M${f1(x)} ${f1(y - h * 0.75)}L${f1(x + w * 0.62)} ${f1(y - 1)}L${f1(x - w * 0.62)} ${f1(y - 1)}Z" fill="${c}"/>`
        + `<path d="M${f1(x)} ${f1(y - h)}L${f1(x + w / 2)} ${f1(y - h * 0.35)}L${f1(x)} ${f1(y - h * 0.35)}Z" fill="#3d8a4a" opacity=".55"/>`;
    }
    return s;
  },
  le(R) { // hills: clay pits and stacks of bricks
    let s = '<rect x="-50" y="-50" width="100" height="100" fill="url(#oe-g-le)"/>';
    for (let k = 0; k < 5; k++) { const x = R() * 70 - 35, y = R() * 70 - 35; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(14 + R() * 10)}" ry="${f1(6 + R() * 4)}" fill="#a9512a" opacity=".55"/><ellipse cx="${f1(x - 3)}" cy="${f1(y - 2)}" rx="${f1(9 + R() * 5)}" ry="3" fill="#d98a58" opacity=".45"/>`; }
    for (const [x, y] of spots(R, 4, 16, 32)) {
      for (let row = 0; row < 3; row++) for (let c = 0; c < 3 - row; c++) {
        const bx = x - 7 + c * 5 + row * 2.5, by = y - row * 3.2;
        s += `<rect x="${f1(bx)}" y="${f1(by - 3)}" width="4.6" height="2.8" fill="${row % 2 ? '#9c3a20' : '#b4462a'}" stroke="#6e2a16" stroke-width=".5"/>`;
      }
    }
    const [kx, ky] = spots(R, 1, 20, 26)[0] || [0, 0];
    s += `<path d="M${f1(kx - 5)} ${f1(ky)}v-7q5-5 10 0v7z" fill="#7a3a22"/><rect x="${f1(kx + 2)}" y="${f1(ky - 13)}" width="2.5" height="6" fill="#5a2a18"/><circle cx="${f1(kx + 3.5)}" cy="${f1(ky - 16)}" r="2" fill="#d8d0c8" opacity=".6"/>`;
    return s;
  },
  ul(R) { // pasture: grass, a fence and sheep
    let s = '<rect x="-50" y="-50" width="100" height="100" fill="url(#oe-g-ul)"/>';
    for (let k = 0; k < 40; k++) { const x = R() * 80 - 40, y = R() * 80 - 40; s += `<path d="M${f1(x)} ${f1(y)}l-1 -3M${f1(x)} ${f1(y)}l1 -3.5M${f1(x)} ${f1(y)}l0 -4" stroke="#6aa64a" stroke-width=".8"/>`; }
    const fy = 18 + R() * 8;
    s += `<path d="M-40 ${f1(fy)}L40 ${f1(fy - 10)}" stroke="#8a6544" stroke-width="1.2"/><path d="M-40 ${f1(fy - 3)}L40 ${f1(fy - 13)}" stroke="#8a6544" stroke-width="1.2"/>`;
    for (let x = -36; x <= 36; x += 8) s += `<rect x="${x}" y="${f1(fy - 6 - (x + 40) / 8)}" width="1.6" height="8" fill="#6a4a30"/>`;
    for (const [x, y] of spots(R, 4, 12, 30)) {
      const fl = R() < 0.5 ? -1 : 1;
      s += `<ellipse cx="${f1(x)}" cy="${f1(y + 3.5)}" rx="5" ry="1.5" fill="#3a6a2a" opacity=".5"/>`
        + `<rect x="${f1(x - 3)}" y="${f1(y + 1)}" width="1.2" height="3" fill="#2c2c33"/><rect x="${f1(x + 2)}" y="${f1(y + 1)}" width="1.2" height="3" fill="#2c2c33"/>`
        + `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="5" ry="3.6" fill="#f4f1ea"/><circle cx="${f1(x - 2)}" cy="${f1(y - 1.5)}" r="2" fill="#ffffff"/><circle cx="${f1(x + 1.5)}" cy="${f1(y - 1.8)}" r="2" fill="#ffffff"/>`
        + `<ellipse cx="${f1(x + 5 * fl)}" cy="${f1(y - 0.6)}" rx="2" ry="1.7" fill="#2c2c33"/>`;
    }
    return s;
  },
  ko(R) { // fields: rows of grain and a few sheaves
    let s = '<rect x="-50" y="-50" width="100" height="100" fill="url(#oe-g-ko)"/>';
    const a = R() * 40 - 20;
    s += `<g transform="rotate(${f1(a)})">`;
    for (let y = -50; y < 50; y += 5) s += `<rect x="-60" y="${y}" width="120" height="2.6" fill="#d4a530" opacity=".6"/>`;
    for (let k = 0; k < 60; k++) { const x = R() * 100 - 50, y = Math.round((R() * 100 - 50) / 5) * 5; s += `<path d="M${f1(x)} ${y + 1}l0 -3" stroke="#f6dc7a" stroke-width=".9"/>`; }
    s += '</g>';
    for (const [x, y] of spots(R, 3, 16, 30)) s += `<ellipse cx="${f1(x)}" cy="${f1(y + 3)}" rx="4" ry="1.3" fill="#8a6a20" opacity=".5"/><path d="M${f1(x - 3)} ${f1(y + 3)}L${f1(x)} ${f1(y - 7)}L${f1(x + 3)} ${f1(y + 3)}Z" fill="#c9962a"/><path d="M${f1(x - 2.6)} ${f1(y - 1)}h5.2" stroke="#7a5a1a" stroke-width="1"/><path d="M${f1(x)} ${f1(y - 7)}l-2 -2m2 2l2 -2m-2 2v-3" stroke="#e8c04a" stroke-width=".8"/>`;
    const [mx, my] = spots(R, 1, 22, 28)[0] || [20, 0];
    s += `<rect x="${f1(mx - 2.5)}" y="${f1(my - 9)}" width="5" height="9" fill="#f4f1ea" stroke="#8a7a5a" stroke-width=".4"/><path d="M${f1(mx - 3)} ${f1(my - 9)}l3 -3 3 3z" fill="#a8452a"/>`
      + `<g transform="translate(${f1(mx)} ${f1(my - 9)}) rotate(${Math.floor(R() * 45)})"><path d="M0 0L0 -9M0 0L9 0M0 0L0 9M0 0L-9 0" stroke="#6a5a3a" stroke-width="1.4"/><circle r="1" fill="#3a2a1e"/></g>`;
    return s;
  },
  ma(R) { // mountains: grey peaks with snow
    let s = '<rect x="-50" y="-50" width="100" height="100" fill="url(#oe-g-ma)"/>';
    for (let k = 0; k < 14; k++) s += `<circle cx="${f1(R() * 80 - 40)}" cy="${f1(R() * 80 - 40)}" r="${f1(1 + R() * 2)}" fill="#5f6672"/>`;
    for (const [x, y] of spots(R, 5, 10, 30)) {
      const h = 13 + R() * 9, w = h * 0.95;
      s += `<path d="M${f1(x - w / 2)} ${f1(y)}L${f1(x)} ${f1(y - h)}L${f1(x + w / 2)} ${f1(y)}Z" fill="#6e7581"/><path d="M${f1(x)} ${f1(y - h)}L${f1(x + w / 2)} ${f1(y)}L${f1(x + w * 0.08)} ${f1(y)}Z" fill="#4e5460"/>`
        + `<path d="M${f1(x)} ${f1(y - h)}L${f1(x + w * 0.16)} ${f1(y - h * 0.68)}L${f1(x + w * 0.04)} ${f1(y - h * 0.74)}L${f1(x - w * 0.06)} ${f1(y - h * 0.64)}L${f1(x - w * 0.16)} ${f1(y - h * 0.7)}Z" fill="#f4f8fd"/>`;
    }
    return s;
  },
  de(R) { // desert: dunes and a cactus
    let s = '<rect x="-50" y="-50" width="100" height="100" fill="url(#oe-g-de)"/>';
    for (let k = 0; k < 6; k++) { const y = -36 + k * 14 + R() * 4; s += `<path d="M-50 ${f1(y)}q25 ${f1(-6 - R() * 4)} 50 0t50 0" stroke="#c9b078" stroke-width="1.4" fill="none" opacity=".7"/>`; }
    for (const [x, y] of spots(R, 2, 18, 30)) s += `<path d="M${f1(x)} ${f1(y)}v-10M${f1(x)} ${f1(y - 6)}h-3v-3M${f1(x)} ${f1(y - 4)}h3v-4" stroke="#4a8a3a" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    s += `<ellipse cx="${f1(R() * 30 - 15)}" cy="${f1(20 + R() * 6)}" rx="4" ry="2" fill="#a8946a"/>`;
    return s;
  },
};
const DEFS = `<defs>
  <radialGradient id="oe-sea" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#4f9bd0"/><stop offset=".7" stop-color="#2f78b4"/><stop offset="1" stop-color="#1d4f80"/></radialGradient>
  <linearGradient id="oe-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6a3e"/><stop offset=".5" stop-color="#7a5030"/><stop offset="1" stop-color="#5a3a22"/></linearGradient>
  <linearGradient id="oe-g-tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7f45"/><stop offset="1" stop-color="#25592e"/></linearGradient>
  <linearGradient id="oe-g-le" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9824e"/><stop offset="1" stop-color="#b45a30"/></linearGradient>
  <linearGradient id="oe-g-ul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4dc7a"/><stop offset="1" stop-color="#86bf5a"/></linearGradient>
  <linearGradient id="oe-g-ko" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d266"/><stop offset="1" stop-color="#dcb03e"/></linearGradient>
  <linearGradient id="oe-g-ma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3aab4"/><stop offset="1" stop-color="#7a828e"/></linearGradient>
  <linearGradient id="oe-g-de" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2e2b0"/><stop offset="1" stop-color="#dcc68a"/></linearGradient>
  <radialGradient id="oe-tok" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e6d8b4"/></radialGradient>
  <radialGradient id="oe-rob" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#7a808c"/><stop offset="1" stop-color="#1b1d24"/></radialGradient>
  <filter id="oe-sh" filterUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800"><!-- in board units: a straight (vertical) road has no width of its own, so a % region would hide it --><feDropShadow dx="0" dy="1.6" stdDeviation="1.3" flood-color="#000" flood-opacity=".55"/></filter>
  <filter id="oe-hexsh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="#2a1a0e" flood-opacity=".45"/></filter>
</defs>`;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (c) => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function house(x, y, col) {
  return `<g filter="url(#oe-sh)"><path d="M${f1(x - 7)} ${f1(y + 6)}v-7l7-6.5 7 6.5v7z" fill="${col}" stroke="#16171c" stroke-width="1"/>`
    + `<path d="M${f1(x)} ${f1(y - 7.5)}l7 6.5v7h-7z" fill="${shade(col, 0.72)}"/><path d="M${f1(x - 8)} ${f1(y - 0.5)}l8 -7.5 8 7.5" stroke="${shade(col, 0.55)}" stroke-width="2" fill="none" stroke-linecap="round"/>`
    + `<rect x="${f1(x - 4.5)}" y="${f1(y + 1)}" width="3" height="5" fill="#22252b" opacity=".6"/></g>`;
}
function city(x, y, col) {
  return `<g filter="url(#oe-sh)"><path d="M${f1(x - 12)} ${f1(y + 7)}v-17l4.5-4.5 4.5 4.5v6h15v11z" fill="${col}" stroke="#16171c" stroke-width="1"/>`
    + `<path d="M${f1(x - 3)} ${f1(y - 4)}h15v11h-15z" fill="${shade(col, 0.78)}"/><path d="M${f1(x - 4)} ${f1(y - 4)}l7.5 -6 8 6" fill="${shade(col, 0.6)}"/>`
    + `<path d="M${f1(x - 13)} ${f1(y - 9.5)}l5.5 -5.5 5.5 5.5" stroke="${shade(col, 0.55)}" stroke-width="2" fill="none" stroke-linecap="round"/>`
    + `<rect x="${f1(x - 9.5)}" y="${f1(y - 6)}" width="2.5" height="3.5" fill="#ffe08a"/><rect x="${f1(x + 1)}" y="${f1(y)}" width="2.5" height="3" fill="#ffe08a" opacity=".85"/><rect x="${f1(x + 6.5)}" y="${f1(y)}" width="2.5" height="3" fill="#ffe08a" opacity=".85"/></g>`;
}
function road(a, b, col) {
  const x1 = a.x * 0.82 + b.x * 0.18, y1 = a.y * 0.82 + b.y * 0.18, x2 = a.x * 0.18 + b.x * 0.82, y2 = a.y * 0.18 + b.y * 0.82;
  return `<g filter="url(#oe-sh)"><line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#16171c" stroke-width="8.5" stroke-linecap="round"/>`
    + `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`
    + `<line x1="${f1(x1)}" y1="${f1(y1 - 1.2)}" x2="${f1(x2)}" y2="${f1(y2 - 1.2)}" stroke="${shade(col, 1.35)}" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g>`;
}
let ROLLED = 0, GAIN = null;
function boardSvg() {
  const { V, E } = geo(), t = targets(), R0 = S * 5.25;
  const hexPts = (c, sc = 1) => [...Array(6).keys()].map((k) => { const a = Math.PI / 180 * (60 * k - 30); return `${f1(c.cx + S * sc * Math.cos(a))},${f1(c.cy + S * sc * Math.sin(a))}`; }).join(' ');
  const hot = Date.now() - ROLLED < 2600 && G.dice ? G.dice[0] + G.dice[1] : 0;
  // the sea with little waves, and a wooden frame around it
  const W0 = rnd(7);
  let waves = '';
  for (let k = 0; k < 46; k++) { const a = W0() * Math.PI * 2, d = S * 3.9 + W0() * S * 1.2, x = Math.cos(a) * d, y = Math.sin(a) * d; waves += `<path d="M${f1(x - 5)} ${f1(y)}q2.5 -2.5 5 0t5 0" stroke="#bfe0f4" stroke-width="1" fill="none" opacity=".55"/>`; }
  const frame = [...Array(6).keys()].map((k) => { const a = Math.PI / 180 * (60 * k); return `${f1(Math.cos(a) * R0 * 1.02)},${f1(Math.sin(a) * R0 * 1.02)}`; }).join(' ');
  const coast = G.board.hexes.map((_, i) => `<polygon points="${hexPts(geoHex(i), 1.16)}" fill="#e8d49a"/>`).join('') + G.board.hexes.map((_, i) => `<polygon points="${hexPts(geoHex(i), 1.07)}" fill="#d9c07a"/>`).join('');
  const hexes = G.board.hexes.map((h, i) => {
    const g = geoHex(i), R = rnd(i * 7919 + (h.q + 9) * 131 + (h.r + 9) * 17 + h.num * 3 + h.res.charCodeAt(0));
    return `<g class="oe-hex${t.h.includes(i) ? ' pick' : ''}${hot && h.num === hot && i !== G.robber ? ' hit' : ''}" data-h="${i}">
      <clipPath id="oe-c${i}"><polygon points="${hexPts({ cx: 0, cy: 0 }, 0.97)}"/></clipPath>
      <g transform="translate(${f1(g.cx)} ${f1(g.cy)})" filter="url(#oe-hexsh)"><g clip-path="url(#oe-c${i})">${TERRAIN[h.res](R)}</g>
      <polygon points="${hexPts({ cx: 0, cy: 0 }, 0.97)}" fill="none" stroke="#f3e6c0" stroke-width="2.6"/><polygon points="${hexPts({ cx: 0, cy: 0 }, 0.9)}" fill="none" stroke="#00000022" stroke-width="2"/></g>
      ${h.res === 'de' ? '' : `<g class="oe-token" filter="url(#oe-sh)"><circle cx="${f1(g.cx)}" cy="${f1(g.cy)}" r="14.5" fill="url(#oe-tok)" stroke="#8a7a5a" stroke-width="1"/>
        <text x="${f1(g.cx)}" y="${f1(g.cy + 4.5)}" class="oe-num${h.num === 6 || h.num === 8 ? ' hot' : ''}">${h.num}</text>
        ${[...Array(pips(h.num)).keys()].map((k) => `<circle cx="${f1(g.cx + (k - (pips(h.num) - 1) / 2) * 2.8)}" cy="${f1(g.cy + 9.5)}" r=".95" fill="${h.num === 6 || h.num === 8 ? '#b8282a' : '#3a2a1e'}"/>`).join('')}</g>`}
      ${i === G.robber ? `<g class="oe-robber" filter="url(#oe-sh)"><ellipse cx="${f1(g.cx + 24)}" cy="${f1(g.cy + 15)}" rx="8" ry="3" fill="#00000066"/><path d="M${f1(g.cx + 17)} ${f1(g.cy + 15)}q1 -12 4 -15q-3 -2 -1 -6q3 -4 8 0q2 4 -1 6q3 3 4 15z" fill="url(#oe-rob)"/></g>` : ''}</g>`;
  }).join('');
  const ports = G.board.ports.map((pt) => {
    const e = E[pt.edge], a = V[e.a], b = V[e.b], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = Math.hypot(mx, my), ox = mx + (mx / d) * 24, oy = my + (my / d) * 24;
    const plank = (v) => `<line x1="${f1(v.x)}" y1="${f1(v.y)}" x2="${f1(ox)}" y2="${f1(oy)}" stroke="#7a5030" stroke-width="3.5"/><line x1="${f1(v.x)}" y1="${f1(v.y)}" x2="${f1(ox)}" y2="${f1(oy)}" stroke="#a8784a" stroke-width="1.2"/>`;
    const res = pt.type !== '3';
    return `<g class="oe-port">${plank(a)}${plank(b)}<g filter="url(#oe-sh)"><path d="M${f1(ox - 11)} ${f1(oy + 3)}h22l-4 6h-14z" fill="#6a4426"/><line x1="${f1(ox)}" y1="${f1(oy + 3)}" x2="${f1(ox)}" y2="${f1(oy - 15)}" stroke="#3a271c" stroke-width="1.2"/>
      <path d="M${f1(ox + 1)} ${f1(oy - 15)}q9 6 0 16z" fill="#f4f1ea"/><circle cx="${f1(ox - 7)}" cy="${f1(oy - 5)}" r="8" fill="${res ? HEXCOL[pt.type] : '#f4ecd6'}" stroke="#3a271c" stroke-width="1"/></g>
      <text x="${f1(ox - 7)}" y="${f1(oy - 2)}" class="oe-pr${res ? ' w' : ''}">${res ? '2:1' : '3:1'}</text>${res ? `<text x="${f1(ox + 6)}" y="${f1(oy - 3)}" class="oe-pi">${RI[pt.type]}</text>` : ''}</g>`;
  }).join('');
  const roads = Object.entries(G.roads).map(([e, p]) => road(V[E[e].a], V[E[e].b], G.players[p].col)).join('');
  const eT = t.e.map((e) => { const ed = E[e], a = V[ed.a], b = V[ed.b]; return `<line class="oe-pe" data-e="${e}" x1="${f1(a.x * 0.85 + b.x * 0.15)}" y1="${f1(a.y * 0.85 + b.y * 0.15)}" x2="${f1(a.x * 0.15 + b.x * 0.85)}" y2="${f1(a.y * 0.15 + b.y * 0.85)}"/>`; }).join('');
  const houses = Object.entries(G.build).map(([v, bd]) => (bd.city ? city : house)(V[v].x, V[v].y, G.players[bd.p].col)).join('');
  const vT = t.v.map((v) => `<circle class="oe-pv" data-v="${v}" cx="${f1(V[v].x)}" cy="${f1(V[v].y)}" r="7.5"/>`).join('');
  // the spot she tapped on her phone, waiting for "Byg her"
  let pend = '';
  if (PEND && (PEND.k === 'settle' || PEND.k === 'city')) pend = `<circle class="oe-pend" cx="${f1(V[PEND.v].x)}" cy="${f1(V[PEND.v].y)}" r="11"/>`;
  if (PEND && PEND.k === 'road') { const ed = E[PEND.e], a = V[ed.a], b = V[ed.b]; pend = `<line class="oe-pend" x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(b.x)}" y2="${f1(b.y)}"/>`; }
  if (PEND && PEND.k === 'robber') { const g = geoHex(PEND.h); pend = `<circle class="oe-pend" cx="${f1(g.cx)}" cy="${f1(g.cy)}" r="${S * 0.8}"/>`; }
  return `<svg class="oe-board" viewBox="${-R0 * 1.1} ${-R0 * 1.1} ${R0 * 2.2} ${R0 * 2.2}">${DEFS}
    <polygon points="${frame}" fill="url(#oe-wood)" transform="scale(1.07)"/><polygon points="${frame}" fill="none" stroke="#c9a070" stroke-width="2" transform="scale(1.035)"/>
    <polygon points="${frame}" fill="url(#oe-sea)"/>${waves}${coast}${hexes}${ports}${roads}${eT}${houses}${vT}${pend}</svg>`;
}
function geoHex(i) { const h = G.board.hexes[i]; return { cx: S * SQ3 * (h.q + h.r / 2), cy: S * 1.5 * h.r }; }

// ================= the table around the board =================
const DIE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHtml = (n, red) => `<div class="oe-die${red ? ' red' : ''}">${[...Array(9).keys()].map((k) => `<i class="${DIE[n].includes(k) ? 'on' : ''}"></i>`).join('')}</div>`;
const resCard = (r, n, big = false) => `<div data-fxr="${r}" class="oe-rc r-${r}${n ? '' : ' none'}${big ? ' big' : ''}" title="${RN[r]}"><span>${RI[r]}</span><em>${RN[r]}</em>${n != null ? `<b>${n}</b>` : ''}</div>`;
const costRow = (label, icon, cost) => `<div class="oe-cr"><span>${icon} ${label}</span><span>${RES.flatMap((r) => Array(cost[r] || 0).fill(RI[r])).join('')}</span></div>`;
const cardsOf = (q) => q.cards ?? sum(q.res);
const online = (i) => { const q = G.players[i]; return !q.remote || PHONE || (HOST && q.cid && HOST.conns.has(q.cid)); };
function playerCard(q, i, pi, open) {
  const left = { road: LIMIT.road - count(i, 'road'), settle: LIMIT.settle - count(i, 'settle'), city: LIMIT.city - count(i, 'city') };
  const gain = GAIN && Date.now() - ROLLED < 2600 ? GAIN[i] : null;
  return `<div class="oe-p${i === pi ? ' cur' : ''}${PHONE && i === PHONE.seat ? ' me' : ''}" style="--pc:${q.col}">
    <div class="oe-av">${q.who && face(q.who) ? `<img src="${face(q.who)}" alt="">` : (q.name[0]?.toUpperCase() || '?')}${q.ai ? '<i>🤖</i>' : q.remote ? `<i>${online(i) ? '📱' : '⚠️'}</i>` : ''}</div>
    <div class="oe-pn"><b>${q.name}</b>${i === G.longest ? '<span class="oe-badge">🛣️ Længste vej</span>' : ''}${i === G.army ? '<span class="oe-badge">⚔️ Største hær</span>' : ''}
      <div class="oe-stats"><span title="Råvarekort">🂠 <em data-fxc="${i}">${cardsOf(q)}</em></span><span title="Udviklingskort">🃏 <em data-fxd="${i}">${q.dev.length + q.fresh.length}</em></span><span title="Riddere spillet">⚔️ ${q.knights}</span><span title="Længste vej">🛣️ ${longestOf(i)}</span>
      <span class="oe-left" title="Brikker tilbage">🏠${left.settle} 🏰${left.city} ▬${left.road}</span></div>
      ${gain && sum(gain) ? `<div class="oe-gain">+ ${fmt(gain)}</div>` : ''}</div>
    <div class="oe-vpm"><b data-fxp="${i}">${points(i, open)}</b><small>point</small></div></div>`;
}

function render() {
  if (!M || !G) return;
  if (FX.busy) return; // drawn when the animations are done
  const todo = fxTodo(); if (todo) { playFx(todo); return; }
  const root = M.box.querySelector('.oe'), p = P(), pi = G.turn;
  const me = meSeat(), mine = me != null ? G.players[me] : null, myTurn = me === pi && !busy;
  const devs = mine ? [...new Set(mine.dev)].filter((d) => d !== 'point' && d !== 'x') : [];
  const buttons = [];
  if (G.phase === 'over') { if (!PHONE) buttons.push('<button class="btn new">Nyt spil</button>'); }
  else if (myTurn && !G.offer) {
    if (G.phase === 'roll') { buttons.push('<button class="btn big roll">🎲 Slå terningerne</button>'); if (mine.dev.includes('ridder') && !mine.played) buttons.push('<button class="btn ghost small" data-play="ridder">⚔️ Spil ridder først</button>'); }
    if (G.phase === 'main') {
      const b = (m, label, icon, cost, ok) => buttons.push(`<button class="oe-build${mode === m ? ' on' : ''}" data-m="${m}" ${ok ? '' : 'disabled'}><span>${icon}</span><b>${label}</b><i>${RES.flatMap((r) => Array(cost[r] || 0).fill(RI[r])).join('')}</i></button>`);
      b('road', 'Vej', '▬', COST.road, can(p, COST.road) && count(pi, 'road') < LIMIT.road);
      b('settle', 'Bosættelse', '🏠', COST.settle, can(p, COST.settle) && count(pi, 'settle') < LIMIT.settle);
      b('city', 'By', '🏰', COST.city, can(p, COST.city) && count(pi, 'city') < LIMIT.city);
      buttons.push(`<button class="oe-build dev" ${can(p, COST.dev) && G.deck.length ? '' : 'disabled'}><span>🃏</span><b>Kort (${G.deck.length})</b><i>${RES.flatMap((r) => Array(COST.dev[r] || 0).fill(RI[r])).join('')}</i></button>`);
    }
  }
  const tradeRow = myTurn && G.phase === 'main' && !G.offer ? `<div class="oe-acts"><button class="btn ghost small bank">🏦 Byt med banken</button>${G.players.length > 1 ? '<button class="btn ghost small ptrade">🤝 Byt med en spiller</button>' : ''}<button class="btn end">Afslut tur ➜</button></div>` : '';
  // who answers an offer on this screen: on a phone its own seat; on the PC the first seat at the screen that hasn't answered
  const all = G.offer && G.offer.to === -1;
  ASK = !G.offer ? null : all
    ? (PHONE ? (me !== G.offer.from && G.offer.ans[me] === null ? me : null) : G.players.map((_, i) => i).find((i) => i !== G.offer.from && G.offer.ans[i] === null && local(i)) ?? null)
    : (G.offer.to === me || (!PHONE && local(G.offer.to)) ? G.offer.to : null);
  const askMe = ASK != null, tgt = askMe ? G.players[ASK] : null;
  const who = (i) => `<b>${G.players[i].name}</b>`;
  const wait = (i) => (G.players[i].ai ? `<span class="oe-think">${who(i)} tænker</span>` : G.players[i].remote && !PHONE ? `Venter på ${who(i)} 📱${online(i) ? '' : ' <span class="oe-off">– telefonen er ikke forbundet</span>'}` : PHONE ? `Venter på ${who(i)} …` : '');
  let prompt;
  if (G.phase === 'over') prompt = `🏆 ${who(G.winner)} vinder med ${points(G.winner)} point!`;
  else if (all) prompt = askMe ? `🤝 ${who(G.offer.from)} spørger alle: vil du bytte?` : G.offer.from === me ? (G.offer.ans.some((a) => a) ? 'Vælg, hvem du vil bytte med.' : 'Venter på svar fra de andre …') : `${who(G.offer.from)} spørger alle om et byt …`;
  else if (G.offer) prompt = askMe ? `🤝 ${who(G.offer.from)} vil bytte med dig.` : G.offer.from === me ? `Venter på svar fra ${who(G.offer.to)} …` : `${who(G.offer.from)} venter på svar fra ${who(G.offer.to)} …`;
  else if (G.phase === 'discard') prompt = me != null && G.discard.includes(me) ? 'Røveren! Du har mere end 7 kort og skal smide halvdelen.' : `Røveren! Venter på, at ${G.discard.map(who).join(' og ')} smider kort …`;
  else if (me !== pi) prompt = wait(pi);
  else if (busy) prompt = '…';
  else prompt = G.phase === 'setup' ? (G.lastV == null ? `${who(pi)}: sæt en bosættelse – ${PHONE ? 'tryk' : 'klik'} på et gult hjørne.` : `${who(pi)}: sæt en vej ved din nye bosættelse.`)
    : G.phase === 'roll' ? `${who(pi)}: slå med terningerne.`
      : G.phase === 'robber' ? `${who(pi)}: flyt røveren – ${PHONE ? 'tryk' : 'klik'} på et felt.`
        : G.phase === 'steal' ? `${who(pi)}: hvem vil du tage et kort fra?`
          : G.phase === 'free' ? `${who(pi)}: byg ${G.free} gratis ${G.free === 1 ? 'vej' : 'veje'}.`
            : mode ? `${PHONE ? 'Tryk' : 'Klik'} på brættet for at bygge ${{ road: 'en vej', settle: 'en bosættelse', city: 'en by' }[mode]}. <a class="oe-cancel">Fortryd</a>` : `${who(pi)}: byg, byt eller spil et kort – og afslut turen.`;
  const offerBox = askMe ? `<div class="oe-offer"><div>${who(G.offer.from)} giver ${all ? '' : 'dig '}<b>${fmt(G.offer.give)}</b><br>og vil have <b>${fmt(G.offer.want)}</b>.${all ? ' <small>(Spurgt til alle)</small>' : ''}${PHONE || tgt === mine ? '' : ` <small>(${tgt.name} svarer)</small>`}</div><div class="row"><button class="btn ghost nej">Nej tak</button><button class="btn ja" ${tgt.cards == null && has(tgt, G.offer.want) ? '' : 'disabled'}>Ja, byt</button></div>${tgt.cards == null && has(tgt, G.offer.want) ? '' : '<small>Du har ikke de kort.</small>'}</div>`
    : G.offer && G.offer.from === me ? `${all ? `<div class="oe-offer"><div>Du giver <b>${fmt(G.offer.give)}</b> og vil have <b>${fmt(G.offer.want)}</b>.</div><div class="oe-who">${G.players.map((q, i) => (i === me ? '' : `<div style="--pc:${q.col}"><span>${q.name}</span>${G.offer.ans[i] === true ? `<button class="btn small" data-pickt="${i}">✓ Byt med ${q.name}</button>` : G.offer.ans[i] === false ? '<em>nej tak</em>' : '<em class="oe-think">tænker</em>'}</div>`)).join('')}</div></div>` : ''}<div class="oe-acts"><button class="btn ghost small canceloffer">Træk tilbuddet tilbage</button></div>`
    : '';
  const takeover = !PHONE && p.remote && !online(pi) && G.phase !== 'over' ? '<div class="oe-acts"><button class="btn ghost small takeover">🤖 Lad computeren tage over</button></div>' : '';
  const confirm = PEND ? `<div class="oe-confirm"><span>${{ settle: '🏠 Bosættelse her?', city: '🏰 By her?', road: '▬ Vej her?', robber: '🦹 Røveren her?' }[PEND.k]}</span><button class="btn ghost small pno">Fortryd</button><button class="btn pyes">✓ ${PEND.k === 'robber' ? 'Flyt' : 'Byg'} her</button></div>` : '';
  const rolling = Date.now() - ROLLED < 700;
  const hand = mine && G.phase !== 'over' ? `<div class="oe-hand">${RES.map((r) => resCard(r, mine.res[r], true)).join('')}</div>` : '';
  const devRow = mine && (mine.dev.length || mine.fresh.length) && G.phase !== 'over' ? `<div class="oe-devs">${devs.map((d) => `<button class="oe-dc" data-play="${d}" ${!myTurn || mine.played || G.offer || !['main', 'roll'].includes(G.phase) || (G.phase === 'roll' && d !== 'ridder') ? 'disabled' : ''} title="${DEVHOW[d]}"><span>${{ ridder: '⚔️', vej: '🛤️', overflod: '🎁', monopol: '👑' }[d]}</span><b>${DEVN[d]}</b><i>×${mine.dev.filter((x) => x === d).length}</i></button>`).join('')}${[...mine.dev, ...mine.fresh].includes('point') ? `<div class="oe-dc vp"><span>⭐</span><b>Sejrspoint</b><i>×${[...mine.dev, ...mine.fresh].filter((x) => x === 'point').length}</i></div>` : ''}${mine.fresh.filter((x) => x !== 'point').map((d) => `<div class="oe-dc fresh" title="Købt i denne tur – kan bruges næste tur"><span>⏳</span><b>${DEVN[d]}</b><i>ny</i></div>`).join('')}</div>` : '';
  const dice = `<div class="oe-dicebox${rolling ? ' rolling' : ''}">${G.dice ? dieHtml(G.dice[0], false) + dieHtml(G.dice[1], true) + `<b>${G.dice[0] + G.dice[1]}</b>` : '<small>Ingen har slået endnu</small>'}</div>`;
  const costs = `<div class="oe-costs"><div class="oe-ch">Byggeomkostninger</div>${costRow('Vej', '▬', COST.road)}${costRow('Bosættelse · 1 p', '🏠', COST.settle)}${costRow('By · 2 p', '🏰', COST.city)}${costRow('Udviklingskort', '🃏', COST.dev)}</div>`;
  const players = `<div class="oe-players">${G.players.map((q, i) => playerCard(q, i, pi, G.phase === 'over' || i === me)).join('')}</div>`;
  const steals = G.phase === 'steal' && myTurn ? `<div class="oe-acts">${G.victims.map((v) => `<button class="btn ghost small" data-steal="${v}">Tag fra ${G.players[v].name}</button>`).join('')}</div>` : '';
  const logHtml = `<div class="oe-log">${G.log.slice(0, PHONE ? 4 : 8).map((l) => `<div>${l}</div>`).join('')}</div>`;
  if (PHONE) {
    root.innerHTML = `<div class="oe-game oe-ph" style="--cur:${p.col};--me:${mine?.col || '#888'}">
      <div class="oe-phead">${mine ? `<div class="oe-av">${face(mine.who) ? `<img src="${face(mine.who)}" alt="">` : ''}</div><b>${mine.name}</b>` : ''}<span class="oe-vpm sm"><b>${me != null ? points(me, true) : 0}</b><small>point</small></span></div>
      <div class="oe-prompt${myTurn ? ' mine' : ''}">${prompt}</div>
      ${confirm}${offerBox}
      <div class="oe-leftcol">${boardSvg()}${dice}</div>
      ${hand}<div class="oe-acts oe-builds">${buttons.join('')}</div>${steals}${tradeRow}${devRow}
      <details class="oe-more"><summary>Spillerne og loggen</summary>${players}${logHtml}${costs}</details>
    </div>`;
  } else {
    root.innerHTML = `<div class="oe-game" style="--cur:${p.col}">
      <div class="oe-leftcol">${boardSvg()}${dice}${costs}</div>
      <div class="oe-right">
        <div class="oe-head"><div class="oe-title">Øen<small>først til ${goal()} point</small></div><span>${G.players.some((q) => q.remote) ? '<button class="btn ghost small qr">📱 QR</button> ' : ''}<button class="btn ghost small rules">📜 Regler</button> ${!PHONE && G.phase !== 'over' ? (ASKNEW ? '<span class="oe-asknew">Slet dette spil? <button class="btn small newyes">Ja, nyt spil</button> <button class="btn ghost small newno">Nej</button></span> ' : '<button class="btn ghost small newask">🔄 Nyt spil</button> ') : ''}<button class="btn ghost small quit">💾 Gem og luk</button></span></div>
        ${players}
        <div class="oe-prompt">${prompt}</div>
        ${offerBox}${takeover}${steals}${hand}
        <div class="oe-acts oe-builds">${buttons.join('')}</div>
        ${tradeRow}${devRow}${logHtml}
      </div></div>`;
  }
  wire(root);
  if (rolling) setTimeout(() => { if (M && Date.now() - ROLLED >= 700) root.querySelector('.oe-dicebox')?.classList.remove('rolling'); }, 720);
  if (PHONE) { if (G.phase === 'discard' && G.discard.includes(me) && !root.parentNode.querySelector('.oe-sub')) discardWindow(me); return; }
  if (G.phase === 'discard') runDiscard();
  else if (p.ai && G.phase !== 'over' && !G.offer) runAi();
}

function wire(root) {
  const $ = (q) => root.querySelector(q);
  const on = (q, fn) => { const el = $(q); if (el) el.onclick = fn; };
  on('.quit', () => M.closeGame());
  on('.rules', () => rules());
  on('.qr', () => qrWindow());
  const fresh = () => { fxStop(); ASKNEW = false; clearTimeout(aiT); mode = null; PEND = null; state.flags.oeen = null; save(); stopHost(); G = null; GEO = null; startScreen(); };
  on('.new', fresh);
  on('.newyes', fresh);
  on('.newask', () => { ASKNEW = true; render(); });
  on('.newno', () => { ASKNEW = false; render(); });
  on('.roll', () => send({ k: 'roll' }));
  on('.end', () => { mode = null; send({ k: 'end' }); });
  on('.dev', () => send({ k: 'dev' }));
  on('.oe-cancel', () => { mode = null; PEND = null; render(); });
  on('.ja', () => send({ k: 'answer', ok: true }, ASK));
  on('.nej', () => send({ k: 'answer', ok: false }, ASK));
  root.querySelectorAll('[data-pickt]').forEach((b) => b.onclick = () => send({ k: 'pick', p: +b.dataset.pickt }));
  on('.canceloffer', () => send({ k: 'cancel' }));
  on('.takeover', () => { const q = P(); q.ai = true; q.remote = false; log(`🤖 Computeren tager over for ${q.name}.`); saveGame(); broadcast(); render(); });
  on('.pno', () => { PEND = null; render(); });
  on('.pyes', () => { const m = PEND; PEND = null; if (m.k !== 'robber' && G.phase === 'main') mode = null; send(m); });
  on('.bank', () => bank());
  on('.ptrade', () => playerTrade());
  root.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { mode = mode === b.dataset.m ? null : b.dataset.m; PEND = null; sfx('click'); render(); });
  root.querySelectorAll('[data-steal]').forEach((b) => b.onclick = () => send({ k: 'steal', p: +b.dataset.steal }));
  root.querySelectorAll('[data-play]').forEach((b) => b.onclick = () => playHuman(b.dataset.play));
  // the board: on a phone a tap marks the spot first ("Byg her?"), on the PC a click builds at once
  const pick = (m) => { if (PHONE) { PEND = m; sfx('tick'); render(); } else { if (m.k !== 'robber' && G.phase === 'main') mode = null; send(m); } };
  root.querySelectorAll('[data-v]').forEach((el) => el.onclick = () => pick({ k: G.phase === 'main' && mode === 'city' ? 'city' : 'settle', v: +el.dataset.v }));
  root.querySelectorAll('[data-e]').forEach((el) => el.onclick = () => pick({ k: 'road', e: +el.dataset.e }));
  root.querySelectorAll('.oe-hex.pick').forEach((el) => el.onclick = () => pick({ k: 'robber', h: +el.dataset.h }));
}


// =================================================================================
// ---------- animations (✏️ William picked them from the preview page, 20 Dec) ----------
// The rules write what happened into G.fx. Before render() draws a new state, it plays the events this screen
// hasn't shown yet on the board that is still showing (dice tumble, cards fly, houses drop …), then draws.
// The computer waits for them, and clicks are blocked while they play. Phones play the same events.
const FX = { seen: null, busy: false, gen: 0, layer: null };
const REDUCED = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
function fxTodo() {
  const list = G.fx || [], last = list.length ? list[list.length - 1].n : 0;
  if (FX.seen == null || FX.seen > last || !M.box.querySelector('.oe-game .oe-board') || REDUCED()) { FX.seen = last; return null; }
  const t = list.filter((e) => e.n > FX.seen); FX.seen = last;
  return t.length && t.length <= 12 ? t : null; // a long pile (a phone that slept) is just drawn
}
function fxLayer() {
  if (!FX.layer || !FX.layer.isConnected) { FX.layer = document.createElement('div'); FX.layer.id = 'oe-fx'; document.body.append(FX.layer); }
  return FX.layer;
}
function fxStop() { FX.gen++; FX.busy = false; FX.seen = null; if (FX.layer) { FX.layer.remove(); FX.layer = null; } }
async function playFx(list) {
  FX.busy = true; const gen = FX.gen, L = fxLayer(); L.classList.add('block');
  M.box.querySelectorAll('.oe-pv, .oe-pe, .oe-pend').forEach((x) => x.remove()); M.box.querySelectorAll('.oe-hex.pick').forEach((x) => x.classList.remove('pick'));
  for (const e of list) {
    if (gen !== FX.gen || !M || !G) break;
    try { await (ANIM[e.k]?.(e)); } catch (err) { console.error('Øen fx', err); }
  }
  if (gen !== FX.gen) return;
  L.classList.remove('block'); FX.busy = false;
  if (M && G) render();
}

const D = (ms) => ms, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const qs = (s) => M.box.querySelector(s);
const PH = () => !!PHONE, ME = () => (PHONE ? PHONE.seat : null);
const nm = (i) => G.players[i]?.name || '';
const col = (i) => G.players[i]?.col || '#ffd98a';
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const SR = () => ({ width: innerWidth, height: innerHeight });
function bp(x, y) { const m = qs('.oe-board').getScreenCTM(); return { x: m.a * x + m.e, y: m.d * y + m.f, k: m.a }; }
const hexP = (i) => { const g = geoHex(i); return bp(g.cx, g.cy); };
const center = () => bp(0, 0);
const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, el }; };
const others = (i) => { const o = G.players.map((_, k) => k).filter((k) => k !== ME()); return o.indexOf(i) - (o.length - 1) / 2; };
// where a player "is": their row on the PC; on a phone her own hand (or one card in it), or off the top edge for the others
function pp(i, r) {
  if (PH()) {
    if (i === ME()) { const el = qs(r ? `.oe-hand [data-fxr="${r}"]` : '.oe-hand'); return el ? box(el) : { x: SR().width / 2, y: SR().height - 80, el: null }; }
    return { x: SR().width / 2 + others(i) * 70, y: -30, el: null, top: true };
  }
  const el = M.box.querySelectorAll('.oe-players > .oe-p')[i]; if (!el) return { ...center(), el: null };
  const b = el.getBoundingClientRect();
  return { x: b.left + 70, y: b.top + b.height / 2, el, vx: b.right - 30 };
}
function pv(i) {
  if (PH()) { const el = i === ME() && qs('.oe-phead .oe-vpm'); return el ? box(el) : pp(i); }
  const el = M.box.querySelectorAll('.oe-players > .oe-p')[i]?.querySelector('.oe-vpm'); return el ? box(el) : pp(i);
}
// the numbers on screen change along with the animation (G already holds the new state)
const addNum = (el, n) => { if (!el) return; const v = Math.max(0, (parseInt(el.textContent, 10) || 0) + n); el.textContent = v; return v; };
function chg(i, r, n) {
  M.box.querySelectorAll(`[data-fxc="${i}"]`).forEach((el) => addNum(el, n));
  if (PH() && i === ME()) { const el = qs(`.oe-hand [data-fxr="${r}"]`); if (el) { const v = addNum(el.querySelector('b'), n); el.classList.toggle('none', !v); } }
}
const chgDev = (i, n) => M.box.querySelectorAll(`[data-fxd="${i}"]`).forEach((el) => addNum(el, n));
function chgPts(i, n) { M.box.querySelectorAll(`[data-fxp="${i}"]`).forEach((el) => addNum(el, n)); if (PH() && i === ME()) addNum(qs('.oe-phead .oe-vpm b'), n); }

const T = (p, s = 1, r = 0) => `translate(${p.x}px,${p.y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
function mk(html, cls = '', p = null) { const d = document.createElement('div'); d.className = 'fx ' + cls; d.innerHTML = html; fxLayer().append(d); if (p) d.style.transform = T(p); return d; }
function fly(d, a, b, o = {}) {
  const { dur = 700, arc = -50, s0 = 1, s1 = 1, r = 0, delay = 0, ease = 'cubic-bezier(.45,0,.4,1)' } = o, m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + arc };
  return d.animate([{ transform: T(a, s0, 0) }, { transform: T(m, Math.max(s0, s1) * 1.1, r / 2), offset: 0.5 }, { transform: T(b, s1, r) }], { duration: dur, delay, easing: ease, fill: 'both' }).finished;
}
const anim = (d, frames, dur, o = {}) => d.animate(frames, { duration: dur, fill: 'forwards', ...o }).finished;
async function gone(d, dur = 250) { await anim(d, [{ opacity: 1 }, { opacity: 0 }], dur); d.remove(); }
function floatTxt(txt, p, c = '#bff0a0') { const d = mk(`<span style="color:${c}">${txt}</span>`, 'ft'); anim(d, [{ transform: T(p, 0.6), opacity: 0 }, { transform: T({ x: p.x, y: p.y - 10 }, 1.1), opacity: 1, offset: 0.2 }, { transform: T({ x: p.x, y: p.y - 46 }), opacity: 0 }], 1600).then(() => d.remove()); }
const bump = (el) => el?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)', filter: 'brightness(1.5)' }, { transform: 'scale(1)' }], { duration: 380 });
const shake = (el, a = 6) => el?.animate([...[0, 1, 2, 3, 4, 5].map((k) => ({ transform: `translateX(${k % 2 ? a : -a}px)` })), { transform: 'none' }], { duration: 420 });
function note(i, txt, good = true) {
  const c = good ? '#bff0a0' : '#ff9a8a';
  if (PH() && i !== ME()) {
    const p = { x: SR().width / 2, y: 22 + (others(i) + 1.5) * 30 };
    const d = mk(`<span class="chip" style="--pc:${col(i)}"><i>${nm(i)}</i> <span style="color:${c}">${txt}</span></span>`, '', p);
    anim(d, [{ transform: T({ x: p.x, y: p.y - 30 }, 0.8), opacity: 0 }, { transform: T(p), opacity: 1, offset: 0.12 }, { transform: T(p), opacity: 1, offset: 0.85 }, { transform: T({ x: p.x, y: p.y - 10 }), opacity: 0 }], 1900).then(() => d.remove());
    return;
  }
  const p = pp(i); floatTxt(txt, PH() ? { x: p.x, y: p.y - 50 } : { x: p.vx - 60, y: p.y - 4 }, c);
}
function burst(p, c = '#ffe9a8', n = 10, r = 36) {
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, d = mk('', 'spark', p); d.style.background = d.style.color = c; anim(d, [{ transform: T(p) }, { transform: T({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r }, 0.3), opacity: 0 }], 650, { easing: 'cubic-bezier(.2,.8,.4,1)' }).then(() => d.remove()); }
}
function implode(p, c = '#ffd98a', n = 12, r = 60) {
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, d = mk('', 'spark', p); d.style.background = d.style.color = c; anim(d, [{ transform: T({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r }, 0.4), opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: T(p, 1.2), opacity: 1 }], 500, { easing: 'ease-in' }).then(() => d.remove()); }
}
function ring(p, c, size = 3) { const d = mk('', 'ring', p); d.style.setProperty('--rc', c); anim(d, [{ transform: T(p, 0.3), opacity: 1 }, { transform: T(p, size), opacity: 0 }], 600, { easing: 'ease-out' }).then(() => d.remove()); }
function glow(i, c = '#ffd84a', dur = 1900, dark = false) {
  const p = hexP(i), d = mk('', 'glow' + (dark ? ' dark' : ''), p);
  d.style.width = SQ3 * S * p.k + 'px'; d.style.height = 2 * S * p.k + 'px'; d.style.setProperty('--gc', c);
  anim(d, [{ opacity: 0, transform: T(p, 0.8) }, { opacity: 1, transform: T(p, 1), offset: 0.2 }, { opacity: 1, transform: T(p, 1.03), offset: 0.75 }, { opacity: 0, transform: T(p, 1.06) }], dur).then(() => d.remove());
}
async function banner(html, c = '#ffd98a', hold = 900) {
  const p = center(), d = mk(html, 'ban' + (PH() ? ' sm' : ''), p); d.style.setProperty('--bc', c);
  await anim(d, [{ transform: T(p, 2.4), opacity: 0 }, { transform: T(p, 0.95), opacity: 1, offset: 0.22 }, { transform: T(p, 1), opacity: 1, offset: 0.85 }, { transform: T(p, 1.04), opacity: 0 }], hold + 500, { easing: 'ease-out' });
  d.remove();
}
function veil(cls, peak, dur) { const d = document.createElement('div'); d.className = cls; fxLayer().append(d); return anim(d, [{ opacity: 0 }, { opacity: peak, offset: 0.25 }, { opacity: 0 }], dur).then(() => d.remove()); }
const card = (r) => `<div class="fc r-${r}">${RI[r]}</div>`, back = '<div class="fc back">?</div>';
async function turnOver(d, html, at = 350) { await wait(at); const c = d.firstElementChild; if (!c) return; await anim(c, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], 110); d.innerHTML = html; anim(d.firstElementChild, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 110); }
const handList = (h, max = 5) => RES.flatMap((r) => Array(h?.[r] || 0).fill(r)).slice(0, max);

// ----- the dice -----
async function fxRoll(e) {
  const who = pp(e.p), c = center(), sp = PH() ? 26 : 34, big = PH() ? 1.4 : 1.7, Lp = (i) => ({ x: c.x + (i ? sp : -sp), y: c.y });
  const dice = [0, 1].map((i) => mk(dieHtml(1 + Math.floor(Math.random() * 6), i === 1), '', who));
  const tick = setInterval(() => dice.forEach((d, i) => { d.innerHTML = dieHtml(1 + Math.floor(Math.random() * 6), i === 1); }), 70);
  await Promise.all(dice.map((d, i) => fly(d, who, Lp(i), { dur: 900, arc: who.top ? 60 : -130, s0: 0.5, s1: big, r: i ? -720 : 720, delay: i * 60, ease: 'cubic-bezier(.2,.7,.3,1)' })));
  clearInterval(tick); dice.forEach((d, i) => { d.innerHTML = dieHtml([e.a, e.b][i], i === 1); });
  const n = e.a + e.b, tp = { x: c.x, y: c.y - 58 }, tot = mk(`${n}`, 'tot' + (n === 7 ? ' red' : ''), tp);
  anim(tot, [{ transform: T(tp, 0) }, { transform: T(tp, 1.5), offset: 0.6 }, { transform: T(tp, 1) }], 380);
  await wait(800);
  const db = qs('.oe-dicebox'), s = PH() ? 0.8 : 1;
  if (db) {
    const b0 = db.getBoundingClientRect(), bx = { x: b0.left + 26 * s, y: b0.top + 24 * s };
    await Promise.all([...dice.map((d, i) => fly(d, Lp(i), { x: bx.x + i * 42 * s, y: bx.y }, { dur: 450, arc: 0, s0: big, s1: s })), gone(tot, 300)]);
    db.classList.remove('rolling'); db.innerHTML = dieHtml(e.a, false) + dieHtml(e.b, true) + `<b>${n}</b>`;
  } else await gone(tot, 300);
  dice.forEach((d) => d.remove());
  if (n === 7) {
    veil('vig', 1, 1300);
    await banner(`<b>Røveren!</b><small>${nm(e.p)} flytter røveren</small>`, '#e0504a', 800);
    return;
  }
  const hexes = [...new Set(e.pay.map((x) => x[0]))]; hexes.forEach((h) => glow(h));
  await wait(450);
  const fl = []; e.pay.forEach(([h, p, r, k]) => { for (let j = 0; j < k; j++) fl.push({ h, p, r }); });
  await Promise.all(fl.slice(0, 16).map((f, k) => (async () => {
    await wait(k * 140);
    const from = hexP(f.h), to = pp(f.p, f.r), d = mk(card(f.r), '', from);
    await anim(d, [{ transform: T(from, 0.2) }, { transform: T(from, 1.2) }], 180);
    await fly(d, from, to, { dur: 800, arc: to.top ? -20 : -70, s0: 1.2, s1: PH() && !to.top ? 1.6 : 0.8, r: Math.random() * 40 - 20 });
    d.remove(); chg(f.p, f.r, 1); bump(to.el);
  })()));
  const got = G.players.map(() => empty()); e.pay.forEach(([, p, r, k]) => { got[p][r] += k; });
  got.forEach((g, i) => { if (sum(g)) note(i, `+ ${fmt(g)}`); });
  if (!e.pay.length) floatTxt('Ingen får noget', center(), '#d8c8a8');
  await wait(700);
}
// ----- the robber -----
const ROB = '<svg viewBox="15 -10 18 27" width="W" height="H"><ellipse cx="24" cy="15" rx="8" ry="3" fill="#0006"/><path d="M17 15q1 -12 4 -15q-3 -2 -1 -6q3 -4 8 0q2 4 -1 6q3 3 4 15z" fill="#2a2d35" stroke="#7a808c" stroke-width=".6"/><circle cx="23" cy="-4" r="1.6" fill="#7a808c" opacity=".7"/></svg>';
async function fxRobber(e) {
  const g0 = geoHex(e.from), g1 = geoHex(e.to), a = bp(g0.cx + 24, g0.cy + 3.5), b = bp(g1.cx + 24, g1.cy + 3.5), k = a.k;
  const old = qs('.oe-robber'); old?.setAttribute('opacity', '0');
  const d = mk(ROB.replace('W', 18 * k).replace('H', 27 * k), 'rob', a);
  await anim(d, [{ transform: T(a) }, { transform: T({ x: a.x, y: a.y - 34 }, 1.35) }], 260, { easing: 'ease-out' });
  await fly(d, { x: a.x, y: a.y - 34 }, { x: b.x, y: b.y - 34 }, { dur: 650, arc: -60, s0: 1.35, s1: 1.35, r: 20 });
  await anim(d, [{ transform: T({ x: b.x, y: b.y - 34 }, 1.35, 20) }, { transform: T(b, 1.1) }, { transform: T(b, 1) }], 200, { easing: 'ease-in' });
  ring(bp(g1.cx + 24, g1.cy + 15), '#d8c8a8', 2.6); burst(bp(g1.cx + 24, g1.cy + 15), '#c9b58a', 8, 28);
  shake(qs('.oe-leftcol'), 4); glow(e.to, '#000', 1100, true);
  if (old) { old.setAttribute('transform', `translate(${g1.cx - g0.cx} ${g1.cy - g0.cy})`); old.style.transition = 'none'; }
  await wait(380); old?.setAttribute('opacity', '1'); d.remove();
}
// ----- stealing: face down for everyone but the thief and the one robbed -----
async function fxSteal(e) {
  const r = e.r || 'tr', a = pp(e.v, r), b = pp(e.t, r), iSteal = PH() && ME() === e.t && e.r, iLose = PH() && ME() === e.v && e.r;
  const up = a.top ? { x: a.x, y: 40 } : { x: a.x, y: a.y - 34 };
  shake(a.el); const d = mk(iLose ? card(r) : back, '', a);
  await anim(d, [{ transform: T(a, 0.5) }, { transform: T(up, 1.3) }], 320, { easing: 'ease-out' });
  chg(e.v, r, -1); note(e.v, iLose ? `−1 ${RI[r]}` : '−1 🂠', false);
  if (iSteal) turnOver(d, card(r), 300);
  await fly(d, up, b, { dur: 800, arc: b.top ? -10 : -40, s0: 1.3, s1: iSteal ? 1.6 : 0.9, r: -15 });
  d.remove(); chg(e.t, r, 1); bump(b.el); note(e.t, iSteal ? `+1 ${RI[r]}` : '+1 🂠');
  await wait(400);
}
// ----- discarding on a 7 -----
async function fxDiscard(e) {
  const i = e.p, rs = handList(e.out, 12), n = sum(e.out);
  if (PH() && i !== ME()) { RES.forEach((r) => chg(i, r, -(e.out[r] || 0))); note(i, `−${n}`, false); await wait(500); return; }
  const fan = (k) => { const a = pp(i); const w = PH() ? 26 : 34; return { x: (PH() ? SR().width / 2 : a.x - 20) + (k - (rs.length - 1) / 2) * w, y: a.y - (PH() ? 110 : 46) }; };
  const ds = rs.map((r) => mk(card(r), '', pp(i, r)));
  await Promise.all(ds.map((d, k) => anim(d, [{ transform: T(pp(i, rs[k]), 0.6) }, { transform: T(fan(k), 1.15, (k - (rs.length - 1) / 2) * 10) }], 380, { delay: k * 60, easing: 'ease-out' })));
  RES.forEach((r) => chg(i, r, -(e.out[r] || 0))); note(i, `−${n}`, false);
  await wait(450);
  const h = SR().height;
  await Promise.all(ds.map((d, k) => { const s0 = fan(k); return anim(d, [{ transform: T(s0, 1.15, (k - (rs.length - 1) / 2) * 10), opacity: 1 }, { transform: T({ x: s0.x + (Math.random() * 80 - 40), y: h + 60 }, 0.9, 200 + Math.random() * 200), opacity: 0.2 }], 900, { delay: k * 70, easing: 'cubic-bezier(.5,0,.9,.6)' }); }));
  ds.forEach((d) => d.remove());
}
// ----- building -----
async function fxRoad(e) {
  const { V, E } = geo(), ed = E[e.e], svg = qs('.oe-board'); if (!svg) return;
  const mineAt = (v) => G.build[v]?.p === e.p || V[v].edges.some((x) => x !== e.e && G.roads[x] === e.p);
  const [from, to] = mineAt(ed.a) ? [ed.a, ed.b] : [ed.b, ed.a];
  svg.insertAdjacentHTML('beforeend', road(V[from], V[to], col(e.p)));
  const g = svg.lastElementChild;
  await Promise.all([...g.querySelectorAll('line')].map((l) => { l.setAttribute('pathLength', '1'); l.style.strokeDasharray = '1 1'; return anim(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 600, { easing: 'ease-out' }); }));
  burst(bp(V[to].x * 0.82 + V[from].x * 0.18, V[to].y * 0.82 + V[from].y * 0.18), col(e.p), 8, 24);
  await wait(350);
}
function addPoint(p, n = 1) {
  const at = pv(p); chgPts(p, n); bump(at.el);
  const txt = `${n > 0 ? '+' : ''}${n} point`;
  if (PH() && p !== ME()) note(p, txt, n > 0); else floatTxt(txt, { x: at.x, y: at.y - (PH() ? -34 : 30) }, n > 0 ? '#ffe9a8' : '#ff9a8a');
}
async function fxSettle(e) {
  const { V } = geo(), svg = qs('.oe-board'); if (!svg) return;
  svg.insertAdjacentHTML('beforeend', house(V[e.v].x, V[e.v].y, col(e.p)));
  const g = svg.lastElementChild; g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
  await anim(g, [{ transform: 'translateY(-80px) scale(1.6)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: 0.65 }, { transform: 'scale(1.25,.75)', offset: 0.8 }, { transform: 'none', opacity: 1 }], 600, { easing: 'ease-in' });
  const at = bp(V[e.v].x, V[e.v].y + 5); ring(at, col(e.p), 2.4); burst(at, '#e8d49a', 9, 26);
  addPoint(e.p);
  if (e.got) { // the second settlement in the setup: one card from each hex around it
    const hs = V[e.v].hexes.filter((h) => G.board.hexes[h].res !== 'de');
    await Promise.all(hs.map(async (h, k) => { const r = G.board.hexes[h].res, from = hexP(h), to = pp(e.p, r), d = mk(card(r), '', from); await fly(d, from, to, { dur: 750, delay: 250 + k * 150, arc: to.top ? -20 : -60, s0: 1, s1: 0.8 }); d.remove(); chg(e.p, r, 1); bump(to.el); }));
  }
  await wait(500);
}
async function fxCity(e) {
  const { V } = geo(), at = bp(V[e.v].x, V[e.v].y), svg = qs('.oe-board'); if (!svg) return;
  implode(at); await wait(450);
  svg.insertAdjacentHTML('beforeend', city(V[e.v].x, V[e.v].y, col(e.p)));
  const g = svg.lastElementChild; g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
  burst(at, '#ffd98a', 14, 46);
  await anim(g, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], 520, { easing: 'cubic-bezier(.3,1.6,.5,1)' });
  addPoint(e.p);
  await wait(500);
}
// ----- development cards -----
const deckP = () => { const R0 = S * 5.25; return bp(R0 * 0.82, -R0 * 0.9); };
async function fxBuy(e) {
  const dp = deckP(), st = mk('<div style="position:relative;width:36px;height:48px"><div class="fc dev" style="position:absolute;left:4px;top:4px">✦</div><div class="fc dev" style="position:absolute;left:2px;top:2px">✦</div><div class="fc dev" style="position:absolute">✦</div></div>', '', dp);
  await anim(st, [{ opacity: 0, transform: T(dp, 0.7) }, { opacity: 1, transform: T(dp, 1.2) }], 250);
  const d = mk('<div class="fc dev">✦</div>', '', dp), to = pp(e.p);
  await anim(d, [{ transform: T(dp, 1.2) }, { transform: T({ x: dp.x - 10, y: dp.y - 26 }, 1.4, -8) }], 220);
  await fly(d, { x: dp.x - 10, y: dp.y - 26 }, to, { dur: 750, arc: -40, s0: 1.4, s1: 0.8, r: -20 });
  d.remove(); gone(st, 250);
  chgDev(e.p, 1); bump(to.el); note(e.p, '+1 🃏');
  await wait(400);
}
const DEVI = { ridder: '⚔️', vej: '🛤️', overflod: '🎁', monopol: '👑' };
async function fxPlay(e) {
  const t = e.p, a = pp(t), c = center();
  const d = mk(`<div class="flip"><div class="bk">✦</div><div class="fr"><span>${DEVI[e.c]}</span><b>${DEVN[e.c]}</b><i>${DEVHOW[e.c]}</i></div></div>`, 'dv', a);
  chgDev(t, -1);
  const big = PH() ? 1.7 : 2.1;
  await fly(d, a, c, { dur: 650, arc: a.top ? 40 : -30, s0: 0.4, s1: big });
  await anim(d.firstChild, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(180deg)' }], 480, { easing: 'ease-in-out' });
  burst(c, '#ffd98a', 16, PH() ? 80 : 110);
  await wait(1300);
  await Promise.all([fly(d, c, { x: c.x, y: c.y + 10 }, { dur: 300, arc: 0, s0: big, s1: 0.3 }), gone(d, 300)]);
  if (e.c === 'ridder') note(t, '+1 ⚔️');
  if (e.c === 'overflod' && e.a && e.b) {
    const top = bp(0, -S * 5.6), rs = [e.a, e.b];
    await Promise.all(rs.map(async (r, k) => { const x = mk(card(r), '', top), to = pp(t, r); await fly(x, top, to, { dur: 800, delay: k * 200, arc: -40, s0: 1.2, s1: 0.8 }); x.remove(); chg(t, r, 1); bump(to.el); }));
    note(t, `+ ${RI[e.a]} ${RI[e.b]}`);
  }
  if (e.c === 'monopol' && e.r) {
    const r = e.r, total = (e.take || []).reduce((x, y) => x + y, 0);
    await banner(`<b>${RI[r]} ${RN[r]}</b><small>Alle giver ${nm(t)} deres ${RN[r].toLowerCase()}</small>`, '#e3bd45', 700);
    const jobs = [];
    (e.take || []).forEach((n, i) => {
      if (i === t || !n) return; const from = pp(i, r); shake(from.el); note(i, `−${n} ${RI[r]}`, false);
      for (let k = 0; k < Math.min(n, 5); k++) jobs.push((async () => { const x = mk(card(r), '', from), to = pp(t, r); await fly(x, from, to, { dur: 750, delay: k * 120 + i * 60, arc: -30 - k * 12, s0: 0.7, s1: 0.8 }); x.remove(); bump(to.el); })());
      chg(i, r, -n); chg(t, r, n);
    });
    await Promise.all(jobs); note(t, total ? `+ ${total} ${RI[r]}` : 'Ingen havde nogen', !!total);
  }
  await wait(400);
}
// ----- trading with the bank or a harbour -----
async function fxBank(e) {
  const t = e.p, { V, E } = geo(); let tgt, el = null;
  const pt = e.port && G.board.ports.find((x) => x.type === e.port && [E[x.edge].a, E[x.edge].b].some((v) => G.build[v]?.p === t));
  if (pt) {
    const ed = E[pt.edge], A = V[ed.a], B = V[ed.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dd = Math.hypot(mx, my);
    tgt = bp(mx + (mx / dd) * 24 - 7, my + (my / dd) * 24 - 5); ring(tgt, '#ffd98a', 2.2);
  } else {
    const R0 = S * 5.25; tgt = bp(-R0 * 0.82, R0 * 0.86);
    el = mk('<div class="bank">🏦</div>', '', tgt); await anim(el, [{ transform: T(tgt, 0), opacity: 0 }, { transform: T(tgt, 1.1), opacity: 1 }], 260);
  }
  const a = pp(t, e.give);
  await Promise.all(Array.from({ length: e.n }, (_, j) => (async () => { await wait(j * 110); const x = mk(card(e.give), '', a); chg(t, e.give, -1); await fly(x, a, tgt, { dur: 650, arc: -50, s0: 0.8, s1: 0.5, r: 30 }); x.remove(); })()));
  if (el) bump(el); else ring(tgt, '#ffd98a', 2);
  note(t, `−${e.n} ${RI[e.give]}`, false);
  const to = pp(t, e.get), x = mk(card(e.get), '', tgt); await fly(x, tgt, to, { dur: 700, arc: -60, s0: 0.5, s1: 0.9, r: -20 }); x.remove();
  chg(t, e.get, 1); bump(to.el); await wait(200); note(t, `+1 ${RI[e.get]}`);
  if (el) await gone(el, 300);
  await wait(400);
}
// ----- trading between players -----
async function fxTrade(e, yes = true) {
  const t = e.a, o = e.b, c = center(), Lp = { x: c.x - 40, y: c.y }, Rp = { x: c.x + 40, y: c.y };
  const give = handList(e.give, 4), want = handList(e.want, 4);
  const gs = give.map((r) => mk(card(r), '', pp(t, r)));
  await Promise.all(gs.map((d, j) => fly(d, pp(t, give[j]), { x: Lp.x + j * 14, y: Lp.y + j * 4 }, { dur: 650, delay: j * 90, arc: -40, s0: 0.7, s1: 1.4, r: -6 + j * 10 })));
  const gh = mk('<div class="fc ghost">?</div>', '', Rp); await anim(gh, [{ transform: T(Rp, 0), opacity: 0 }, { transform: T(Rp, 1.4), opacity: 1 }], 250);
  const hp = { x: c.x, y: c.y - 60 }, hs = mk('<span class="hand">🤝</span>', '', hp); await anim(hs, [{ transform: T(hp, 0) }, { transform: T(hp, 1) }], 250, { easing: 'cubic-bezier(.3,1.6,.5,1)' });
  hs.animate([{ transform: T(hp, 1, -8) }, { transform: T(hp, 1, 8) }], { duration: 300, iterations: 3, direction: 'alternate' });
  await wait(700);
  if (yes) {
    const ws = want.map((r) => mk(card(r), '', pp(o, r))); gone(gh, 150);
    await Promise.all(ws.map((d, j) => fly(d, pp(o, want[j]), { x: Rp.x + j * 14, y: Rp.y + j * 4 }, { dur: 600, arc: -40, s0: 0.7, s1: 1.4 })));
    await anim(hs, [{ transform: T(hp) }, { transform: T(hp, 1.6) }, { transform: T(hp) }], 300);
    burst(hp, '#bff0a0', 12, 50);
    await Promise.all([...gs.map((d, j) => fly(d, { x: Lp.x + j * 14, y: Lp.y + j * 4 }, pp(o, give[j]), { dur: 750, delay: j * 80, arc: 60, s0: 1.4, s1: 0.7 })), ...ws.map((d, j) => fly(d, { x: Rp.x + j * 14, y: Rp.y + j * 4 }, pp(t, want[j]), { dur: 750, arc: -60, s0: 1.4, s1: 0.7 }))]);
    [...gs, ...ws].forEach((d) => d.remove());
    RES.forEach((r) => { chg(t, r, (e.want[r] || 0) - (e.give[r] || 0)); chg(o, r, (e.give[r] || 0) - (e.want[r] || 0)); });
    bump(pp(t).el); bump(pp(o).el); note(t, `+ ${fmt(e.want)}`); note(o, `+ ${fmt(e.give)}`);
  } else {
    const st = mk('<div class="stamp">Nej tak</div>', '', c);
    await anim(st, [{ transform: T(c, 3, -12), opacity: 0 }, { transform: T(c, 1, -12), opacity: 1 }], 220, { easing: 'ease-in' });
    shake(qs('.oe-leftcol'), 3); await wait(700);
    gone(st, 300); gone(hs, 200); gone(gh, 200);
    await Promise.all(gs.map((d, j) => fly(d, { x: Lp.x + j * 14, y: Lp.y + j * 4 }, pp(t, give[j]), { dur: 600, delay: j * 70, arc: -30, s0: 1.4, s1: 0.7 })));
    gs.forEach((d) => d.remove());
  }
  hs.remove(); await wait(400);
}
// ----- longest road / largest army -----
async function fxBadge(e) {
  const road = e.kind === 'road', label = road ? '🛣️ Længste vej' : '⚔️ Største hær';
  const spot = (i) => { const p = pv(i); return p.top ? p : { x: p.x - (PH() ? 70 : 120), y: p.y }; };
  if (e.to < 0) { if (e.from >= 0) addPoint(e.from, -2); await wait(600); return; }
  await banner(`<b>${label}</b><small>${nm(e.to)} · ${road ? `${e.len} veje i træk` : `${e.len} riddere`}</small>`, '#ffd98a', 700);
  const fp = e.from >= 0 ? spot(e.from) : center();
  if (e.from >= 0) { M.box.querySelectorAll('.oe-players > .oe-p')[e.from]?.querySelectorAll('.oe-badge').forEach((b) => { if (b.textContent.includes(label.slice(3))) b.remove(); }); addPoint(e.from, -2); }
  const d = mk(`<span class="pill">${label}</span>`, '', fp), tp = spot(e.to);
  await fly(d, fp, tp, { dur: 800, arc: -60, r: 360 });
  d.remove(); burst(tp.top ? { x: tp.x, y: 10 } : tp, '#ffd98a', 12, 40); addPoint(e.to, 2);
  await wait(600);
}
// ----- a new turn -----
async function fxTurn(e) {
  const c = center(), W = SR().width, mine = PH() && e.p === ME(), q = G.players[e.p]; if (!q) return;
  const d = mk(`<div class="band" style="--pc:${q.col}"><i>${q.name[0] || '?'}</i><b>${mine ? 'Din tur!' : `${q.name}s tur`}</b></div>`, PH() ? 'sm' : '', { x: -W, y: c.y });
  await anim(d, [{ transform: T({ x: -W / 2, y: c.y }) }, { transform: T(c) }], 380, { easing: 'cubic-bezier(.2,.8,.3,1)' });
  M.box.querySelectorAll('.oe-players > .oe-p').forEach((el, i) => el.classList.toggle('cur', i === e.p));
  if (mine) shake(M.box, 5);
  await wait(G.phase === 'setup' ? 350 : 650);
  await anim(d, [{ transform: T(c) }, { transform: T({ x: W * 1.5, y: c.y }) }], 380, { easing: 'cubic-bezier(.7,0,.8,.2)' });
  d.remove();
}
// ----- winning -----
async function fxWin(e) {
  const c = center(), r = SR();
  const dim = document.createElement('div'); dim.className = 'dim'; fxLayer().append(dim); anim(dim, [{ opacity: 0 }, { opacity: 1 }], 400);
  const cols = [...G.players.map((x) => x.col), '#ffd98a', '#ffd98a'];
  for (let k = 0; k < (PH() ? 70 : 110); k++) {
    const x = Math.random() * r.width, d = mk('', 'conf', { x, y: -20 }); d.style.background = pickOne(cols);
    anim(d, [{ transform: T({ x, y: -20 }, 1, 0) }, { transform: T({ x: x + Math.random() * 160 - 80, y: r.height + 30 }, 1, 360 + Math.random() * 720) }], 1800 + Math.random() * 1800, { delay: Math.random() * 900, easing: 'cubic-bezier(.3,.1,.7,1)' }).then(() => d.remove());
  }
  const w = mk(`<div class="win"><span>🏆</span><b>${PH() && e.p === ME() ? 'Du vinder!' : `${nm(e.p)} vinder!`}</b><small>med ${e.pts} point</small></div>`, PH() ? 'sm' : '', c);
  await anim(w, [{ transform: T({ x: c.x, y: c.y - 200 }, 0.6), opacity: 0 }, { transform: T(c, 1.08), opacity: 1, offset: 0.7 }, { transform: T(c, 1), opacity: 1 }], 600, { easing: 'ease-out' });
  await wait(3200); gone(w, 400); await anim(dim, [{ opacity: 1 }, { opacity: 0 }], 400); dim.remove();
}
const ANIM = { roll: fxRoll, robber: fxRobber, steal: fxSteal, discard: fxDiscard, road: fxRoad, settle: fxSettle, city: fxCity, buy: fxBuy, play: fxPlay, bank: fxBank, trade: (e) => fxTrade(e, true), no: (e) => fxTrade({ ...e, want: {} }, false), badge: fxBadge, turn: fxTurn, win: fxWin };

// ---------- side windows inside the game ----------
function sub(html) {
  const box = document.createElement('div'); box.className = 'oe-sub'; box.innerHTML = `<div class="oe-subbox">${html}</div>`;
  M.box.append(box); return { box, close: () => box.remove(), $: (q) => box.querySelector(q) };
}
const resPick = (name, val, filter = () => true) => `<div class="oe-rp" data-name="${name}">${RES.filter(filter).map((r) => `<button class="oe-card r-${r}${val === r ? ' on' : ''}" data-r="${r}">${RI[r]}<small>${RN[r]}</small></button>`).join('')}</div>`;

function bank() {
  const me = meSeat(), p = G.players[me]; let give = null, get = null;
  const s = sub('');
  const draw = () => {
    const k = give ? rate(me, give) : 4;
    s.box.firstChild.innerHTML = `<h3>🏦 Byt med banken</h3><div class="sub">4 ens for 1 – eller billigere, hvis du bor ved en havn (3:1, eller 2:1 for én råvare).</div>
      <div class="oe-tr"><span>Giv:</span>${resPick('give', give, (r) => p.res[r] >= rate(me, r))}</div>
      <div class="oe-tr"><span>Få:</span>${resPick('get', get, (r) => r !== give)}</div>
      <div class="oe-sum">${give && get ? `Du giver <b>${k} ${RI[give]}</b> og får <b>1 ${RI[get]}</b>.` : 'Vælg, hvad du giver, og hvad du vil have.'}</div>
      <div class="row"><button class="btn ghost no">Luk</button><button class="btn ok" ${give && get ? '' : 'disabled'}>Byt</button></div>`;
    s.box.querySelectorAll('[data-name="give"] [data-r]').forEach((b) => b.onclick = () => { give = b.dataset.r; if (get === give) get = null; draw(); });
    s.box.querySelectorAll('[data-name="get"] [data-r]').forEach((b) => b.onclick = () => { get = b.dataset.r; draw(); });
    s.$('.no').onclick = () => s.close();
    s.$('.ok').onclick = () => { s.close(); send({ k: 'bank', give, get }); };
  };
  draw();
}
function playerTrade() {
  const me = meSeat(), p = G.players[me]; let to = G.players.findIndex((_, i) => i !== me); const give = empty(), want = empty();
  const s = sub('');
  const row = (h, nm, max) => RES.map((r) => `<span class="oe-st r-${r}">${RI[r]}<button data-${nm}="${r}" data-d="-1">−</button><b>${h[r]}</b><button data-${nm}="${r}" data-d="1" ${max && h[r] >= max[r] ? 'disabled' : ''}>+</button></span>`).join('');
  const draw = () => {
    s.box.firstChild.innerHTML = `<h3>🤝 Byt med en spiller</h3>
      <div class="oe-tr"><span>Med:</span>${G.players.length > 2 ? `<button class="btn small ${to === -1 ? '' : 'ghost'}" data-to="-1">👥 Alle</button> ` : ''}${G.players.map((q, i) => (i === me ? '' : `<button class="btn small ${i === to ? '' : 'ghost'}" data-to="${i}">${q.name}${q.ai ? ' 🤖' : q.remote ? ' 📱' : ''}</button>`)).join(' ')}</div>
      <div class="oe-tr"><span>Du giver:</span><div class="oe-steps">${row(give, 'g', p.res)}</div></div>
      <div class="oe-tr"><span>Du får:</span><div class="oe-steps">${row(want, 'w', null)}</div></div>
      <div class="sub">${to === -1 ? 'Alle får det samme tilbud. Siger flere ja, vælger du, hvem du bytter med.' : G.players[to].ai ? 'Computeren svarer med det samme.' : G.players[to].remote ? `Tilbuddet dukker op på ${G.players[to].name}s telefon.` : `${G.players[to].name} svarer her på skærmen.`}</div>
      <div class="row"><button class="btn ghost no">Luk</button><button class="btn ok" ${sum(give) && sum(want) ? '' : 'disabled'}>Foreslå byttet</button></div>`;
    s.box.querySelectorAll('[data-to]').forEach((b) => b.onclick = () => { to = +b.dataset.to; draw(); });
    s.box.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { give[b.dataset.g] = Math.max(0, Math.min(p.res[b.dataset.g], give[b.dataset.g] + +b.dataset.d)); draw(); });
    s.box.querySelectorAll('[data-w]').forEach((b) => b.onclick = () => { want[b.dataset.w] = Math.max(0, Math.min(19, want[b.dataset.w] + +b.dataset.d)); draw(); });
    s.$('.no').onclick = () => s.close();
    s.$('.ok').onclick = () => { s.close(); send({ k: 'offer', to, give: { ...give }, want: { ...want } }); };
  };
  draw();
}
function playHuman(c) {
  if (c === 'ridder' || c === 'vej') { send({ k: 'play', c }); return; }
  let a = null, b = null, r = null;
  const s = sub('');
  const draw = () => {
    s.box.firstChild.innerHTML = c === 'overflod'
      ? `<h3>Overflod</h3><div class="sub">Tag to råvarer fra banken (gerne to ens).</div><div class="oe-tr"><span>Første:</span>${resPick('a', a)}</div><div class="oe-tr"><span>Anden:</span>${resPick('b', b)}</div><div class="row"><button class="btn ghost no">Luk</button><button class="btn ok" ${a && b ? '' : 'disabled'}>Tag dem</button></div>`
      : `<h3>Monopol</h3><div class="sub">Vælg én råvare. Alle de andre giver dig alt, hvad de har af den.</div><div class="oe-tr"><span>Råvare:</span>${resPick('r', r)}</div><div class="row"><button class="btn ghost no">Luk</button><button class="btn ok" ${r ? '' : 'disabled'}>Spil kortet</button></div>`;
    s.box.querySelectorAll('[data-name] [data-r]').forEach((el) => el.onclick = () => { const n = el.parentNode.dataset.name; if (n === 'a') a = el.dataset.r; if (n === 'b') b = el.dataset.r; if (n === 'r') r = el.dataset.r; draw(); });
    s.$('.no').onclick = () => s.close();
    s.$('.ok').onclick = () => { s.close(); send({ k: 'play', c, a, b, r }); };
  };
  draw();
}
// a player with more than 7 cards throws half away (the PC asks its own seats one at a time; phones ask themselves)
function discardWindow(i) {
  const q = G.players[i], need = Math.floor(sum(q.res) / 2), out = empty();
  const s = sub('');
  const draw = () => {
    s.box.firstChild.innerHTML = `<h3>${q.name}: smid ${need} kort</h3><div class="sub">Røveren! Du har ${sum(q.res)} kort og skal smide halvdelen.${PHONE ? '' : ` (Giv skærmen til ${q.name}.)`}</div>
      <div class="oe-steps">${RES.map((r) => `<span class="oe-st r-${r}">${RI[r]} <small>${q.res[r]}</small><button data-r="${r}" data-d="-1">−</button><b>${out[r]}</b><button data-r="${r}" data-d="1" ${out[r] >= q.res[r] ? 'disabled' : ''}>+</button></span>`).join('')}</div>
      <div class="row"><button class="btn ok" ${sum(out) === need ? '' : 'disabled'}>Smid ${sum(out)}/${need}</button></div>`;
    s.box.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => { const r = b.dataset.r; out[r] = Math.max(0, Math.min(q.res[r], out[r] + +b.dataset.d)); if (sum(out) > need) out[r]--; draw(); });
    s.$('.ok').onclick = () => { s.close(); send({ k: 'discard', out: { ...out } }, i); };
  };
  draw();
}
function runDiscard() {
  if (G.discard.some((i) => G.players[i].ai)) { aiDiscardAll(); saveGame(); broadcast(); }
  if (G.phase !== 'discard') { render(); return; }
  const i = G.discard.find((x) => local(x));
  if (i != null && !M.box.querySelector('.oe-sub')) discardWindow(i);
}
let aiT = null;
function runAi() {
  clearTimeout(aiT); busy = true;
  aiT = setTimeout(() => {
    if (!M || !G) return;
    const go = aiStep();
    if (G.phase === 'main' && !go && P().ai) { endTurn(); }
    if (G.phase === 'free' && !G.free) G.phase = 'main';
    busy = false; saveGame(); broadcast(); render();
  }, G.phase === 'setup' ? 450 : 650);
}
async function qrWindow() {
  if (!HOST) await startHost(G.room);
  const s = sub('<h3>📱 Telefonerne</h3><div class="oe-qrbox">…</div>');
  const draw = async () => {
    s.box.firstChild.innerHTML = `<h3>📱 Telefonerne</h3><div class="sub">Mistet forbindelsen? Scan koden igen, og vælg den samme plads – kortene venter.</div>
      <div class="oe-lob"><div class="oe-qrbox">${await qrHtml()}${HOST?.error ? `<div class="oe-err">${HOST.error}</div>` : ''}</div>
      <div class="oe-pl">${G.players.map((q, i) => (q.remote ? `<div class="oe-row" style="--pc:${q.col}"><b>${q.name}</b> ${online(i) ? '📱 forbundet' : '⚠️ ikke forbundet'}</div>` : '')).join('')}</div></div>
      <div class="row"><button class="btn ok">Luk</button></div>`;
    s.$('.ok').onclick = () => s.close();
  };
  draw();
}

// =================================================================================
// ---------- a phone: opened from the QR code (?oeen=<room>) – only Øen, nothing else of the game ----------
export async function startPhone(room) {
  document.body.classList.add('oe-guest');
  const box = document.createElement('div'); box.className = 'modal oe-modal oe-phone'; box.innerHTML = '<div class="oe"></div>';
  document.body.append(box);
  M = { box, closeGame: () => {} };
  let cid = null; try { cid = localStorage.getItem('oeen-cid'); if (!cid) { cid = Math.random().toString(36).slice(2, 12); localStorage.setItem('oeen-cid', cid); } } catch { cid = Math.random().toString(36).slice(2, 12); }
  PHONE = { seat: null, conn: null, cid, room, lastDice: null, lastTurn: null };
  const root = box.querySelector('.oe');
  const note = (html, retry = false) => { root.innerHTML = `<div class="oe-start oe-pnote"><h2>Øen</h2><div class="sub">${html}</div>${retry ? '<div class="row"><button class="btn go">Forbind igen</button></div>' : ''}</div>`; const b = root.querySelector('.go'); if (b) b.onclick = () => location.reload(); };
  note('Forbinder til bordet …');
  try {
    const Peer = (await import('peerjs')).default;
    const peer = new Peer(peerOpts());
    peer.on('error', (e) => note(e?.type === 'peer-unavailable' ? 'Bordet findes ikke (længere). Scan QR-koden på skærmen igen.' : 'Forbindelsen drillede. Prøv igen – eller scan QR-koden igen.', true));
    peer.on('open', () => {
      const conn = peer.connect(room, { reliable: true });
      PHONE.conn = conn;
      conn.on('open', () => conn.send({ t: 'hi', cid }));
      conn.on('data', (msg) => fromHost(msg));
      conn.on('close', () => note('Forbindelsen til bordet blev afbrudt.', true));
    });
  } catch { note('Kunne ikke forbinde. Tjek internettet.', true); }
}
function fromHost(msg) {
  if (!msg || typeof msg !== 'object') return;
  if (msg.t === 'lobby' || msg.t === 'pick') return phoneLobby(msg.seats, msg.t === 'pick');
  if (msg.t === 'kicked') { PHONE.seat = null; return; }
  if (msg.t === 'taken') { const g = M.box.querySelector('.go'); if (g) { g.disabled = false; g.textContent = 'Pladsen er taget – vælg en anden'; } return; }
  if (msg.t === 'closed') { G = null; M.box.querySelector('.oe').innerHTML = '<div class="oe-start oe-pnote"><h2>Øen</h2><div class="sub">Bordet er lukket. Når spillet åbnes igen, kan du scanne QR-koden igen.</div><div class="row"><button class="btn go">Forbind igen</button></div></div>'; M.box.querySelector('.go').onclick = () => location.reload(); return; }
  if (msg.t === 'state') {
    G = msg.g; GEO = null; PHONE.seat = msg.seat; busy = false;
    const d = JSON.stringify(G.dice); if (G.dice && d !== PHONE.lastDice) { ROLLED = Date.now(); GAIN = null; } PHONE.lastDice = d;
    if (G.turn === msg.seat && PHONE.lastTurn !== msg.seat && G.phase !== 'over') { try { navigator.vibrate?.(120); } catch { /* */ } }
    PHONE.lastTurn = G.turn;
    if (G.phase !== 'main') mode = null;
    M.box.querySelectorAll('.oe-sub').forEach((s) => { if (!(G.phase === 'discard' && G.discard.includes(msg.seat))) s.remove(); });
    render();
  }
}
function phoneLobby(seats, running) {
  const root = M.box.querySelector('.oe'), C = CHARS();
  const mineAt = seats.findIndex((s) => s.mine);
  let seat = mineAt >= 0 ? mineAt : seats.findIndex((s) => s.kind === 'phone' && !s.taken), who = seats[seat]?.who || 'jasmina', name = seats[seat]?.name || '';
  if (mineAt >= 0) {
    root.innerHTML = `<div class="oe-start oe-pnote"><h2>Øen</h2><div class="oe-sitting"><img src="${face(who)}" alt=""><div>Du sidder på plads ${seat + 1} som <b>${seats[seat].name}</b>.<br>Venter på, at spillet starter på skærmen …</div></div>
      <div class="oe-pl">${seats.map((s, i) => `<div class="oe-row" style="--pc:${COLORS[i][0]}"><b>${s.kind === 'phone' ? (s.taken ? s.name + ' 📱' : '<i>ledig telefonplads</i>') : s.name + (s.kind === 'ai' ? ' 🤖' : ' 🖥️')}</b></div>`).join('')}</div>
      <div class="row"><button class="btn ghost change">Skift plads eller person</button></div></div>`;
    root.querySelector('.change').onclick = () => { seats[mineAt].mine = false; seats[mineAt].taken = false; phoneLobby(seats.map((s, i) => (i === mineAt ? { ...s, mine: false, taken: false } : s)), running); };
    return;
  }
  const free = seats.map((s, i) => (s.kind === 'phone' && !s.taken ? i : -1)).filter((i) => i >= 0);
  if (!free.length) { root.innerHTML = '<div class="oe-start oe-pnote"><h2>Øen</h2><div class="sub">Alle telefonpladser er taget. Spørg den ved skærmen, om der kan blive en plads til dig.</div></div>'; return; }
  if (!free.includes(seat)) seat = free[0];
  const draw = () => {
    root.innerHTML = `<div class="oe-start oe-pnote"><h2>Øen</h2>
      <div class="sub">${running ? 'Spillet er i gang. Vælg din plads – dine kort venter på dig.' : 'Vælg din plads og din person.'}</div>
      <div class="oe-seats">${free.map((i) => `<button class="oe-seatbtn${i === seat ? ' on' : ''}" data-s="${i}" style="--pc:${COLORS[i][0]}">Plads ${i + 1}${running ? `<br><small>${seats[i].name}</small>` : ''}</button>`).join('')}</div>
      ${running ? '' : `<input class="oe-pname" maxlength="14" placeholder="Dit navn" value="${cleanName(name)}">
      <div class="oe-chars">${C.map(([k, nm]) => `<button class="oe-char${who === k ? ' on' : ''}" data-c="${k}"><img src="${face(k)}" alt=""><span>${nm}</span></button>`).join('')}</div>`}
      <div class="row"><button class="btn go">Sæt dig ➜</button></div></div>`;
    root.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { seat = +b.dataset.s; draw(); });
    root.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { who = b.dataset.c; const nm = C.find((c) => c[0] === who)[1]; const inp = root.querySelector('.oe-pname'); if (inp && (!inp.value || C.some((c) => c[1] === inp.value))) name = nm; else name = inp?.value || nm; draw(); });
    const inp = root.querySelector('.oe-pname'); if (inp) inp.oninput = () => { name = inp.value; };
    root.querySelector('.go').onclick = () => { PHONE.conn?.send({ t: 'sit', seat, who, name: cleanName(name) }); root.querySelector('.go').disabled = true; };
  };
  draw();
}

function rules() {
  const s = sub(`<h3>Regler</h3><div class="oe-rtext">
    <p><b>Mål:</b> ${goal()} point. Bosættelse = 1, by = 2, sejrspoint-kort = 1, længste vej (mindst 5 i træk) = 2, største hær (mindst 3 riddere) = 2.</p>
    <p><b>Start:</b> Alle sætter en bosættelse og en vej, og så baglæns igen. Den anden bosættelse giver én råvare fra hvert felt omkring den.</p>
    <p><b>Din tur:</b> Slå terningerne. Hvert felt med det tal giver råvarer til alle bosættelser (1) og byer (2) ved det – undtagen feltet med røveren. Byg, byt og spil højst ét udviklingskort. Afslut turen.</p>
    <p><b>Bygge:</b> Veje skal hænge sammen med dine egne veje eller huse. Bosættelser skal ligge ved din vej og mindst to sider fra alle andre huse. En by bygges oven på din egen bosættelse.</p>
    <p><b>7:</b> Alle med mere end 7 kort smider halvdelen. Den, der slog, flytter røveren og tager et tilfældigt kort fra en, der bor ved feltet.</p>
    <p><b>Bytte:</b> Banken: 4 ens for 1. Ved en havn: 3:1, eller 2:1 for havnens råvare. Med spillere: hvad I bliver enige om.</p>
    <p><b>Udviklingskort:</b> Ridder (flyt røveren), Sejrspoint, Vejbygning (2 gratis veje), Overflod (2 råvarer), Monopol (tag alle af én råvare). Kort, du har købt i denne tur, kan først spilles næste tur.</p>
    <p><b>Computeren:</b> <a class="oe-howai2">Sådan spiller den</a></p>
    </div><div class="row"><button class="btn ok">Forstået</button></div>`);
  s.$('.ok').onclick = () => s.close();
  s.$('.oe-howai2').onclick = () => { s.close(); howAi(); };
}
function howAi() {
  const s = sub(`<h3>🤖 Sådan spiller computeren</h3><div class="oe-rtext">
    <p><b>Start:</b> Den sætter sine bosættelser på de hjørner med flest prikker under tallene (de tal, der slås oftest), helst ved forskellige råvarer og gerne ved en havn. Vejen peger mod det næste gode hjørne.</p>
    <p><b>Sin tur:</b> Ligger røveren på dens eget land, og har den en ridder, spiller den ridderen før terningerne. Ellers slår den med det samme.</p>
    <p><b>Bygge:</b> Den bygger i denne rækkefølge: først en by (hvis den har en bosættelse at bygge på), så en ny bosættelse (på det bedste ledige hjørne ved sine veje), så en vej – men kun når der ikke er et ledigt hjørne at bygge på. Til sidst køber den ofte et udviklingskort.</p>
    <p><b>Kort:</b> Overflod, monopol og vejbygning bruger den med det samme. Monopol tager den råvare, de andre har mest af.</p>
    <p><b>Bytte:</b> Den bytter kun med banken (og havnene), når den mangler én enkelt råvare til det, den vil bygge – eller to, hvis hånden er fuld. Den foreslår aldrig selv et byt til dig. Foreslår du et byt, siger den ja, når den får flere kort, end den giver – og nogle gange ved lige mange, medmindre du beder om den malm, den sparer op til en by.</p>
    <p><b>Røveren:</b> Den lægger røveren på det felt, der skader de andre mest – flest prikker og flest huse, især hos den, der fører. Aldrig på sit eget land. Den tager et tilfældigt kort.</p>
    <p><b>7'er:</b> Har den over 7 kort, smider den af det, den har mest af.</p>
    <p><b>Ærlig:</b> Den kan ikke se dine kort og snyder ikke med terningerne. Personen, du vælger, er bare ansigtet – de spiller alle på samme måde.</p>
    </div><div class="row"><button class="btn ok">Forstået</button></div>`);
  s.$('.ok').onclick = () => s.close();
}
