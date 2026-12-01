// The metro platforms, train platforms and Hovedbanegården, built from content/transit.js.
// Every stop gets its own look (wall, floor, stairs side, posters) and its name on the wall.
import { STOPS } from './transit.js';
import { TILE } from '../art.js';

const SAY = {
  savnet: 'SAVNET. Maja Lund, 31 år. Sidst set natten til tirsdag d. 1. december i det indre København. Har du set hende? Ring til politiet på 114.',
  podcast: '"KOLDE SPOR – sagerne, alle andre har glemt." En plakat for Majas podcast. Nogen har tegnet et lille hjerte i hjørnet.',
  tivoli: 'Tivoli Jul. "Julen begynder her." Lys, gløgg og en rutsjebane, du helst ikke vil tænke på.',
  concert: 'BLÅ TIME · Vintertour 2026 · Royal Arena. Hen over står der med rødt: UDSOLGT.',
};

// ---------- a metro platform ----------
function metroPlatform(id, s) {
  const L = s.look, W = 22;
  const leftStairs = L.stairs === 'left';
  const sx = leftStairs ? 1 : W - 3; // the escalator up to the street (2 tiles wide)
  const wall = Array(W).fill('W');
  wall[sx] = wall[sx + 1] = 'O';
  wall[10] = 'm'; wall[11] = 'n'; // metro map
  const posterSpots = [3, 12, leftStairs ? 20 : 1].filter((x) => wall[x] === 'W');
  const posterChars = ['1', '2', '3'];
  const posters = {};
  (L.posters || []).forEach((k, i) => { if (posterSpots[i] != null) { wall[posterSpots[i]] = posterChars[i]; posters[posterChars[i]] = k; } });

  const row = (fill) => Array(W).fill(fill);
  const r2 = row('.'); r2[sx] = r2[sx + 1] = 'U';
  const r3 = row('.'); r3[6] = 'h'; r3[15] = 'h'; r3[leftStairs ? 3 : W - 4] = 'k'; r3[leftStairs ? 18 : 3] = 'b';
  const r4 = row('.'); (L.pillars || []).forEach((x) => { r4[x] = 'p'; });
  const r7 = row('G').map((c, x) => (x % 6 === 2 || x % 6 === 3 ? 'D' : c));

  const legend = {
    '#': 'MCEIL', W: `MW_${L.wall}`, O: `MOPEN_${L.wall}`, m: `MMAPL_${L.wall}`, n: `MMAPR_${L.wall}`,
    U: `MESC_${L.floor}`, '.': `MF_${L.floor}`, p: `MPIL_${L.floor}`, h: `MBENCH_${L.floor}`, k: `MCHK_${L.floor}`, b: `MBIN_${L.floor}`,
    '-': `MEDGE_${L.floor}`, G: 'MGLASS', D: 'MGLASS_D', '=': 'MTRACK',
  };
  for (const [ch, k] of Object.entries(posters)) legend[ch] = `MAD_${k}_${L.wall}`;

  const rows = ['#'.repeat(W), wall.join(''), r2.join(''), r3.join(''), r4.join(''), '.'.repeat(W), '-'.repeat(W), r7.join(''), '='.repeat(W), '='.repeat(W)];
  const objects = [
    { id: 'metromap', tiles: [[10, 1], [11, 1]], label: 'Metrokort', travel: true },
    { id: 'stationsign', tiles: [[6, 1], [7, 1], [8, 1], [15, 1], [16, 1], [17, 1]], label: 'Skilt', say: s.about },
    { id: 'checkin', char: 'k', label: 'Rejsekort', say: 'Du holder kortet hen til standeren. Bip. "Checket ind." Det føles stadig som en lille sejr.' },
    { id: 'bench', char: 'h', label: 'Bænk', say: 'En bænk. Nogen har glemt en halvt løst krydsogtværs. 7 vandret: "Spor" (4 bogstaver).' },
    { id: 'bin', char: 'b', label: 'Skraldespand', say: 'En skraldespand. En tom gløggkop ligger øverst.' },
    { id: 'glass', char: 'G', label: 'Perrondøre', say: 'Perrondørene. Bag glasset er tunnelen helt sort. Om lidt kommer der et tog.' },
    { id: 'glass', char: 'D', label: 'Perrondøre' },
    { id: 'pillar', char: 'p', label: 'Søjle', say: 'En glat stensøjle. Kold at røre ved.' },
  ];
  for (const [ch, k] of Object.entries(posters)) objects.push({ id: `poster_${k}`, char: ch, label: k === 'savnet' ? 'Efterlysning' : 'Plakat', say: SAY[k] });

  return {
    name: `${s.name} St.`,
    stop: id,
    areas: {
      platform: {
        name: `M · ${s.name} · ${s.lines.join(' / ')}`,
        legend, rows, underground: true,
        signs: [{ x: 7.5, y: 1.5, text: s.sign }, { x: 16.5, y: 1.5, text: s.sign }],
        train: { tex: 'train_metro', y: 9 * 16 }, // rolls past behind the glass
        spawn: { stairs: { x: sx, y: 3, dir: 'down' }, train: { x: 11, y: 5, dir: 'up' } },
        doors: [{ x: sx, y: 2, w: 2, h: 1, exitOf: id }],
        objects,
      },
    },
  };
}

// ---------- a train platform (outdoors, in the rain) ----------
const BUILDING = {
  brick: { b: 'WALL_brick', n: (x) => (x % 3 ? 'WIND_brick' : 'WINL_brick'), D: 'DOORWAY_brick' },
  stone: { b: 'WALL_stone', n: (x) => (x % 3 ? 'WIND_stone' : 'WINL_stone'), D: 'DOORWAY_stone' },
  grey: { b: 'WALL_grey', n: (x) => (x % 3 ? 'WIND_grey' : 'WINL_grey'), D: 'GLASSDOOR' },
};
function trainPlatform(id, s) {
  const W = 24, B = BUILDING[s.look.wall] || BUILDING.brick, small = s.look.variant === 1;
  const legend = {
    r: 'ROOF', b: B.b, D: B.D, ',': 'TPLAT', A: 'TBOARD', h: 'TBENCH', j: 'TLAMP', P: 'TPOSTER', V: 'TSAVNET',
    e: 'TEDGE', R: 'TRAIL', g: 'GRASS', t: 'TREE', H: 'HEDGE', X: 'TSHELTER', _: 'COBBLE',
  };
  legend.n = (x) => TILE[B.n(x)];
  let rows;
  if (small) { // a little halt: hedge, a shelter and a gap in the hedge to the road
    rows = [
      'tgtgtgtgtgtgtgtgtgtgtgtg',
      'HHHHHHHHHHH_HHHHHHHHHHHH',
      ',,,,,XX,,,,,,,,,,,,,,,,,',
      ',,h,,,,,j,,,,A,,,,j,,,V,',
      ',,,,,,,,,,,,,,,,,,,,,,,,',
      'eeeeeeeeeeeeeeeeeeeeeeee',
      'RRRRRRRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRRRRRRR',
      'gggggggggggggggggggggggg',
      'tgtgtgtgtgtgtgtgtgtgtgtg',
    ];
  } else { // a station building with a door
    rows = [
      'rrrrrrrrrrrrrrrrrrrrrrrr',
      'bnbnbnbnbnbDbnbnbnbnbnbn',
      ',,,,,,,,,,,,,,,,,,,,,,,,',
      ',,h,,,P,j,,,,A,,,,j,,V,h',
      ',,,,,,,,,,,,,,,,,,,,,,,,',
      'eeeeeeeeeeeeeeeeeeeeeeee',
      'RRRRRRRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRRRRRRR',
      'HHHHHHHHHHHHHHHHHHHHHHHH',
      'gtgtgtgtgtgtgtgtgtgtgtgt',
    ];
  }
  return {
    name: `${s.name} St.`,
    stop: id,
    areas: {
      platform: {
        name: `${s.name} Station`,
        outdoor: true, legend, rows,
        glows: ['j'],
        signs: small ? [{ x: 5.5, y: 1.5, text: s.sign, kind: 'train' }] : [{ x: 5.5, y: 1.4, text: s.sign, kind: 'train' }, { x: 17.5, y: 1.4, text: s.sign, kind: 'train' }],
        train: { tex: 'train_dsb', y: 6.5 * 16 + 8 },
        spawn: { stairs: { x: 11, y: 2, dir: 'down' }, train: { x: 11, y: 4, dir: 'up' } },
        doors: [{ x: 11, y: 1, w: 1, h: 1, exitOf: id }],
        objects: [
          { id: 'departures', char: 'A', label: 'Afgangstavle', travel: true },
          { id: 'stationsign', tiles: small ? [[4, 1], [5, 1], [6, 1]] : [[4, 1], [5, 1], [6, 1], [16, 1], [17, 1], [18, 1]], label: 'Skilt', say: s.about },
          { id: 'bench', char: 'h', label: 'Bænk', say: 'En våd bænk på perronen.' },
          { id: 'poster', char: 'P', label: 'Plakat', say: 'DSB: "Tag toget hjem til jul." Nogen har skrevet "hvis det kører" nedenunder.' },
          { id: 'poster_savnet', char: 'V', label: 'Efterlysning', say: SAY.savnet },
          { id: 'shelter', char: 'X', label: 'Læskur', say: 'Et læskur. Ét af glasfagene er knust og erstattet af en plade krydsfiner.' },
        ],
      },
    },
  };
}

// ---------- Hovedbanegården: the hall above the metro ----------
function hall() {
  return {
    name: 'Hovedbanegården',
    stop: 't_kbh',
    areas: {
      hall: {
        name: 'Hovedbanegården · Banegårdshallen',
        legend: {
          '#': 'IWALL_TOP', W: 'HALLW', w: 'HALLW2', L: 'BIGBOARD_L', M: 'BIGBOARD_M', R: 'BIGBOARD_R', '.': 'HALLF',
          k: 'H7_L', K: 'H7_R', h: 'HBENCH', T: 'HXT', X: 'HXB', '+': 'MDOWN_H', E: 'EXIT',
        },
        rows: [
          '########################',
          'wWwWwwwwwLMRwwwwwWwWwWww',
          'wkK....................w',
          'w......................w',
          'w..hh.......h......hh..w',
          'w...............T......w',
          'w...............X......w',
          'w..hh..............hh..w',
          'w......................w',
          'w..........++..........w',
          'w......................w',
          'wwwwEEwwwwwwwwwwwwwEEwww',
        ],
        signs: [{ x: 4.5, y: 1.5, text: 'KØBENHAVN H', kind: 'train' }, { x: 18.5, y: 1.5, text: 'KØBENHAVN H', kind: 'train' }],
        spawn: { metro: { x: 11, y: 10, dir: 'up' }, train: { x: 10, y: 3, dir: 'down' } },
        doors: [{ x: 11, y: 9, w: 2, h: 1, place: 'm_kbh', area: 'platform', at: 'stairs' }],
        objects: [
          { id: 'departures', char: 'L', label: 'Afgangstavlen', travel: true },
          { id: 'departures', char: 'M', label: 'Afgangstavlen' },
          { id: 'departures', char: 'R', label: 'Afgangstavlen' },
          { id: 'seven', char: 'k', label: '7-Eleven', say: '7-Eleven. Du køber en kanelsnegl. Det er efterforskning. Man skal holde blodsukkeret oppe.' },
          { id: 'seven', char: 'K', label: '7-Eleven' },
          { id: 'tree', char: 'T', label: 'Juletræ', say: 'Hovedbanegårdens store juletræ. Under det står en kuffert, ingen holder øje med. En vagt holder allerede øje med den.' },
          { id: 'tree', char: 'X', label: 'Juletræ' },
          { id: 'bench', char: 'h', label: 'Bænk', say: 'En bænk. En mand sover med hovedet på en sportstaske og en nissehue over øjnene.' },
          { id: 'exit', char: 'E', label: 'Udgang', say: 'Udgangen til Vesterbrogade. Sagen kører med metro og tog – du skal ikke derud i aften.' },
        ],
      },
    },
  };
}

export const STATION_PLACES = Object.fromEntries(Object.entries(STOPS).map(([id, s]) => [id,
  s.kind === 'metro' ? metroPlatform(id, s) : s.kind === 'hall' ? hall() : trainPlatform(id, s)]));
