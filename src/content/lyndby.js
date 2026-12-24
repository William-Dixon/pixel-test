// ✏️ KIRKE HYLLINGE / LYNDBY (day 24): the church, Smedegårdsvej in the dark, matr. 14ø, and what is under it.
//   outside   Kirke Hyllinge Kirke, where Krogh gathers everyone (06:15)
//   vejen     Smedegårdsvej, laid out from the real map (lyndbygeo.js): road, side roads, plots, houses – all empty in winter
//   grunden   the bend by the fjord and Birthe Holst's plot, matr. 14ø: the red summer house, the annex, the Volvo, the jetty, the ice
//   anneks    where Maja was · hus the summer house · bunker the old listening post under it (1943)
//   bryllup   the church again, half a year later
// The story is in content/day24.js, the puzzles in day24games.js, the pictures in lyndart.js.
import { state } from '../state.js';
import { PLOTS, HOUSES, roadDist, roadY, coastX, pairs, hash } from './lyndbygeo.js';
import { lyndDecor } from './lyndart.js';

const F = (k) => !!(state.solved[24] || state.flags[`d24_${k}`]);

// ---------- pieces of the real map as tiles ----------
// '.' snow  = road  , beach  ~ fjord  H hedge  T tree  f stone wall/fence  R roof  B red planks  b/n brick wall, window  g/w grey wall, window
function land(v) {
  const g = [];
  for (let ty = 0; ty < v.h; ty++) {
    const row = [];
    for (let tx = 0; tx < v.w; tx++) {
      const x = v.x + (tx + 0.5) * v.u, y = v.y + (ty + 0.5) * v.u, cx = coastX(y);
      row.push(x < cx ? '~' : x < cx + 9 ? ',' : roadDist(x, y) < v.road ? '=' : '.');
    }
    g.push(row);
  }
  const at = (x, y) => [Math.floor((x - v.x) / v.u), Math.floor((y - v.y) / v.u)];
  const hole = (x, y) => (v.gaps || []).some(([a, b, r]) => Math.hypot(x - a, y - b) < r);
  for (const p of PLOTS) {
    const q = pairs(p.p);
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (v.u * 0.4));
      for (let k = 0; k <= n; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / n, y = a[1] + ((b[1] - a[1]) * k) / n, [tx, ty] = at(x, y);
        if (g[ty]?.[tx] === '.' && !hole(x, y)) g[ty][tx] = 'H';
      }
    });
  }
  // every house: the box around its real footprint
  HOUSES.forEach((h, i) => {
    const xs = h.filter((_, k) => k % 2 === 0), ys = h.filter((_, k) => k % 2);
    const [x0, y0] = at(Math.min(...xs), Math.min(...ys)), w = Math.max(2, Math.round((Math.max(...xs) - Math.min(...xs)) / v.u)), hh = Math.max(2, Math.round((Math.max(...ys) - Math.min(...ys)) / v.u));
    if (v.skip?.(x0, y0, w, hh, Math.min(...xs), Math.min(...ys))) return;
    box(g, x0, y0, w, hh, i % 3 === 1 ? 'g' : 'b');
  });
  return g;
}
function box(g, x0, y0, w, h, wall, walls = 1) {
  const win = { b: 'n', g: 'w', B: 'W' }[wall];
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    if (g[y]?.[x] === undefined || g[y][x] === '=') continue;
    g[y][x] = y < y0 + h - walls ? 'R' : (x - x0) % 2 === 1 && x < x0 + w - 1 ? win : wall;
  }
}
const put = (g, x, y, s) => [...s].forEach((c, i) => { if (g[y]?.[x + i] !== undefined) g[y][x + i] = c; });

const LAND = {
  '.': 'SNOW', '=': 'SNOWPATH', p: 'SNOWPATH', ',': 'SAND', '~': 'WATER', J: 'JETTY', H: 'SHEDGE', T: 'STREE', f: 'FENCE', R: 'SROOF', j: 'SLAMP',
  B: 'BARN', W: 'BARN_W', D: 'BARN_D', b: 'WALL_brick', n: 'WIND_brick', g: 'WALL_grey', w: 'WIND_grey', d: 'DOOR_brick', C: 'CPORT', '[': 'GCAR_L', ']': 'GCAR_R', x: 'MAILBOX', h: 'BENCH', G: 'D9' };
delete LAND.G;

// ----- Smedegårdsvej -----
export const V = { x: 318, y: 128, w: 108, h: 34, u: 5, road: 7.4,
  gaps: [[354, 199, 9], [425, 194, 9], [556, 184, 9], [622, 179, 9], [742, 169, 9], [838, 160, 9], // driveways
    [400, 226, 8], [593, 228, 8], [797, 186, 8], [472, 226, 8], [489, 226, 8], [677, 214, 9], [695, 214, 9], [483, 262, 0]] };
export const vx = (x) => (x - V.x) / V.u; // map units → tiles
export const vy = (y) => (y - V.y) / V.u;
const vejen = land(V);
for (let tx = 0; tx < V.w; tx++) { // the old stone wall along the field north of the road, and trees on the verge
  const ty = Math.floor(vy(Math.min(roadY(V.x + (tx + 0.5) * V.u), 200) - 17));
  if (vejen[ty]) { vejen[ty][tx] = 'f'; for (let y = 0; y < ty; y++) if (hash(tx * 3, y * 5) > 0.93) vejen[y][tx] = 'T'; }
  if (tx % 7 === 3 && vejen[ty + 1]?.[tx] === '.') vejen[ty + 1][tx] = 'T';
}
for (const [x, y] of [[41, 17], [36, 22], [58, 20], [67, 19], [81, 18], [92, 20], [97, 14], [12, 18], [22, 24], [47, 25], [86, 27], [101, 22], [52, 30], [27, 29]]) if (vejen[y][x] === '.') vejen[y][x] = 'T';
for (let x = 0; x < V.w; x++) { vejen[V.h - 1][x] = 'H'; }
const WEST = Math.round(vy(198)), EAST = Math.round(vy(roadY(V.x + V.w * V.u - 4)));

// ----- matr. 14ø -----
export const L = { x: 190, y: 184, w: 57, h: 32, u: 2.6, road: 6.6, gaps: [[289, 254, 6], [257, 241, 5]],
  skip: (_x, _y, _w, _h, x, y) => x > 262 && x < 264 && y < 218 };
const grund = land(L);
box(grund, 28, 13, 12, 8, 'B', 2);                         // the summer house (rectangular, red, real position)
put(grund, 28, 19, 'BBBBBBBBBBBB'); put(grund, 28, 20, 'BWBWBDBWBWBB');
box(grund, 33, 24, 5, 3, 'B'); put(grund, 33, 26, 'BBDWB'); // the annex
put(grund, 27, 24, 'CCC'); put(grund, 27, 25, '.[]');       // the carport and the Volvo
for (let x = 4; x < 13; x++) { grund[22][x] = 'J'; grund[23][x] = 'J'; }
for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (grund[y][x] === '.' && y < 4 && hash(x * 7, y * 11) > 0.9) grund[y][x] = 'T';
for (const [x, y] of [[36, 9], [30, 10], [27, 15], [45, 25], [51, 14], [54, 20], [49, 28], [19, 8], [18, 16], [19, 27], [21, 12], [31, 28]]) if (grund[y]?.[x] === '.') grund[y][x] = 'T';
for (let x = 13; x < 34; x++) if ('.,H'.includes(grund[22][x])) grund[22][x] = 'p'; // paths: jetty – house – annex – gate
put(grund, 33, 21, 'p'); for (let x = 33; x < 40; x++) { if ('.H'.includes(grund[27][x])) grund[27][x] = 'p'; if ('.H'.includes(grund[22][x])) grund[22][x] = 'p'; }
for (const y of [23, 24, 25, 26]) if (grund[y][39] !== '=') grund[y][39] = 'p';
for (let x = 0; x < L.w; x++) if (grund[L.h - 1][x] !== '~') grund[L.h - 1][x] = 'H';
const topRoad = grund.findIndex((r) => r[L.w - 1] === '='), topLen = grund.filter((r) => r[L.w - 1] === '=').length;

// ----- the church (winter and summer use the same rows) -----
const CHURCH = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T..T....KKKKKKKKKKKKKKKKK....T...T',
  'T.......KKKKKKKKKKKKKKKKK........T',
  'T.......KKKKKKKKKKKKKKKKK........T',
  'T.T.....KKKKKKKKKKKKKKKKK......T.T',
  'T.......KKKKKKKKKKKKKKKKK........T',
  'T..............pp................T',
  'T..............pp................T',
  'T..............pp................T',
  'ffffffffffffff.pp.ffffffffffffffff',
  'pppppppppppppppppppppppppppppppppp',
  'pppppppppppppppppppppppppppppppppp',
  'pppppppppppppppppppppppppppppppppp',
  'T.....[]..........{}......()....pp',
  'T............................j..pp',
  'T..j.............................T',
  'T....T.........T..........T......T',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];
const KIRKE = { ...LAND, K: 'WALL_stone', '[': 'PCAR_L', ']': 'PCAR_R', '{': 'RCAR_L', '}': 'RCAR_R', '(': 'BCAR_L', ')': 'BCAR_R' };
const FEST = { ...KIRKE, '.': 'GRASS', p: 'COBBLE', T: 'TREE', H: 'HEDGE' };

const ROOM = {
  '#': 'IWALL_TOP', W: 'IWALL', w: 'IWINDOW', ',': 'WOOD', g: 'F_COUNTER', '~': 'F_COUNTER_SINK', G: 'F_STOVE', F: 'F_FRIDGE', K: 'F_DRESSER', O: 'F_SHELF', P: 'F_DRESSER',
  t: 'F_TABLE', '^': 'F_CHAIR_N', v: 'F_CHAIR_S', h: 'F_CHAIR', R: 'F_RUG', l: 'F_NIGHT', 1: 'F_BED_T', 2: 'F_BED_B', Q: 'F_WARDROBE', D: 'F_DESK', S: 'F_SOFA', B: 'BOXES', E: 'EXIT_W', c: 'F_COATS',
};
const BUNK = { '#': 'TUNW', W: 'CWALL', '.': 'CONC', x: 'CWALL', X: 'CWALL', L: 'BEXIT' }; // (painted over in lyndart.js)

const strs = (g) => g.map((r) => r.join(''));
export const KIRKEHYLLINGE = {
  name: 'Kirke Hyllinge',
  areas: {
    outside: {
      name: 'Kirke Hyllinge Kirke · kl. 06:15', outdoor: true, weather: 'snow', music: 'lyndby', legend: KIRKE, rows: CHURCH, decorate: lyndDecor,
      spawn: { start: { x: 2, y: 11, dir: 'right' }, bil: { x: 12, y: 12, dir: 'right' }, vej: { x: 31, y: 11, dir: 'left' } },
      doors: [{ x: 0, y: 10, w: 1, h: 3, place: 't_kirkehyllinge', area: 'platform', at: 'stairs' }, { x: 33, y: 10, w: 1, h: 5, to: 'vejen', at: 'start' }],
      glows: ['j'],
      objects: [
        { id: 'k_church', tiles: [[15, 5], [16, 5]], label: 'Kirkedøren' },
        { id: 'k_tower', tiles: [[9, 5], [10, 5], [11, 5]], label: 'Tårnet', say: 'Tårnet er fra 1763. De to gamle tvillingetårne styrtede sammen to år før. Klokken slår ét slag: kvart over seks.' },
        { id: 'k_car', tiles: [[26, 13], [27, 13]], label: 'Kroghs bil' },
        { id: 'k_van', tiles: [[18, 13], [19, 13]], label: 'Kaspers varevogn' },
        { id: 'k_pcar', tiles: [[6, 13], [7, 13]], label: 'Hassans bil', say: 'Hassans patruljevogn. Termokande i kopholderen, vinterdæk og en lille julestjerne på instrumentbrættet. Den skulle alligevel ikke passe sig selv.' },
      ],
    },
    vejen: {
      name: 'Smedegårdsvej · Lyndby', outdoor: true, weather: 'snow', music: 'snigen', legend: LAND, rows: strs(vejen), decorate: lyndDecor, get night() { return 0.6; },
      spawn: { start: { x: 105, y: EAST, dir: 'left' }, cp1: { x: Math.round(vx(612)), y: Math.round(vy(roadY(612))), dir: 'left' }, cp2: { x: Math.round(vx(385)), y: Math.round(vy(roadY(385))), dir: 'left' }, west: { x: 2, y: WEST, dir: 'right' } },
      doors: [{ x: 107, y: EAST - 3, w: 1, h: 7, to: 'outside', at: 'vej' }, { x: 0, y: WEST - 4, w: 1, h: 9, to: 'grunden', at: 'start' }],
      objects: [],
    },
    grunden: {
      name: 'Matr. 14ø · Smedegårdsvej', outdoor: true, weather: 'snow', get music() { return F('anholdt') ? 'solopgang' : 'lyndby'; }, legend: LAND, rows: strs(grund), decorate: lyndDecor,
      get night() { return F('anholdt') ? 0 : F('anklag') ? 0.34 : 0.52; }, get nightColor() { return F('anholdt') ? 0x6a3a5a : 0x0a1030; },
      spawn: { start: { x: L.w - 3, y: topRoad + (topLen >> 1), dir: 'left' }, hus: { x: 33, y: 21, dir: 'down' }, anneks: { x: 35, y: 27, dir: 'down' }, bro: { x: 8, y: 22, dir: 'left' } },
      doors: [
        { x: L.w - 1, y: topRoad - 1, w: 1, h: topLen + 2, to: 'vejen', at: 'west' },
        { x: 33, y: 20, w: 1, h: 1, to: 'hus', at: 'door' }, { x: 35, y: 26, w: 1, h: 1, to: 'anneks', at: 'door' },
      ],
      objects: [
        { id: 'l_annex', tiles: [[35, 26]], label: 'Annekset' }, { id: 'l_house', tiles: [[33, 20]], label: 'Sommerhuset' },
        { id: 'l_annexw', tiles: [[36, 26]], label: 'Annekset, vinduet' },
        { id: 'l_car', tiles: [[28, 25], [29, 25]], label: 'Den grå Volvo' },
        { id: 'l_win', tiles: [[29, 20], [31, 20], [35, 20], [37, 20]], label: 'Vindue' },
        { id: 'l_flag', tiles: [[26, 18]], label: 'Flagstangen' },
        { id: 'l_tracks', tiles: [[18, 22], [19, 22], [20, 22]], label: 'Fodspor i sneen' },
        { id: 'l_feeder', tiles: [[24, 20]], label: 'Foderbrættet' },
        { id: 'l_jetty', tiles: [[4, 22], [4, 23], [5, 22]], label: 'Enden af bådebroen' },
      ],
    },
    anneks: {
      name: 'Annekset', music: 'lyndby', amb: 'inside', legend: ROOM, decorate: lyndDecor,
      rows: ['##########', '#WWWWWwWW#', '#1,,,,tl,#', '#2,,,,h,,#', '#,,,RR,,O#', '#B,,RR,,O#', '#,,,,,,,,#', '####E#####'],
      spawn: { door: { x: 4, y: 6, dir: 'up' } }, doors: [{ x: 4, y: 7, w: 1, h: 1, to: 'grunden', at: 'anneks' }],
      objects: [
        { id: 'a_bed', tiles: [[1, 2], [1, 3]], label: 'Sengen' }, { id: 'a_wall', tiles: [[2, 1], [3, 1], [4, 1]], label: 'Væggen' }, { id: 'a_win', char: 'w', label: 'Vinduet' },
        { id: 'a_table', char: 't', label: 'Bordet' }, { id: 'a_radio', char: 'l', label: 'Radioen' }, { id: 'a_shelf', char: 'O', label: 'Hylden' }, { id: 'a_box', char: 'B', label: 'Kassen' },
      ],
    },
    hus: {
      name: 'Birthes sommerhus', get music() { return F('slam') ? 'snigen' : 'lyndby'; }, amb: 'inside', legend: ROOM, decorate: lyndDecor,
      rows: [
        '####################', '#WWwWWwWWW#WWWwWWWW#', '#O,,,,,,,P#g~gGF,,K#', '#,,,^^,,,,#,,,,,,,,#', '#,,,tt,,,,,,,,,,,,,#', '#,,,vv,,,,#,,,,,,,,#',
        '#h,,,,,,,,#####,####', '#,,,RRR,,,#WWWW,WWW#', '#l,,RRR,,,#,,,,,,1,#', '#,,,,,,,,,#,,,,,,2,#', '#c,,,,,,,,#Q,,,,,,D#', '#####E##############',
      ],
      spawn: { door: { x: 5, y: 10, dir: 'up' }, lem: { x: 5, y: 9, dir: 'up' } }, doors: [{ x: 5, y: 11, w: 1, h: 1, to: 'grunden', at: 'hus' }],
      objects: [
        { id: 'h_table', tiles: [[4, 4], [5, 4]], label: 'Bordet er dækket' }, { id: 'h_stove', char: 'P', label: 'Brændeovnen' }, { id: 'h_win', tiles: [[3, 1], [6, 1]], label: 'Vinduet mod fjorden' },
        { id: 'h_chair', char: 'h', label: 'Lænestolen ved vinduet' }, { id: 'h_shelf', char: 'O', label: 'Bogreolen' }, { id: 'h_clock', tiles: [[8, 1]], label: 'Bornholmeruret' }, { id: 'h_photo', tiles: [[4, 1], [5, 1]], label: 'Bryllupsbilledet' },
        { id: 'h_rug', tiles: [[4, 7], [5, 7], [6, 7], [4, 8], [5, 8], [6, 8]], label: 'Gulvtæppet' }, { id: 'h_coats', char: 'c', label: 'Knagerækken' }, { id: 'h_night', char: 'l', label: 'Lampen' },
        { id: 'h_recipe', char: 'K', label: 'Birthes opskriftskasse' }, { id: 'h_kitchen', tiles: [[11, 2], [12, 2], [13, 2], [14, 2]], label: 'Køkkenet' }, { id: 'h_fridge', char: 'F', label: 'Køleskabet' },
        { id: 'h_embroid', tiles: [[12, 7], [13, 7]], label: 'Broderiet over sengen' }, { id: 'h_bed', tiles: [[17, 8], [17, 9]], label: 'Sengen' }, { id: 'h_ward', char: 'Q', label: 'Klædeskabet' }, { id: 'h_desk', char: 'D', label: 'Birthes skrivebord' },
      ],
    },
    // A real listening post, four rooms in a row: the store under the hatch → the listening room → the bunks → the corridor back west to the iron door
    bunker: {
      name: 'Lytteposten under huset', music: 'snigen', amb: 'none', dark: 0.3, legend: BUNK, decorate: lyndDecor,
      rows: [
        '############################',
        '#WWWWWW#WWWWWWWWWWWW#WWWWWW#',
        '#L..xxx#.xxxxxx..xx.#xxxx.x#',
        '#......#....x....xx.#x....x#',
        '#..........................#',
        '#..........................#',
        '#xx....#..xxx.......#xx....#',
        '#######################..###',
        '#WWWWWWWWWWWWWWWWWWWWWW..WW#',
        '#....#xx......x........x...#',
        '#x...X.....................#',
        '#xx..#....xx.....xx.......x#',
        '############################',
      ],
      lights: [[4, 1.9, 0xffd890, 1.1], [13.5, 2, 0xffb870, 1.5], [23.5, 1.9, 0xffb870, 1], [20, 8.9, 0xff8a5a, 1], [9.5, 8.9, 0xff8a5a, 1]],
      spawn: { stige: { x: 1, y: 3, dir: 'down' }, doer: { x: 9, y: 10, dir: 'left' } },
      doors: [{ x: 1, y: 2, w: 1, h: 1, to: 'hus', at: 'lem' }],
      objects: [
        { id: 'b_pas', tiles: [[23, 7], [24, 7]], label: 'Væggen' },
        { id: 'b_ladder', tiles: [[1, 2]], label: 'Stigen op' }, { id: 'b_door', tiles: [[5, 10]], label: 'Jerndøren' },
        { id: 'b_potato', tiles: [[4, 2], [5, 2], [6, 2]], label: 'Birthes syltetøj' }, { id: 'b_crate', tiles: [[1, 6], [2, 6]], label: 'Kartoffelkasserne' },
        { id: 'b_radio', tiles: [[9, 2], [10, 2], [11, 2], [12, 3], [12, 2]], label: 'Radiobordet' }, { id: 'b_plot', tiles: [[13, 2], [14, 2]], label: 'Kortet på væggen' }, { id: 'b_horn', tiles: [[17, 2], [18, 2], [17, 3], [18, 3]], label: 'Lyttetragten' }, { id: 'b_table', tiles: [[10, 6], [11, 6], [12, 6]], label: 'Det lange bord' },
        { id: 'b_bunk', tiles: [[21, 2], [21, 3], [26, 2], [26, 3]], label: 'Køjesengene' }, { id: 'b_locker', tiles: [[22, 2], [23, 2], [24, 2]], label: 'Skabene' }, { id: 'b_stove', tiles: [[21, 6], [22, 6]], label: 'Den lille ovn' },
        { id: 'b_gen', tiles: [[17, 11], [18, 11]], label: 'Generatoren' }, { id: 'b_barrel', tiles: [[10, 11], [11, 11]], label: 'Tønderne' }, { id: 'b_bench', tiles: [[6, 9], [7, 9]], label: 'Tæpperne på bænken' },
      ],
    },
    bryllup: {
      name: 'Kirke Hyllinge Kirke · en lørdag i juni', outdoor: true, noSnowCover: true, night: 0, weather: 'none', music: 'bryllup', amb: 'none', legend: FEST, decorate: lyndDecor,
      rows: CHURCH.map((r, y) => (y === 13 ? 'T..............pp................T' : y === 14 || y === 12 ? 'T..............pp................T' : y === 10 || y === 11 ? 'T.............pppp...............T' : y === 9 ? 'ffffffffffff......ffffffffffffffff'.replace(/f/g, 'f') : r.replace(/[jx]/g, '.'))),
      spawn: { start: { x: 15, y: 14, dir: 'up' } }, doors: [], objects: [{ id: 'w_cake', tiles: [[26, 13], [27, 13]], label: 'Kagebordet' }, { id: 'w_door', tiles: [[15, 5], [16, 5]], label: 'Kirkedøren' }, { id: 'w_dj', tiles: [[4, 13], [5, 13]], label: 'Musikken' }, { id: 'w_book', tiles: [[22, 13]], label: 'Gæstebogen' }],
    },
  },
};
