// Destinations. Each place is a small closed-off map: you arrive outside and can
// walk into the building. There is no open world – you travel between places
// from the map screen.
//
// Each area is drawn with one character per tile (see the legends below).
// - spawn: where the player appears. 'start' = arriving at the place, 'door' = coming through a door.
// - doors: walking onto these tiles takes you to another area.
// - objects: things you can inspect with [E]. Give either `char` (every tile with that
//   character) or `tiles` ([[x, y], ...]). `say` is the default text; the day's script
//   (e.g. day1.js) can override it.
import { TILE } from '../art.js';
import { flag } from '../state.js';
import { SANDBY } from './sandby.js';
import { SNEJBJERG } from './snejbjerg.js';
import { GLOSTRUP } from './glostrup.js';
import { KIRKEHYLLINGE } from './lyndby.js';
import { STATION_PLACES } from './stations.js';
import { campusDecor } from './campusart.js';
import { pgDecor } from './pgart.js';

const lit = (k) => (x, y) => TILE[`${((x * 7 + y * 13) % 5) < 3 ? 'WINL' : 'WIND'}_${k}`];

// ---------- legend for outdoor areas ----------
const OUT = {
  r: 'ROOF', R: 'ROOF_FLAT', b: 'WALL_brick', n: lit('brick'), d: 'DOOR_brick',
  S: 'WALL_stone', L: lit('stone'), '[': 'ENTRANCE_L', ']': 'ENTRANCE_R', P: 'SIGN_L', Q: 'SIGN_R',
  _: 'STEPS', '.': 'COBBLE', ',': 'SIDEWALK', j: 'LAMP', i: 'LAMP_C', '=': 'RAIL', '~': 'ROAD', '-': 'ROAD_H',
  o: 'BOLLARD', C: 'CAR_L', c: 'CAR_R', X: 'TAXI_L', x: 'TAXI_R', k: 'BIKERACK', h: 'BENCH',
  T: 'TREE_C', t: 'TREE', g: 'GRASS', H: 'HEDGE',
  D: 'DOORWAY_brick', Z: 'TAPE', z: 'TAPE_S', m: 'BIN',
  U: 'PCAR_L', u: 'PCAR_R', V: 'RCAR_L', v: 'RCAR_R', W: 'BCAR_L', w: 'BCAR_R', Y: 'GCAR_L', y: 'GCAR_R',
  M: 'METRO', '+': 'MDOWN', F: 'XTREE_T', J: 'XTREE_B', '<': 'SIGNPOST_L',
};

// ---------- legend for indoor areas ----------
const IN = {
  '#': 'IWALL_TOP', W: 'IWALL', w: 'IWINDOW', B: 'BOARD', '.': 'FLOOR', ',': 'WOOD', c: 'CARPET',
  D: 'DESK', P: 'DESK_PC', K: 'CABINET', p: 'PLANT', M: 'COFFEE', E: 'EXIT',
  I: 'CASEBOARD', L: 'ADVENT', T: 'XTREE_IN',
};

// ---------- legend for a home (wooden floors, furniture) ----------
const HOME = {
  '#': 'IWALL_TOP', W: 'IWALL', w: 'IWINDOW', ',': 'WOOD', '.': 'FLOOR', E: 'EXIT_W',
  O: 'F_SHELF', V: 'F_TV', R: 'F_RUG', S: 'F_SOFA', D: 'F_DESK', p: 'F_PLANT', K: 'F_DRESSER',
  F: 'F_FRIDGE', G: 'F_STOVE', g: 'F_COUNTER', t: 'F_TABLE', h: 'F_CHAIR', L: 'F_CAL',
  A: 'F_WARDROBE', N: 'F_NIGHT', Y: 'F_BED_T', y: 'F_BED_B', Q: 'F_COATS',
};

// ---------- the player's own flat (the prologue) ----------
const HJEM = {
  // ✏️ L: the dartboard on the living-room wall (was the calendar) – content/homedarts.js
  ...HOME, L: 'F_DART', k: 'F_POSTER', b: 'F_BASKET', '.': 'FLOOR', X: 'F_XTREE_T', x: 'F_XTREE_B', _: 'STEPS',
  '1': 'F_BEDD_TL', '2': 'F_BEDD_TR', '3': 'F_BEDD_BL', '4': 'F_BEDD_BR', // green double bed
  '5': 'F_CLOSET3_L', '6': 'F_CLOSET3_M', '7': 'F_CLOSET3_R',             // 3-wide closet
  e: 'F_COUNTER_ESP', '~': 'F_COUNTER_SINK',                              // espresso machine, kitchen sink
  o: 'F_RTABLE', t: 'F_STABLE_L', u: 'F_STABLE_R', '^': 'F_CHAIR_N', v: 'F_CHAIR_S', '<': 'F_CHAIR_W', '>': 'F_CHAIR_E', // round table + chairs
  '{': 'F_TV_L', '}': 'F_TV_R', s: 'F_SOFA_U', '(': 'F_CHAISE_T', ')': 'F_CHAISE_B',       // wide TV, green sofa + chaise longue
  // (t/u: the white coffee table in front of the sofa – the phone lies on it)
  T: 'F_TOILET', '%': 'F_TOILET_R', U: 'F_SINK', '|': 'IWIN_SIDE',                         // toilet, sink, side windows
};

// ---------- legend for H.C. Andersens Boulevard (day 3) ----------
const POL = { ...OUT, '+': 'MDOWN_C', '{': 'PG_GATE_L', '}': 'PG_GATE_R' };
// ✏️ day 18: Rundgården – 44 m across, 44 pairs of columns carrying the offices, floor of Faxe limestone.
// '.' the open courtyard, ':' under the colonnade, 'o' the ring of columns (drawn by pgart.js), F = the inner facade,
// K = the basement door ("Teknisk Efterforskning"), E = the stairs down to Polititorvet, X = the Christmas tree, s = snow
const PGG = { '#': 'PG_ROOF', F: 'PG_FACE', '.': 'PG_FLOOR', ':': 'PG_ARC', o: 'PG_RING', K: 'PG_KDOOR', E: 'PG_EXIT', X: 'PG_TREE', s: 'SNOWPILE' };
// Kasper's lab in the basement
const LAB = {
  '#': 'IWALL_TOP', W: 'LAB_WALL', '.': 'LAB_FLOOR', U: 'LAB_STAIRS', B: 'LAB_BOARD', k: 'LAB_CLOCK', p: 'LAB_POSTER', V: 'LAB_RACK_T', v: 'LAB_RACK', g: 'LAB_GAP',
  D: 'LAB_DESK', C: 'LAB_PC', A: 'LAB_MIX', R: 'LAB_REEL', L: 'LAB_LOCKER', x: 'LAB_COFFEE', T: 'LAB_TREE', h: 'LAB_SOFA', t: 'LAB_TABLE', b: 'LAB_BOXES',
};
// ✏️ day 22: Politiets personalearkiv in the basement under Rundgården (the old personnel cards, rosters and badge numbers)
const PARKIV = { ...IN, '.': 'FLOOR', ':': 'CONC', W: 'CWALL', Q: 'KARTOTEK', l: 'ARKLAMP', s: 'ARKREOL_T', f: 'ARKREOL', U: 'LAB_STAIRS', D: 'DESK' };
// ✏️ day 23: Stabsrummet on the 3rd floor – a screen wall, a long table, a glass wall to the corridor
const STAB = { ...IN, G: 'GLASSWALL', t: 'ITABLE', V: 'MONWALL' };
const BLVD = { ...OUT, '+': 'MDOWN', D: 'DOORWAY_stone', '%': 'BUSLANE', '&': 'BUSLANE_TXT', p: 'PV_L', q: 'PV_R', M: 'METRO' };

// ---------- legend for a rooftop terrace ----------
const ROOFTOP = {
  '.': 'DECK', ',': 'PUDDLE', '=': 'PARAPET', '|': 'PARAPET_V', k: 'SKYLINE', K: 'SKYLINE_T', T: 'TOWER_T', U: 'TOWER_B',
  b: 'BAR_L', B: 'BAR_R', d: 'DJ_L', D: 'DJ_R', h: 'HEATER', t: 'BISTRO', c: 'BISTRO_CAKE', s: 'RCHAIR', p: 'PLANTER',
  W: 'SHOUSE', N: 'SHOUSE_BANNER', E: 'SDOOR',
};

// ---------- legends for days 4–7 ----------
const NBRO = { ...OUT, '+': 'MDOWN', B: 'BRIDGE', P: 'PILLAR', s: 'STOG', K: 'KIOSK_L', J: 'KIOSK_R', G: lit('grey'), E: 'WALL_grey', D: 'GLASSDOOR', M: 'METRO', u: 'BUSSTOP' };
const CTRL = { ...IN, m: 'MONWALL' };
const RIG = { ...OUT, '+': 'MDOWN', G: lit('grey'), E: 'WALL_grey', X: 'HSIGN_L', Y: 'HSIGN_R', D: 'GLASSDOOR', a: 'AMB_L', A: 'AMB_R' };
const HOSP = {
  '#': 'IWALL_TOP', W: 'HWALL', w: 'HWINDOW', r: 'CARDREADER', '.': 'HFLOOR', Y: 'HBED_T', y: 'HBED_B', C: 'CURTAIN',
  V: 'VEND', D: 'HDESK', K: 'CABINET', p: 'PLANT', E: 'EXIT', M: 'COFFEE',
};
const ARENA = { ...OUT, '+': 'MDOWN', A: 'ARENA', l: 'ARENA_LIT', d: 'ARENA_DOOR', p: 'POSTER', $: 'POSTER2', q: 'ROPE', M: 'METRO' };
const FOYER = {
  '#': 'IWALL_TOP', W: 'FOYERWALL', ',': 'FLOOR', c: 'CARPET', G: 'GARDEROBE', M: 'MERCH', b: 'BAR_L', B: 'BAR_R', p: 'PLANT', E: 'EXIT', D: 'HALLDOOR',
};
// the concert hall (the crowd, the band and the lights are added by concert.js)
// the stands: Z = seats (the left stand faces right, the right stand faces left), S/s = stairs up, g = walkway along the top
const SEAT = (x) => TILE[x < 22 ? 'SEAT_L' : 'SEAT_R'];
const BACKSTAGE = { '#': 'IWALL_TOP', w: 'HALLWALL', M: 'MIRROR', L: 'DOCK', c: 'CONC', K: 'KSOFA', F: 'CATER', B: 'BOXES', E: 'KEXIT' };
const HALL = {
  '#': 'IWALL_TOP', w: 'HALLWALL', Z: SEAT, S: 'STAIRS_L', s: 'STAIRS_R', g: 'GANGWAY', G: 'GATE', L: 'LEDWALL', K: 'SPEAKER', T: 'STAGE', e: 'STAGE_EDGE', p: 'PIT', b: 'BARRIER',
  '.': 'HALLFLOOR', X: 'FOH', r: 'BAR_L', R: 'BAR_R', E: 'HEXIT', J: 'RIG', j: 'RIG_LAMPS', C: 'BACKSTAGE',
};
const LV = { ...OUT, _: 'KSTEPS' };
const KAELDER = {
  '#': 'IWALL_TOP', W: 'CWALL', F: 'FOAM', R: 'RWALL', X: 'RWALL_X', '.': 'CONC', ',': 'CONC', c: 'CARPET',
  D: 'KDESK', S: 'KSOFA', B: 'BOXES', E: 'KEXIT',
};

// ---------- Næstved (day 8) ----------
const NAESTVED = { ...OUT, A: 'TIMBER', a: 'TIMBER_W', e: 'TIMBER_D', f: 'TIMBER_O', O: 'SCLOCK' };
// day 15: Bodega Kronen, the yard behind it, and Poul Rask's street (Skovbrynet)
const BODEGA = {
  '#': 'IWALL_TOP', W: 'BO_WALL', w: 'BO_WIN', S: 'BO_SHELF', M: 'BO_MIRROR', O: 'BO_DART', o: 'BO_CHALK', Q: 'BO_TV', q: 'BO_TVR',
  '.': 'BO_FLOOR', h: 'BO_CHAIR', t: 'BO_TABLE', u: 'BO_TABLE2', b: 'BO_BAR', B: 'BO_TAPS', A: 'BO_WREATH', P: 'BO_PODIUM',
  J: 'BO_JUKE', X: 'BO_XTREE', E: 'BO_EXIT', D: 'BO_EXIT',
};
const GAARD = { ...OUT, m: 'PAPERBIN', k: 'CRATES', M: 'BIN' };
const SKOV = { ...OUT, C: 'CPORT', p: 'CPOST', c: 'CPAD', T: 'TARP_L', U: 'TARP_R', x: 'MAILBOX', d: 'DOOR_brick', N: 'WIND_brick' };
// day 11: Susanne Kjær's house (Lotte's mother) – the living room and Lotte's room upstairs
const KJAER = { ...HJEM, c: 'CARPET', '_': 'STEPS' };
// day 12: the observation room and the interrogation room upstairs at Næstved Politistation
const FORHOER = { ...IN, G: 'GLASSWALL', t: 'ITABLE', V: 'MONWALL' };
const ARKIV = { ...IN, '.': 'FLOOR', ':': 'CONC', W: 'CWALL', Q: 'KARTOTEK', l: 'ARKLAMP', s: 'ARKREOL_T', f: 'ARKREOL' };


// ---------- Frederiksberg Centret (day 13) ----------
// outside: the centre's glass front on Falkoner Allé, Emil's brother's building, the goods yard and the metro
const FRB = { ...OUT, K: 'FACADE', k: 'FACADE_TOP', D: 'GLASSDOOR', E: 'WALL_grey', G: 'YARDGATE', M: 'METRO', '+': 'MDOWN' };
// inside the centre: Z = solid floor under the big things (tree, tables, stands), drawn as sprites by content/day13.js
const MALL = {
  '#': 'IWALL_TOP', W: 'MWALL', '.': 'MFLOOR', Z: 'MBLOCK', '1': 'SHOP_BOOK', '2': 'SHOP_CLOTH', '3': 'SHOP_TOY',
  g: 'SHOP_GOLD', G: 'SHOP_GOLDDOOR', o: 'SHOP_DOOR', q: 'CAFE_WALL', k: 'CAFE_COUNTER', E: 'MEXIT', P: 'SERVICEDOOR',
};
// the service corridor (left) and Bodil's workshop (right)
const VAERK = { ...IN, Z: 'WBLOCK', V: 'MONWALL' };

// ---------- Søndre Campus (day 17) ----------
// outside building 22 on Karen Blixens Plads: L = the library's lit windows, B = the one with a shelf pressed against the glass
// ✏️ day 17 is drawn after the real Søndre Campus: the buildings and the bicycle hills are big pictures (content/campusart.js);
// the tiles under them are solid. # = building, D = the glass doors of building 22, h = a bicycle hill, c = a lit cave in it,
// b = planted bed, n = long bench, j = lamp, g = the edge of Amager Fælled
const CAMPUS = { ...OUT, '#': 'KU_FACADE', D: 'KU_DOORF', ',': 'KU_PAVE', '.': 'KU_TILE', h: 'KU_HILLBASE', c: 'KU_HILLBASE', b: 'KU_BED', n: 'KU_BENCH2', j: 'KU_LAMP', g: 'KU_FAELLED', k: 'KU_BIKES', M: 'METRO', '+': 'MDOWN', s: 'SNOWPILE', F: 'KU_XTREE_T', J: 'KU_XTREE_B', T: 'KU_TREE' };
const KUFOYER = { '#': 'IWALL_TOP', W: 'KU_FWALL', '|': 'KU_FSIDE', '.': 'KU_FFLOOR', O: 'KU_LOCKER', L: 'KU_LIBDOOR', S: 'KU_STAIRS', K: 'KU_BUST', N: 'KU_NOTICE', V: 'KU_VEND', E: 'KU_FEXIT', h: 'KU_IBENCH', p: 'KU_PLANT' };
// the study library 22.0.11: a/b/c = shelves, r = the windowsill and radiator behind the window shelf (only the dog fits), P = pillar,
// t/u = reading tables, h = chairs, d = the counter, C = the catalogue PC, v = the returns trolley, x = copier, g = the gap behind it,
// Q = the evacuation plan by the door, k = the cat's basket, o = globe, X = a little Christmas tree
const BIB = {
  '#': 'IWALL_TOP', W: 'KU_LWALL', '|': 'KU_LSIDE', w: 'KU_LWIN', '.': 'KU_LFLOOR', a: 'KU_SHELF', b: 'KU_SHELF2', c: 'KU_SHELF3', r: 'KU_SILL', P: 'KU_PILLAR',
  t: 'KU_TABLE', u: 'KU_TABLE2', h: 'KU_CHAIR', d: 'KU_DESK', C: 'KU_DESKPC', v: 'KU_TROLLEY', x: 'KU_COPY', g: 'KU_GAP', Q: 'KU_PLAN', E: 'KU_LEXIT',
  k: 'KU_BASKET', o: 'KU_GLOBE', X: 'KU_XTREE',
};
// ✏️ the shelves in the library today, by DK5 group (content/day17.js uses the same list)
const SHELF_TILES = {
  sh0: [2, 4, 4], sh1: [7, 4, 4], sh2: [2, 7, 4], sh3: [7, 7, 4], sh4: [2, 10, 4], sh5: [7, 10, 4],
  sh6: [20, 6, 4], sh7: [25, 6, 4], sh8: [20, 9, 4], sh9: [20, 3, 6],
};
const shelfTiles = (id) => { const [x, y, w] = SHELF_TILES[id]; return Array.from({ length: w }, (_, i) => [x + i, y]); };

export const PLACES = {
  // ✏️ The player's flat: the prologue starts here. The phone call and the dialogue are in content/intro.js.
  hjem: {
    name: 'Din lejlighed',
    areas: {
      inside: {
        name: 'Din lejlighed · tirsdag d. 1. december · kl. 06:45',
        legend: HJEM,
        // ✏️ Lærkevej 10, drawn from the real floor plan: bedroom + kitchen on the left, living room on the right,
        // the hall (L) down the middle and along the bottom, toilet, back stairs (left) and the stairwell (right).
        rows: [
          '####################',
          '#WWWWWWWW#WWWLkWWWW#',
          '|12N,,567#,^,,,{},X#',
          '|34,,,,,,#<o>,,RR,x#',
          '#######,##,v,,,tu,,|',
          '|e~gGF#,,,,,,,,,,(,|',
          '|,,,,,,,,#p,,bsss),#',
          '##,####,,###########',
          '#WE#WW#,,#WW#WWWWWW#',
          '#__#.U#,,,,Q#....__#',
          '#__#%..,,,,,E....__#',
          '#############EE#####',
        ],
        spawn: {
          start: { x: 4, y: 3, dir: 'left' }, // the prologue: just got out of bed
          door: { x: 14, y: 10, dir: 'up' }, // coming home: in through the street door at the bottom of the stairwell
        },
        doors: [
          // in the prologue both doors stay shut until the phone call is over (then the scene changes by itself)
          { x: 12, y: 10, w: 1, h: 1, beforeProlog: true, block: 'Du kan da ikke gå endnu – du er stadig i nattøj.' },
          { x: 2, y: 7, w: 1, h: 1, beforeProlog: true, block: 'Bagtrappen kan vente. Du er stadig i nattøj.' },
          // ✏️ out to the street: down the stairs in the stairwell (fordør) or down the back stairs (bagdør)
          { x: 17, y: 9, w: 2, h: 2, afterProlog: true, place: 'laerkevej', area: 'outside', at: 'home' },
          { x: 1, y: 9, w: 2, h: 2, afterProlog: true, place: 'laerkevej', area: 'outside', at: 'home' },
          // ✏️ the street door at the bottom of the stairwell → straight out onto Lærkevej
          { x: 13, y: 11, w: 2, h: 1, afterProlog: true, place: 'laerkevej', area: 'outside', at: 'home' },
        ],
        objects: [
          { id: 'phone', tiles: [[15, 4]], label: 'Din telefon' },
          { id: 'coffeetable', tiles: [[16, 4]], label: 'Sofabord', say: 'Det hvide sofabord. En kop te, der for længst er blevet kold.' },
          { id: 'table', tiles: [[11, 3]], label: 'Spisebord', say: 'Det runde spisebord. Fire stole – og én af dem bruges altid som tøjstativ.' },
          { id: 'letter', tiles: [[3, 5]], label: 'Brev fra Rigspolitiet' },
          { id: 'espresso', tiles: [[1, 5]], label: 'Espressomaskine', say: 'Espressomaskinen. Husets vigtigste efterforskningsredskab.' },
          { id: 'kitchensink', tiles: [[2, 5]], label: 'Køkkenvask', say: 'Køkkenvasken. En enkelt kop med kaffegrums venter tålmodigt på opvasken.' },
          { id: 'stove', tiles: [[4, 5]], label: 'Komfur', say: 'Kaffen er ikke engang sat over endnu.' },
          { id: 'fridge', tiles: [[5, 5]], label: 'Køleskab' },
          { id: 'xtree', tiles: [[18, 2], [18, 3]], label: 'Juletræ' }, // ✏️ one ornament per solved day: content/intro.js
          { id: 'basket', tiles: [[13, 6]], label: 'Hundekurv' },
          { id: 'coats', tiles: [[11, 9]], label: 'Knagerække' },
          { id: 'fordor', tiles: [[12, 10]], label: 'Fordør', say: 'Fordøren ud til opgangen. Gadedøren derude fører ud på Lærkevej.' },
          { id: 'gadedor', tiles: [[13, 11], [14, 11]], label: 'Gadedør · ud på Lærkevej', say: 'Gadedøren. Lærkevej venter derude.' },
          { id: 'bagdor', tiles: [[2, 8]], label: 'Bagdør', say: 'Bagdøren. Bagtrappen fører ned i gården og ud på Lærkevej.' },
          { id: 'poster', tiles: [[14, 1]], label: 'Plakat', say: 'En plakat fra "Kolde Spor Live" i Vega. Du stod på første række. Maja Lund har signeret den: "Bliv ved med at grave! – Maja".' },
          { id: 'bed', tiles: [[1, 2], [2, 2], [1, 3], [2, 3]], label: 'Seng', say: 'Din seng. Stadig varm. Den kalder på dig.' },
          { id: 'night', tiles: [[3, 2]], label: 'Natbord', say: 'Vækkeuret viser 06:45. Det skulle først have ringet kl. 06:50.' },
          { id: 'wardrobe', tiles: [[6, 2], [7, 2], [8, 2]], label: 'Klædeskab', say: 'Dit pæneste tøj hænger klar til første arbejdsdag.' },
          { id: 'tv', tiles: [[15, 2], [16, 2]], label: 'Fjernsyn', say: 'Fjernsynet er slukket. Nyhederne kan vente til efter kaffen.' },
          { id: 'sofa', tiles: [[14, 6], [16, 6]], label: 'Sofa', say: 'Sofaen. Her har du hørt hvert eneste afsnit af "Kolde Spor". Nogle af dem to gange.' },
          { id: 'chaise', tiles: [[17, 5], [17, 6]], label: 'Chaiselong', say: 'Chaiselongen. Lejlighedens bedste plads – når hunden ikke har taget den.' },
          { id: 'window', tiles: [[0, 2], [0, 3], [0, 5], [0, 6], [19, 4], [19, 5]], label: 'Vindue', say: 'Det er stadig mørkt. Regnen trommer på ruden.' },
          { id: 'dartboard', tiles: [[13, 1]], label: 'Dartskive' }, // ✏️ was the calendar; darts for two: content/homedarts.js
          { id: 'chair', tiles: [[11, 2], [11, 4], [10, 3], [12, 3]], label: 'Stol', say: 'En stol ved det runde spisebord.' },
          { id: 'plant', tiles: [[10, 6]], label: 'Plante', say: 'En potteplante. Den overlever mod alle odds.' },
          { id: 'toilet', tiles: [[4, 10]], label: 'Toilet', say: 'Toilettet. Nogen (ikke dig) har igen glemt at slå brættet ned.' },
          { id: 'bathsink', tiles: [[5, 9]], label: 'Håndvask', say: 'Håndvasken. På spejlet hænger en post-it: "Du kan godt!"' },
        ],
      },
    },
  },
  rigspolitiet: {
    name: 'Rigspolitiet',
    areas: {
      outside: {
        name: 'Politigården · Polititorvet',
        outdoor: true,
        legend: POL,
        rows: [
          'rrrrrRRRRRRRRRRRRRRRRRRRRrrrrr',
          'bnbnbRRRRRRRRRRRRRRRRRRRRbnbnb',
          'bnbnbSLSLSLSLSLLSLSLSLSLSbnbnb',
          'bnbnbSLSLSLSLSPQSLSLSLSLSbnbnb',
          'bnbnbSLSLSLSLS[]SLSLSL{}Sbnbnb',
          'bnbnbkkkk..i..__..i...__kbnbnb',
          'bnbnb....................bnbnb',
          'bndnb.Cc..............Cc.bndnb',
          'tgtgH....................Hgtgt',
          'gtggH...F..h......h......Hggtg',
          'tggtH...J..........M++...Htggt',
          'tgtgHi..................iHgtgt',
          'gtggHo.o.o.o.o..o.o.o.o.oHggtg',
          ',,,,j,,,,,,,,,,,,,,,,,,,,j,,,,',
          '==============================',
          '~~~~~~~~~~~Xx~~~~~~~~~~~~~~~~~',
          '------------------------------',
          '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        ],
        // 'start' = coming up the stairs from Polititorvet metro
        spawn: { start: { x: 20, y: 11, dir: 'down' }, door: { x: 14, y: 5, dir: 'down' }, gaard: { x: 22, y: 6, dir: 'down' } },
        doors: [
          { x: 14, y: 4, w: 2, h: 1, to: 'inside', at: 'door' },
          { x: 22, y: 4, w: 2, h: 1, to: 'gaard', at: 'gate', day: 18, locked: 'En høj jernport ind til Rundgården. På en messingplade: "RUNDGÅRDEN · Efter kl. 17 kun for personale". Den er låst.' },
          { x: 20, y: 10, w: 2, h: 1, place: 'm_polititorvet', area: 'platform', at: 'stairs' },
        ],
        marker: { x: 15, y: 3 }, // the "!" above the entrance sign (between the two door tiles)
        glows: ['i', 'j'],
        objects: [
          { id: 'sign', char: 'P', label: 'Skilt', say: 'POLITI. Politigården fra 1924 – Rigspolitiets hovedkvarter. Bygningen er formet som en firkant med en rund gård i midten.' },
          { id: 'sign', char: 'Q', label: 'Skilt' },
          { id: 'policecar', char: 'C', label: 'Politibil', say: 'En politibil. Den er låst – og det er nok meget godt.' },
          { id: 'policecar', char: 'c', label: 'Politibil' },
          { id: 'bikes', char: 'k', label: 'Cykelstativ', say: 'Et cykelstativ. Halvdelen af cyklerne mangler et hjul. Selv her.' },
          { id: 'bench', char: 'h', label: 'Bænk', say: 'En gennemvåd bænk. Ikke i aften.' },
          { id: 'metro', char: 'M', label: 'Metro', say: 'M – Polititorvet. Trappen ned til metroen. Herfra kommer du ud i hele byen – og til Hovedbanegården, hvor togene går.' },
          { id: 'xmastree', char: 'F', label: 'Juletræ', say: 'Et juletræ på Polititorvet. Nogen fra færdselsafdelingen har hængt en lille politihue i toppen.' },
          { id: 'xmastree', char: 'J', label: 'Juletræ' },
          { id: 'pg_gate', char: '{', label: 'Porten til Rundgården' },
          { id: 'pg_gate', char: '}', label: 'Porten til Rundgården' },
        ],
      },

      // ✏️ day 18: Rundgården, the round courtyard (drawn by content/pgart.js). The basement door leads to Kasper's lab.
      gaard: {
        name: 'Rundgården · Politigården',
        outdoor: true,
        legend: PGG,
        decorate: pgDecor,
        rows: [
          '#########FFFFFFFF#########',
          '########F::::::::F########',
          '######FK::::::::::KF######',
          '#####F:::ooo::ooo:::F#####',
          '#####::ooo......ooo::#####',
          '####F::o..........o::F####',
          '####::oo..........oo::####',
          '####:oo............oo:####',
          '###F:oo............oo:F###',
          '###:::..............:::###',
          '###:::......XX......:::###',
          '###:::..............:::###',
          '####:oo............oo:####',
          '####:oo.s..........oo:####',
          '####::oo..........oo::####',
          '#####::o..........o::#####',
          '#####::ooo......ooo::#####',
          '######:::ooo::ooo:::######',
          '########::::::::::########',
          '#########::::::::#########',
          '############EE############',
        ],
        spawn: { gate: { x: 12, y: 18, dir: 'up' }, kaelder: { x: 7, y: 3, dir: 'down' }, arkiv: { x: 18, y: 3, dir: 'down' }, start: { x: 12, y: 18, dir: 'up' } },
        doors: [
          { x: 12, y: 20, w: 2, h: 1, to: 'outside', at: 'gaard' },
          { x: 7, y: 2, w: 1, h: 1, to: 'kaelder', at: 'stairs' },
          // ✏️ day 22: the other basement door – Politiets personalearkiv
          { x: 18, y: 2, w: 1, h: 1, to: 'arkiv', at: 'stairs', day: 22, locked: 'En smal kælderdør med et emaljeskilt: "PERSONALEARKIV · ADGANG KUN EFTER AFTALE". Den er låst.' },
        ],
        objects: [
          { id: 'pg_kdoor', tiles: [[7, 2]], label: 'Kælderdøren' },
          { id: 'pg_adoor', tiles: [[18, 2]], label: 'Personalearkivet' },
          { id: 'pg_tree', char: 'X', label: 'Juletræet' },
          { id: 'pg_face', char: 'F', label: 'Vinduerne' },
          { id: 'pg_snow', char: 's', label: 'Snebunke' },
        ],
      },

      // ✏️ day 18: Kasper's lab in the basement (Teknisk Efterforskning · Lyd og billede)
      kaelder: {
        name: 'Kælderen · Teknisk Efterforskning',
        legend: LAB,
        dark: 0.3,
        lights: [[2.5, 4.2, 0x7ac8f0, 0.9], [7.5, 4.6, 0xffd27a, 0.8], [10, 4.6, 0xffd27a, 0.6], [17.5, 2, 0x4ade80, 1.1], [20.5, 6.4, 0xf472b6, 0.6], [9, 7.6, 0xfff0d0, 1.2], [3, 8, 0xfff0d0, 0.9], [15.5, 8, 0xfff0d0, 0.9]],
        rows: [
          '######################',
          '#UUWWBBWWWkWWpWVVVVVg#',
          '#..............vvvvvg#',
          '#....................#',
          '#DCD..AAAR.....LL..x.#',
          '#....................#',
          '#...................T#',
          '#hh.....tt...........#',
          '#.......tt.....bb....#',
          '#....................#',
          '######################',
        ],
        spawn: { stairs: { x: 2, y: 3, dir: 'down' } },
        doors: [{ x: 1, y: 1, w: 2, h: 1, to: 'gaard', at: 'kaelder' }],
        objects: [
          { id: 'lab_pc', char: 'C', label: 'Kaspers computer' },
          { id: 'lab_pc', char: 'D', label: 'Kaspers skrivebord' },
          { id: 'lab_mix', char: 'A', label: 'Lydbordet' },
          { id: 'lab_reel', char: 'R', label: 'Båndoptageren' },
          { id: 'lab_board', char: 'B', label: 'Whiteboard' },
          { id: 'lab_clock', char: 'k', label: 'Ur' },
          { id: 'lab_poster', char: 'p', label: 'Plakat' },
          { id: 'lab_rack', char: 'V', label: 'Serverne' },
          { id: 'lab_rack', char: 'v', label: 'Serverne' },
          { id: 'lab_gap', char: 'g', label: 'Sprækken bag serverne' },
          { id: 'lab_locker', char: 'L', label: 'Bevisskabe' },
          { id: 'lab_coffee', char: 'x', label: 'Kaffemaskine' },
          { id: 'lab_tree', char: 'T', label: 'Juletræ' },
          { id: 'lab_sofa', char: 'h', label: 'Sofa' },
          { id: 'lab_table', char: 't', label: 'Arbejdsbord' },
          { id: 'lab_boxes', char: 'b', label: 'Kasser' },
        ],
      },

      // ✏️ day 22: Politiets personalearkiv (made up), down the other basement stair in Rundgården. Day script: content/day22.js
      arkiv: {
        name: 'Personalearkivet · Politigården',
        legend: PARKIV,
        rows: [
          '######################',
          '#UUWWWWWWWWWWWWWWWWWW#',
          '#...QQQQQQ...........#',
          '#....................#',
          '#.ssss.ssss.ssss.ss..#',
          '#.ffff.ffff.ffff.ff..#',
          '#....................#',
          '#.ssss.ssss.ssss.....#',
          '#.ffff.ffff.ffff..T..#',
          '#....................#',
          '#p...........M..DDl..#',
          '######################',
        ],
        spawn: { stairs: { x: 2, y: 2, dir: 'down' } },
        doors: [{ x: 1, y: 1, w: 2, h: 1, to: 'gaard', at: 'arkiv' }],
        objects: [
          { id: 'ar_kartotek', char: 'Q', label: 'Kartoteket' },
          { id: 'ar_shelf', char: 's', label: 'Reolerne' },
          { id: 'ar_shelf', char: 'f', label: 'Reolerne' },
          { id: 'ar_desk', char: 'D', label: 'Gittes skrivebord' },
          { id: 'ar_lamp', char: 'l', label: 'Arkitektlampe' },
          { id: 'ar_coffee', char: 'M', label: 'Kaffeautomat' },
          { id: 'ar_tree', char: 'T', label: 'Juletræ' },
          { id: 'ar_plant', char: 'p', label: 'Plante' },
        ],
      },

      // ✏️ day 23: Stabsrummet, 3rd floor (through the door at the bottom right of the office). Day script: content/day23.js
      stab: {
        name: 'Stabsrummet · Rigspolitiet',
        legend: STAB,
        rows: [
          '##################',
          '#WWVVVVWWWwWWWwWW#',
          '#................#',
          '#K....tttttt...p.#',
          '#.....tttttt.....#',
          '#P...............#',
          '#M...........DD..#',
          '########EE########',
        ],
        spawn: { door: { x: 8, y: 6, dir: 'up' } },
        doors: [{ x: 8, y: 7, w: 2, h: 1, to: 'inside', at: 'stab' }],
        objects: [
          { id: 'st_screens', char: 'V', label: 'Skærmvæggen' },
          { id: 'st_table', char: 't', label: 'Mødebordet' },
          { id: 'st_cab', char: 'K', label: 'Skab' },
          { id: 'st_pc', char: 'P', label: 'Computer' },
          { id: 'st_coffee', char: 'M', label: 'Kaffemaskine' },
          { id: 'st_desk', char: 'D', label: 'Skrivebord' },
          { id: 'st_win', char: 'w', label: 'Vindue' },
          { id: 'st_plant', char: 'p', label: 'Plante' },
        ],
      },

      inside: {
        name: 'Rigspolitiet',
        legend: IN,
        rows: [
          '####################',
          '#WWwLWBWWwW#WwWWwWW#',
          '#..........#,,,,,,,#',
          '#.PP..PP...#,,DDD,,#',
          '#..........,,,,,,,,#',
          '#.PP..PP...#,,,,,,p#',
          '#..........#########',
          '#..........WWIIWwWW#',
          '#p.................#',
          '#K....cccccc....M.K#',
          '#K....cccccc......p#',
          '#.................T#',
          '#########EE####EE###',
        ],
        // 'hq' = where you start an evening at work (by your desk)
        spawn: { door: { x: 9, y: 11, dir: 'up' }, hq: { x: 6, y: 6, dir: 'up' }, stab: { x: 15, y: 11, dir: 'up' } },
        doors: [
          { x: 9, y: 12, w: 2, h: 1, to: 'outside', at: 'door' },
          // ✏️ day 23: the stair up to Stabsrummet
          { x: 15, y: 12, w: 2, h: 1, to: 'stab', at: 'door', day: 23, locked: 'Trappen op til Stabsrummet på 3. sal. Et skilt: "KUN EFTER AFTALE MED LEDELSEN". Krogh har ikke inviteret dig.' },
        ],
        objects: [
          { id: 'desk', tiles: [[6, 5], [7, 5]], label: 'Dit skrivebord', say: 'Dit skrivebord. En lille kaktus holder vagt.' },
          { id: 'caseboard', char: 'I', label: 'Efterforskningstavlen' },
          { id: 'calendar', char: 'L', label: 'Kalender' },
          { id: 'xmastree', char: 'T', label: 'Juletræ', say: 'Afdelingens juletræ. Pynten er gamle politiskilte og én enkelt nisse i håndjern.' },
          { id: 'coffee', char: 'M', label: 'Kaffeautomat', say: 'Kaffeautomaten brummer truende.' },
          { id: 'board', char: 'B', label: 'Opslagstavle', say: 'Opslagstavlen: "Julefrokost 12/12 – tilmelding hos Dorte."' },
          { id: 'window', char: 'w', label: 'Vindue', say: 'Regnen siler ned over København.' },
          { id: 'cabinet', char: 'K', label: 'Arkivskab', say: 'Arkivskabe fulde af gamle sager.' },
        ],
      },
    },
  },
  maagevej: {
    name: 'Mågevej',
    areas: {
      outside: {
        name: 'Mågevej · København NV',
        outdoor: true,
        legend: OUT,
        rows: [
          'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
          'bnbnbnbnbnbnbnbnbnbnbnbnbnbnbn',
          'nbnbnbnbnbnbnbnbnbnbnbnbnbnbnb',
          'bnbnbdbnbnbnbnbDbnbnbnbnbdbnbn',
          'HHHHH,HHHHHHHHH,HHHHHHHHH,HHHH',
          'z,j,,,,,,,j,kk,,,m,,j,,,,,,j,z',
          'Z~~~Vv~~~~~~~Uu~~~~~~~Yy~~~~~Z',
          'Z----------------------------Z',
          'Z~~~~~~~Ww~~~~~~~~~Vv~~~~~~~~Z',
          ',,,,,,j,,,,,,,,,j,,,,,,,,,j,,z',
          'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
          'gttgttgttgttgttgttgttgttgttgtt',
          'tggtggtggtggtggtggtggtggtggtgg',
        ],
        spawn: { start: { x: 2, y: 9, dir: 'right' }, door: { x: 15, y: 4, dir: 'down' } },
        doors: [
          { x: 15, y: 3, w: 1, h: 1, to: 'inside', at: 'door' },
          { x: 0, y: 9, w: 1, h: 1, place: 'norrebro', area: 'outside', at: 'from_mv' }, // ← back to Nørrebro St.
        ],
        marker: { x: 15.5, y: 3 },
        glows: ['j'],
        objects: [
          { id: 'doorbell', tiles: [[16, 3]], label: 'Dørtelefon', say: 'Dørtelefonen, Mågevej 17: "2. tv. – M. Lund / E. Holt". Nogen har sat et lille klistermærke ved siden af: en mikrofon.' },
          { id: 'policecar', char: 'U', label: 'Politibil', say: 'Patruljevognen fra Station Nørrebro. Motoren er stadig varm.' },
          { id: 'policecar', char: 'u', label: 'Politibil' },
          { id: 'tape', char: 'Z', label: 'Afspærring', say: 'POLITI – AFSPÆRRET OMRÅDE. Vejen er lukket, mens lejligheden bliver undersøgt.' },
          { id: 'tape', char: 'z', label: 'Afspærring' },
          { id: 'bin', char: 'm', label: 'Skraldespand', say: 'En skraldespand. Nogen har smidt en halvspist shawarma. Ikke et spor. Bare trist.' },
          { id: 'bikes', char: 'k', label: 'Cykelstativ', say: 'Et cykelstativ. En grøn damecykel med en podcast-sticker på skærmen: "KOLDE SPOR".' },
        ],
      },

      inside: {
        name: 'Majas lejlighed · 2. tv.',
        legend: HOME,
        rows: [
          '####################',
          '#WwWOOWwWWW#WWWWwLW#',
          '#,,,V,,,,,p#FGgg..p#',
          '#,,,RR,,,,,#.......#',
          '#,,,RR,,,,,,..htth.#',
          '#,,SSSS,DD,#.......#',
          '#p,,,,,,,,K#WWWWWWW#',
          '#WWW,,WWWWW#A,,Y,,N#',
          '#Q,,,,,,,,,#A,,y,,,#',
          '#,,,,,,,,,,,,,,,,,,#',
          '#p,,,,,,,,,#,,,RR,p#',
          '#,,,,,,,,,,#K,,,,,,#',
          '#####EE#############',
        ],
        spawn: { door: { x: 5, y: 11, dir: 'up' } },
        doors: [{ x: 5, y: 12, w: 2, h: 1, to: 'outside', at: 'door' }],
        // Everything here can be inspected. Day 2 hides its 8 clues in some of these (see day2.js).
        objects: [
          { id: 'shelf', tiles: [[4, 1], [5, 1]], label: 'Bogreol', say: 'Bøger om true crime, en hel hylde om Sandby-sagen og en signeret plakat fra "Kolde Spor Live".' },
          { id: 'tv', tiles: [[4, 2]], label: 'Fjernsyn', say: 'Et fladskærms-tv. Støvet, bortset fra en ren firkant hvor en spillekonsol plejer at stå.' },
          { id: 'sofa', tiles: [[3, 5], [4, 5], [5, 5], [6, 5]], label: 'Sofa', say: 'En blå sofa med et tæppe, der lugter af lavendel.' },
          { id: 'desk', tiles: [[8, 5], [9, 5]], label: 'Skrivebord', say: 'Majas skrivebord. En mikrofon på en arm, en stak noter.' },
          { id: 'dresser_lr', tiles: [[10, 6]], label: 'Kommode', say: 'En kommode med vinylplader. Mest dansk 90\'er-pop. Ingen dom.' },
          { id: 'plant', tiles: [[10, 2], [1, 6], [1, 10], [18, 2], [18, 10]], label: 'Plante', say: 'En potteplante. Den trænger til vand.' },
          { id: 'calendar', tiles: [[17, 1]], label: 'Kalender', say: 'En vægkalender med katte.' },
          { id: 'window', tiles: [[2, 1], [7, 1], [16, 1]], label: 'Vindue', say: 'Udsigt over Mågevej. En patruljevogn holder nede på gaden.' },
          { id: 'fridge', tiles: [[12, 2]], label: 'Køleskab', say: 'Køleskabet: havremælk, oliven og en halv lagkage med "Afsnit 48 🎉" skrevet i glasur.' },
          { id: 'stove', tiles: [[13, 2]], label: 'Komfur', say: 'Komfuret er slukket. En gryde med kold pasta.' },
          { id: 'counter', tiles: [[14, 2], [15, 2]], label: 'Køkkenbord', say: 'Køkkenbordet. En kaffemaskine og to kopper, den ene med læbestift.' },
          { id: 'table', tiles: [[15, 4], [16, 4]], label: 'Spisebord', say: 'Spisebordet. Post og reklamer.' },
          { id: 'chair', tiles: [[14, 4], [17, 4]], label: 'Stol', say: 'En spisestol.' },
          { id: 'wardrobe', tiles: [[12, 7], [12, 8]], label: 'Klædeskab', say: 'Klædeskabet. Kjoler, sweatre, en sort frakke mangler – nej vent, den hænger hos Sofie.' },
          { id: 'bed', tiles: [[15, 7], [15, 8]], label: 'Seng', say: 'Sengen er redt. Ingen har sovet i den i nat.' },
          { id: 'night', tiles: [[18, 7]], label: 'Natbord', say: 'Et natbord med en lampe og en stak bøger.' },
          { id: 'coats', tiles: [[1, 8]], label: 'Knagerække', say: 'Knagerækken i entréen. Jakker, tørklæder, en paraply.' },
          { id: 'dresser', tiles: [[12, 11]], label: 'Kommode', say: 'En kommode med tøj og et smykkeskrin.' },
        ],
      },
    },
  },
  taget: {
    name: 'H.C. Andersens Boulevard',
    areas: {
      outside: {
        name: 'H.C. Andersens Boulevard',
        outdoor: true,
        legend: BLVD,
        rows: [
          'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
          'SLSLSLSLSLSLSLSLSLSLSLSLSLSLSL',
          'LSLSLSLSLSLSLSLSLSLSLSLSLSLSLS',
          'SLSLSLSLSLSLSDSLSLSLSLSLSLSLSL',
          'H,,,j,,,,,,,,,,,,,j,,,,,,,,j,H',
          'H,,,,,,,,,,,,,,,,,,,pq,,,++M,H',
          '==============================',
          '%%%%%%%&%%%%%%%%%%%%%%%&%%%%%%',
          '~~~~Xx~~~~~~~~~~~~~~~~Ww~~~~~~',
          '------------------------------',
          '~~~~~~~~~~~Vv~~~~~~~~~~~~~~~~~',
          ',,,,j,,,,,,,,,j,,,,,,,,,,j,,,,',
          'tgtgtgtgtgtgtgtgtgtgtgtgtgtgtg',
        ],
        spawn: { start: { x: 24, y: 5, dir: 'left' }, door: { x: 13, y: 4, dir: 'down' } },
        doors: [
          { x: 13, y: 3, w: 1, h: 1, to: 'inside', at: 'door' },
          { x: 25, y: 5, w: 2, h: 1, place: 'm_raadhus', area: 'platform', at: 'stairs' },
        ],
        marker: { x: 13.5, y: 3 },
        glows: ['j'],
        objects: [
          { id: 'doorbell', tiles: [[14, 3]], label: 'Dørtelefon', say: 'Dørtelefonen: "5. sal – S. Dam". Under navnet sidder en lille seddel: "Taget – kun for beboere".' },
          { id: 'poelsevogn', char: 'p', label: 'Pølsevogn', say: 'En pølsevogn. Det dufter af ristede løg og sennep.' },
          { id: 'poelsevogn', char: 'q', label: 'Pølsevogn' },
          { id: 'metro', char: 'M', label: 'Metro', say: 'M – Rådhuspladsen. Cityringen: Hovedbanegården, Frederiksberg, Nørrebro, Østerport. Toget kører hvert 4. minut, også om natten.' },
          { id: 'buslane', char: '&', label: 'Busbane', say: 'Busbanen. Kun for busser og taxaer. Det ser ikke ud til at stoppe nogen.' },
          { id: 'rail', char: '=', label: 'Rækværk', say: 'Et rækværk mellem fortovet og boulevarden. Seks vognbaner trafik, selv nu. På den anden side lyser Tivolis træer.' },
        ],
      },

      inside: {
        name: 'Taget · Sofies lejlighed',
        outdoor: true,
        legend: ROOFTOP,
        rows: [
          'kkkkkkkkkkkkkkkTkkkk',
          'kkkkKKKKKKKKkkkUkkkk',
          '|==================|',
          '|p.......,,.......p|',
          '|..................|',
          '|.bB.......,....dD.|',
          '|..................|',
          '|..t.....h.....c...|',
          '|.s.s..........s.s.|',
          '|..................|',
          '|p....WWNEEWWW....p|',
          '|=====WWWWWWWW=====|',
        ],
        spawn: { door: { x: 9, y: 9, dir: 'up' } },
        doors: [{ x: 9, y: 10, w: 2, h: 1, to: 'outside', at: 'door' }],
        glows: ['h', 'b', 'B', 'd'],
        // Day 3's four spots (the bar, the DJ booth, the heater, the railing) are all here.
        objects: [
          // ✏️ day 3's evidence (drawn on top of the map by content/day3.js)
          { id: 'glass', tiles: [[7, 3]], label: 'Et efterladt glas', say: 'Et halvt fyldt champagneglas på rækværket.' },
          { id: 'prints', tiles: [[7, 5], [8, 6], [9, 8]], label: 'Fodspor', say: 'Svage, våde fodspor på dækket.' },
          { id: 'coatrack', tiles: [[11, 10]], label: 'Knagerække', say: 'En knagerække ved døren til trappehuset.' },
          { id: 'railing', char: '=', label: 'Rækværket', say: 'Rækværket ud mod boulevarden. Herfra kan man se lige ned på fortovet, busbanen og pølsevognen – og over til Tivoli og Rådhuspladsen.' },
          { id: 'bar', char: 'b', label: 'Baren', say: 'Baren. Halvtomme flasker, en spand med smeltet is og en tavle: "Afsnit 48-drinken: gin, hyldeblomst, kolde spor af lime".' },
          { id: 'bar', char: 'B', label: 'Baren' },
          { id: 'dj', char: 'd', label: 'DJ-pulten', say: 'DJ-pulten. En laptop under en plastikpose mod regnen og en playliste med navnet "MAJA 48 🎉".' },
          { id: 'dj', char: 'D', label: 'DJ-pulten' },
          { id: 'heater', char: 'h', label: 'Varmelampen', say: 'En terrassevarmer. Den gløder stadig svagt. Det eneste varme sted heroppe i regnvejr.' },
          { id: 'cake', char: 'c', label: 'Kage', say: 'Resterne af en kage med "KOLDE SPOR" i marcipan. Nogen har spist "SPOR".' },
          { id: 'table', char: 't', label: 'Højbord', say: 'Et højbord med plastikglas. Et af dem har læbestift i samme farve som koppen i Majas køkken.' },
          { id: 'chair', char: 's', label: 'Stol', say: 'En våd havestol.' },
          { id: 'planter', char: 'p', label: 'Plantekasse', say: 'En plantekasse med et lille juletræ i. Nogen har hængt en mikrofon-pynt på det.' },
          { id: 'banner', char: 'N', label: 'Banner', say: 'Et hjemmelavet banner på trappehuset: "TILLYKKE MED 48, MAJA!"' },
          { id: 'tower', char: 'T', label: 'Rådhustårnet', say: 'Rådhustårnet lyser over tagene. Klokken slår.' },
          { id: 'tower', char: 'U', label: 'Rådhustårnet' },
          { id: 'tivoli', char: 'K', label: 'Tivoli', say: 'Tivolis julelys glimter på den anden side af boulevarden.' },
          { id: 'puddle', char: ',', label: 'Vandpyt', say: 'En vandpyt. Taget er gennemblødt efter mandagens regn.' },
        ],
      },

      // ✏️ day 14: Sofie's flat on 5. sal (the roof terrace is hers too). On day 14 the street door leads here
      // instead of up to the roof (content/day14.js guards it). Living room left, kitchen right.
      sofie: {
        name: 'Sofies lejlighed · 5. sal',
        legend: KJAER,
        rows: [
          '####################',
          '#WWWkWWWWW#WWWWWLWW#',
          '#OO,,,,{},#e~gGF,,X#',
          '#,,,,,,,,,#,,,,,,,x#',
          '#D,,RRRR,,,,,,^,,,,#',
          '#h,,RtuR,,#,,<o>,,,#',
          '#,,,ssss,,#,,,v,,,,#',
          '#Q,,,,,,,,#,,,,,,,p#',
          '#######EE###########',
        ],
        spawn: { door: { x: 7, y: 7, dir: 'up' }, kitchen: { x: 14, y: 3, dir: 'up' } },
        doors: [{ x: 7, y: 8, w: 2, h: 1, to: 'outside', at: 'door' }],
        objects: [
          { id: 'shelf14', tiles: [[1, 2], [2, 2]], label: 'Reolen', say: 'En reol med podcastpriser, en gammel mikrofon og et par fotos.' },
          { id: 'frame14', tiles: [[4, 1]], label: 'Billetter i en ramme', say: 'En ramme med gamle koncertbilletter.' },
          { id: 'tv14', tiles: [[7, 2], [8, 2]], label: 'Fjernsyn', say: 'Fjernsynet kører uden lyd: TV 2 News. "Stadig intet spor af podcastværten Maja Lund."' },
          { id: 'laptop14', tiles: [[1, 4]], label: 'Sofies laptop' },
          { id: 'chair14', tiles: [[1, 5]], label: 'Skrivebordsstol', say: 'En kontorstol med et tæppe over ryggen. Den drejer langsomt rundt, når du rører den.' },
          { id: 'table14', tiles: [[5, 5], [6, 5]], label: 'Sofabord', say: 'Sofabordet: to tomme kaffekopper, en pakke Kleenex og en stak ulæste aviser. Den øverste er Byens Avis.' },
          { id: 'sofa14', tiles: [[4, 6], [5, 6], [6, 6], [7, 6]], label: 'Sofa' },
          { id: 'coats14', tiles: [[1, 7]], label: 'Knagerække', say: 'Knagerækken. En sort frakke, en paraply – og en tom knage, hvor den grønne regnfrakke plejede at hænge.' },
          { id: 'espresso14', tiles: [[11, 2]], label: 'Espressomaskine', say: 'En dyr espressomaskine. Den er det eneste i køkkenet, der ser brugt ud.' },
          { id: 'sink14', tiles: [[12, 2]], label: 'Køkkenvask', say: 'Køkkenvasken. Tre takeaway-bægre og et glas med en tandbørste i. Sofie har vist sovet på sofaen.' },
          { id: 'counter14', tiles: [[13, 2]], label: 'Køkkenbord', say: 'Køkkenbordet. En stak takeaway-menuer, holdt sammen af en elastik.' },
          { id: 'oven14', tiles: [[14, 2]], label: 'Komfur og ovn' },
          { id: 'fridge14', tiles: [[15, 2]], label: 'Køleskab' },
          { id: 'cal14', tiles: [[16, 1]], label: 'Kalender', say: 'En kalender fra et trykkeri. December er tom, bortset fra 1/12: "BLÅ TIME ❤❤❤" og 6/12: "BLÅ TIME igen!!"' },
          { id: 'xtree14', tiles: [[18, 2], [18, 3]], label: 'Juletræ', say: 'Et lille plastikjuletræ. Pynten er stadig i æsken ved siden af. Ingen har haft overskud.' },
          { id: 'dining14', tiles: [[14, 5]], label: 'Spisebord', say: 'Spisebordet er dækket af papirer: manuskripter til "Kolde Spor", fyldt med Majas røde streger.' },
          { id: 'dchair14', tiles: [[14, 4], [13, 5], [15, 5], [14, 6]], label: 'Stol', say: 'En spisebordsstol.' },
          { id: 'plant14', tiles: [[18, 7]], label: 'Plante', say: 'En monstera. Den har det fint. Den er vist den eneste her, der har det.' },
        ],
      },
    },
  },

  norrebro: {
    name: 'Nørrebro St.',
    areas: {
      outside: {
        name: 'Nørrebro St. · under banen',
        outdoor: true,
        legend: NBRO,
        rows: [
          'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
          'bnbnbnbnbEGEGEGEGEbnbnKJbnbnbn',
          'bnbnbnbnbEGEGDGEGEbnbnKJbnbnbn',
          ',,,,,,,,,,,s,,,,,,,,,,,,,m,,,H',
          'H<j,P,kk,,,,,,,,,M++,,,,j,,u,H',
          ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,', // ✏️ no railing: you can walk out on the road
          '~~~~~~Ww~~~~~~~~~~~~~~~~~~~~~~',
          '------------------------------',
          '~~~~~~~~~~~~~~~~~Vv~~~~~~~~~~~',
          ',,,,j,,,,,,,,,,,,,,,,,,j,,,,,,',
          'bnbnbnbnbnbnbnbnbnbnbnbnbnbnbn',
        ],
        spawn: {
          start: { x: 20, y: 4, dir: 'left' }, door: { x: 13, y: 3, dir: 'down' },
          from_mv: { x: 1, y: 3, dir: 'right' }, from_lv: { x: 1, y: 9, dir: 'right' },
        },
        doors: [
          { x: 13, y: 2, w: 1, h: 1, to: 'inside', at: 'door' },
          { x: 18, y: 4, w: 2, h: 1, place: 'm_norrebro', area: 'platform', at: 'stairs' },
          { x: 0, y: 3, w: 1, h: 1, place: 'maagevej', area: 'outside', at: 'start' }, // walk west along the top pavement
          { x: 0, y: 9, w: 1, h: 1, place: 'laerkevej', area: 'outside', at: 'start' }, // or along the bottom one
        ],
        marker: { x: 13.5, y: 2 },
        glows: ['j'],
        objects: [
          { id: 'bridge', char: 'B', label: 'Banen', say: 'S-togsbanen buldrer hen over hovedet. Hvert femte minut ryster gaden.' },
          { id: 'pillar', char: 'P', label: 'Søjle', say: 'En betonsøjle under banen. Nogen har tegnet et hjerte og skrevet "M + E".' },
          { id: 'stog', char: 's', label: 'S-tog', say: 'S – Nørrebro St. Linje F mod Hellerup og Ny Ellebjerg. Herfra er der to stop til Bispebjerg.' },
          { id: 'metro', char: 'M', label: 'Metro', say: 'M – Nørrebro. Cityringen. Rådhuspladsen er syv minutter herfra.' },
          { id: 'kiosk', char: 'K', label: 'Kiosk', say: 'Kiosken under banen. Åben døgnet rundt. Der står en skraldespand fuld af kaffebægre udenfor.' },
          { id: 'kiosk', char: 'J', label: 'Kiosk' },
          { id: 'busstop', char: 'u', label: 'Busstoppested', say: '5C mod Lufthavnen. Næste bus: 4 min.' },
          { id: 'bikes', char: 'k', label: 'Cykelstativ', say: 'Hundredvis af cykler. Mindst én af dem står her stadig fra 2019.' },
          { id: 'bin', char: 'm', label: 'Skraldespand', say: 'En skraldespand. Ikke et spor. Bare en meget mæt skraldespand.' },
          { id: 'signpost', char: '<', label: 'Vejviser', say: '← Mågevej (øverste fortov, 5 min) · ← Lærkevej (nederste fortov, 8 min) – din egen gade. Begge i Nordvest.' },
        ],
      },
      inside: {
        name: 'Kontrolrummet · Nørrebro St.',
        legend: CTRL,
        rows: [
          '####################',
          '#WmmmmmmWWw#WWwWWKK#',
          '#..........#.......#',
          '#..PPP.....#..D....#',
          '#..........#..D..M.#',
          '#K.........,.......#',
          '#K....p....#......p#',
          '#########EE#########',
        ],
        spawn: { door: { x: 9, y: 6, dir: 'up' } },
        doors: [{ x: 9, y: 7, w: 2, h: 1, to: 'outside', at: 'door' }],
        objects: [
          { id: 'monitors', char: 'm', label: 'Overvågningsskærme', say: 'Fire dusin små billeder fra perroner, rulletrapper og gaden. Alle i grå nattefarver.' },
          { id: 'pcs', char: 'P', label: 'Computer', say: 'Videoarkivet. 30 dages optagelser fra hvert kamera.' },
          { id: 'cabinet', char: 'K', label: 'Arkivskab', say: 'Mapper med "Hændelser 2026". Mest cykeltyveri og en mand, der ville kæmpe med en rulletrappe.' },
          { id: 'coffee', char: 'M', label: 'Kaffeautomat', say: 'En kaffeautomat med et skilt: "Virker kun hvis du er sød ved den."' },
          { id: 'window', char: 'w', label: 'Vindue', say: 'Gennem vinduet kan man se perronen. Et tog suser forbi.' },
          { id: 'desk', char: 'D', label: 'Skrivebord', say: 'Vagtens skrivebord. En madpakke og et krydsord, halvt løst.' },
        ],
      },
    },
  },

  riget: {
    name: 'Rigshospitalet',
    areas: {
      outside: {
        name: 'Rigshospitalet · Blegdamsvej',
        outdoor: true,
        legend: RIG,
        rows: [
          'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
          'GEGEGEGEGEGEGEGEGEGEGEGEGEGEGE',
          'EGEGEGEGEGEXYGEGEGEGEGEGEGEGEG',
          'GEGEGEGEGEGEDEGEGEGEGEGEGEGEGE',
          'H,,,,j,,,,,,,,,,,,,j,,,,,,,,,H',
          'H~~~~~~~~~~~~~~~~~~~~~~aA~~~~H',
          'H~~~~Vv~~~~~~~~~~~~~~~~~~~~~~H',
          'HM++,,,,,,h,,,,,,,,,,,h,,,,,,H',
          'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
          'gtgtgtgtgtgtgtgtgtgtgtgtgtgtgt',
        ],
        spawn: { start: { x: 4, y: 7, dir: 'right' }, door: { x: 12, y: 4, dir: 'down' } },
        doors: [
          { x: 12, y: 3, w: 1, h: 1, to: 'inside', at: 'door' },
          { x: 2, y: 7, w: 2, h: 1, place: 'm_trianglen', area: 'platform', at: 'stairs' },
        ],
        marker: { x: 12.5, y: 3 },
        glows: ['j'],
        objects: [
          { id: 'sign', char: 'X', label: 'Skilt', say: 'RIGSHOSPITALET. Danmarks største hospital. Det summer af liv, selv kl. 19 en torsdag.' },
          { id: 'sign', char: 'Y', label: 'Skilt' },
          { id: 'ambulance', char: 'a', label: 'Ambulance', say: 'En ambulance holder klar med motoren i tomgang. Redderen drikker kaffe og ser træt ud.' },
          { id: 'ambulance', char: 'A', label: 'Ambulance' },
          { id: 'bench', char: 'h', label: 'Bænk', say: 'En bænk. Her sidder sygeplejersker og ryger, selvom de godt ved bedre.' },
          { id: 'metro', char: 'M', label: 'Metro', say: 'M – Trianglen. Ti minutters gang ned ad Blegdamsvej, men i aften føles det som én.' },
        ],
      },
      inside: {
        name: 'Afsnit 4131 · Akutmodtagelsen',
        legend: HOSP,
        rows: [
          '####################',
          '#WwWWwWW#WwWWwWWwWW#',
          '#.......#..Y..Y..Y.#',
          '#.M..V..#..y..y..y.#',
          '#.......#..........#',
          '#..DD...#C..C..C...#',
          '#.......r...........', // ✏️ x 19: the opening to the corridors (gange)
          '#..................#',
          '#..............DD..#',
          '#p...............p.#',
          '#########EE#########',
        ],
        spawn: { door: { x: 9, y: 9, dir: 'up' }, gange: { x: 18, y: 6, dir: 'left' } },
        doors: [{ x: 9, y: 10, w: 2, h: 1, to: 'outside', at: 'door' }, { x: 19, y: 6, w: 1, h: 1, to: 'gange', at: 'door' }],
        objects: [
          { id: 'reader', char: 'r', label: 'Kortlæser', say: 'En kortlæser. Hver dør på afsnittet registrerer, hvem der går ind og ud – og hvornår.' },
          { id: 'bed', char: 'Y', label: 'Seng', say: 'En hospitalsseng. Tom, nyredt, klar til den næste.' },
          { id: 'bed', char: 'y', label: 'Seng' },
          { id: 'curtain', char: 'C', label: 'Forhæng', say: 'Et grønt forhæng mellem sengene.' },
          { id: 'vend', char: 'V', label: 'Automat', say: 'En snackautomat. Den har spist en tikrone og nægter at give den tilbage.' },
          { id: 'coffee', char: 'M', label: 'Kaffemaskine', say: 'Personalets kaffemaskine. Kaffen her kunne genoplive en patient.' },
          { id: 'desk', char: 'D', label: 'Skrivebord', say: 'Et skrivebord med en computer. En post-it: "HUSK at logge ud!!"' },
          { id: 'plant', char: 'p', label: 'Plante', say: 'En plastikplante. Den eneste patient, der aldrig klager.' },
          { id: 'window', char: 'w', label: 'Vindue', say: 'Udsigt over Fælledparken i mørke.' },
        ],
      },
      // ✏️ day 5: the corridors behind the ward – ten patient rooms (Stue 21–30), Emil hides in one of them
      gange: {
        name: 'Gangene · Afsnit 4131',
        legend: HOSP,
        rows: [
          '##############################',
          '#WWWWW#WWWWW#WWWWW#WWWWW#WWWW#',
          '#Y...p#Y....#.....#Y..p.#Y...#',
          '#y....#y....#.K.K.#y....#y...#',
          '#.....#.....#.....#.....#....#',
          '###.#####.#####.#####.#####.##',
          '.............................#',
          '#............................#',
          '###.#####.#####.#####.#####.##',
          '#WW.WW#WW.WW#WW.WW#WW.WW#WW.W#',
          '#.....#.....#.....#.....#....#',
          '#Y...p#Y....#Y....#.....#Y...#',
          '#y....#y....#y....#.....#y...#',
          '##############################',
        ],
        spawn: { door: { x: 1, y: 6, dir: 'right' } },
        doors: [{ x: 0, y: 6, w: 1, h: 1, to: 'inside', at: 'gange' }],
        objects: [
          { id: 'g_bed', char: 'Y', label: 'Seng', say: 'En patient sover tungt. Maskinen ved siden af bipper roligt.' },
          { id: 'g_bed', char: 'y', label: 'Seng' },
          { id: 'g_linen', char: 'K', label: 'Linnedskab', say: 'Rene lagner, dyner og en stak grønne operationskitler.' },
          { id: 'g_plant', char: 'p', label: 'Plante', say: 'En plastikplante. Nogen har hængt en lille julekugle på den.' },
        ],
      },
    },
  },

  arena: {
    name: 'Royal Arena',
    areas: {
      outside: {
        name: 'Royal Arena · Ørestad',
        outdoor: true,
        legend: ARENA,
        rows: [
          'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
          'AAAAlllllAAAAAAAAAAAAlllllAAAA',
          'AAAAAAAAAAAAddAAAAAAAAAAAAAAAA',
          'H.........i.__..............iH',
          'H..p..........qqqqqqqqqqqqqq.H',
          'H...T..$..h........h....T....H',
          'oooooooooo..oooooooooooooooooo',
          '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
          ',,,,,j,,,,++M,,,,,,,,,,,,j,,,,',
        ],
        spawn: { start: { x: 10, y: 7, dir: 'up' }, door: { x: 12, y: 3, dir: 'down' } },
        doors: [
          { x: 12, y: 2, w: 2, h: 1, to: 'inside', at: 'door' },
          { x: 10, y: 8, w: 2, h: 1, place: 'm_oerestad', area: 'platform', at: 'stairs' },
        ],
        marker: { x: 13, y: 2 },
        glows: ['i'],
        objects: [
          { id: 'arena', char: 'A', label: 'Royal Arena', say: 'Royal Arena. Træribberne på facaden ligner en kæmpe harmonika i mørket.' },
          { id: 'poster', char: 'p', label: 'Plakat', say: 'Plakat: "BLÅ TIME · Vintertour 2026 · Royal Arena · tirsdag 1. december". Hen over står der med rødt: UDSOLGT.' },
          { id: 'poster2', char: '$', label: 'Plakat', say: 'Plakat: "BLÅ TIME · EKSTRAKONCERT · søndag 6. december". Tirsdagens koncert blev udsolgt på to minutter, så de kom tilbage. Også denne: UDSOLGT.' },
          { id: 'rope', char: 'q', label: 'Afspærring', say: 'Røde reb mellem messingstolper. Køen bag dem er længere end din tålmodighed.' },
          { id: 'bench', char: 'h', label: 'Bænk', say: 'En bænk. Kold. Selv for en bænk.' },
          { id: 'metro', char: 'M', label: 'Metro', say: 'M – Ørestad. Metroen og regionaltoget mødes her.' },
        ],
      },
      inside: {
        name: 'Royal Arena · Foyeren',
        legend: FOYER,
        rows: [
          '####################',
          '#WWWWWWWWDDWWWWWWWW#',
          '#GGG,,,,,,,,,,,MM,p#',
          '#,,,,,,,,,,,,,,,,,,#',
          '#,,,cccccccccc,,,,,#',
          '#,,,cccccccccc,,,bB#',
          '#p,,,,,,,,,,,,,,,,,#',
          '#,,,,,,,,,,,,,,,,,,#',
          '#########EE#########',
        ],
        spawn: { door: { x: 9, y: 7, dir: 'up' }, hall: { x: 9, y: 2, dir: 'down' } },
        doors: [{ x: 9, y: 8, w: 2, h: 1, to: 'outside', at: 'door' }, { x: 9, y: 1, w: 2, h: 1, to: 'hall', at: 'foyer' }],
        objects: [
          { id: 'garderobe', char: 'G', label: 'Garderobe', say: 'Garderoben. Hundredvis af tomme bøjler og en enkelt glemt hue.' },
          { id: 'merch', char: 'M', label: 'Merch-bod', say: 'Merch-boden: T-shirts med "BLÅ TIME", plakater, kaffekrus.' },
          { id: 'halldoor', char: 'D', label: 'Ind til salen', say: 'Bag de tunge døre buldrer bassen. Nogen skriger. Af glæde, håber du.' },
          { id: 'bar', char: 'b', label: 'Bar', say: 'Baren er lukket. En tavle: "Øl 85 kr." Av.' },
          { id: 'bar', char: 'B', label: 'Bar' },
          { id: 'plant', char: 'p', label: 'Plante', say: 'En stor plante i en betonkrukke.' },
        ],
      },
      backstage: {
        name: 'Royal Arena · Backstage',
        music: 'suspense', amb: 'backstage', // no concert music back here – just a low drone and the band far away
        dark: 0.8, // dark: only a glow around you and a few small lights
        lights: [[3.5, 1.8, 0xffe7a0, 0.7], [4.5, 1.8, 0xffe7a0, 0.7], [13, 1.6, 0xff5a3a, 0.5], [15.5, 8.2, 0x4fd96a, 0.4]], // mirror bulbs, the dock's red lamp, the exit sign
        legend: BACKSTAGE,
        rows: [
          '##################',
          '#wwMMwwwwwwwLLwww#',
          '#ccccccccccccccBB#',
          '#KKccFFcccccccccB#',
          '#cccccccccBBBcccc#',
          '#cccccccccccccccc#',
          '#cccBBcccccccBcBc#',
          '#cccccccccccccccc#',
          '###############E##',
        ],
        spawn: { curtain: { x: 15, y: 7, dir: 'up' } },
        doors: [{ x: 15, y: 8, w: 1, h: 1, to: 'hall', at: 'backstage' }],
        objects: [
          { id: 'mirror', char: 'M', label: 'Spejl', say: 'Et spejl med pærer hele vejen rundt. Nogen har skrevet "GOD KONCERT ❤ A." med læbestift.' },
          { id: 'dock', char: 'L', label: 'Læsserampe', say: 'Den store port ud til læsserampen. Låst. Der sidder et kodelås-panel ved siden af.' },
          { id: 'cater', char: 'F', label: 'Catering', say: 'Frugt, sandwiches og 40 flasker vand. Ingen har rørt broccolien.' },
          { id: 'kafsofa', char: 'K', label: 'Sofa', say: 'En slidt sofa. Den har set mange bands.' },
          { id: 'cases', char: 'B', label: 'Flightcases', say: 'Sorte flightcases med hvid skrift: "BLÅ TIME – VINTERTOUR 2026".' },
        ],
      },
      hall: {
        name: 'Royal Arena · Salen',
        concert: true, // concert.js: crowd, band, lights, confetti
        zoom: 1.15, // zoomed all the way out when you walk in (the whole hall); concert.js zooms in when you move
        music: 'concert', amb: 'arena',
        legend: HALL,
        rows: [
          '############################################',
          '#gZZZZZwwJJJJJJJJJJJJJJJJJJJJJJJJJJwwZZZZZg#',
          '#gZZZZZwwjjjjjjjjjjjjjjjjjjjjjjjjjjwwZZZZZg#',
          '#gZZZZZwwKKLLLLLLLLLLLLLLLLLLLLLLKKwwZZZZZg#',
          '#gZZZZZwwKKLLLLLLLLLLLLLLLLLLLLLLKKwwZZZZZg#',
          '#gZZZZZwwKKTTTTTTTTTTTTTTTTTTTTTTKKwwZZZZZg#',
          '#gZZZZZwwKKTTTTTTTTTTTTTTTTTTTTTTKKwwZZZZZg#',
          '#gZZZZZwwTTTTTTTTTTTTTTTTTTTTTTTTTTwwZZZZZg#',
          '#gZZZZZwwTTTTTTTTTTTTTTTTTTTTTTTTTTwwZZZZZg#',
          '#gZZZZZwwTTTTTTTTTTTTTTTTTTTTTTTTTTwwZZZZZg#',
          '#gZZZZZwweeeeeeeeeeeeeeeeeeeeeeeeeewwZZZZZg#',
          '#gZZZZZwwppppppppppppppppppppppppppwCZZZZZg#',
          '#gZZZZZ..bbbbbbbbbbbbbbbbbbbbbbbbbG..ZZZZZg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#gSSSSS..............................sssssg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#gZZZZZ.............XXXX.............ZZZZZg#',
          '#gZZZZZ.............XXXX.............ZZZZZg#',
          '#gSSSSS..............................sssssg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#gZZZZZ..............................ZZZZZg#',
          '#.rR.......................................#',
          '#..........................................#',
          '#####################EE#####################',
        ],
        spawn: { foyer: { x: 21, y: 26, dir: 'up' }, backstage: { x: 36, y: 12, dir: 'down' } },
        doors: [
          { x: 21, y: 27, w: 2, h: 1, to: 'inside', at: 'hall' },
          // the backstage curtain, right of the stage: closed until a guard has let you in (flag arena_backstage, day6.js)
          { x: 36, y: 11, w: 1, h: 1, to: 'backstage', at: 'curtain', get block() { return flag('arena_backstage') ? null : 'Et skilt på forhænget: <b>BACKSTAGE · KUN CREW</b>.<br><br>Du kommer ikke længere.'; } },
        ],
        objects: [
          { id: 'stage', char: 'T', label: 'Scenen', say: 'Scenen. Røgen ligger lavt, og lyset skifter farve for hvert slag på stortrommen.' },
          { id: 'stage', char: 'e', label: 'Scenekanten' },
          { id: 'led', char: 'L', label: 'Storskærm', say: 'En LED-skærm på størrelse med en husgavl. Lige nu er den lyserød. Nu orange. Nu lyserød igen.' },
          { id: 'rig', char: 'j', label: 'Lysrig', say: 'Under loftet hænger et stålstativ fyldt med lamper. De drejer og blinker, som om de danser med.' },
          { id: 'speaker', char: 'K', label: 'Højttaler', say: 'Du kan mærke bassen i brystkassen. Og i tænderne.' },
          { id: 'barrier', char: 'b', label: 'Afspærring', say: 'Stålhegnet foran scenen. Bag det står vagterne i "graven" med ryggen til musikken.' },
          { id: 'seats', char: 'Z', label: 'Tribune', say: 'Tribunerne er fyldt helt op. Tusindvis af telefoner lyser som stjerner.' },
          { id: 'gate', char: 'G', label: 'Låge til graven' },
          { id: 'backstage', char: 'C', label: 'Backstage', say: 'Et tungt sort forhæng. Et skilt: "BACKSTAGE · KUN CREW". Bag det kan du høre en generator brumme.' },
          { id: 'foh', char: 'X', label: 'Lydpult', say: 'Lydpulten midt i salen. Hundredvis af knapper og små blinkende lys.' },
          { id: 'hbar', char: 'r', label: 'Bar', say: 'Øl 85 kr. Også herinde.' },
          { id: 'hbar', char: 'R', label: 'Bar' },
        ],
      },
    },
  },

  naestved: {
    name: 'Næstved',
    areas: {
      outside: {
        name: 'Næstved · Torvet ved stationen',
        outdoor: true,
        legend: NAESTVED,
        rows: [
          'rrrrrrrrRRRRRRRRRRRRrrrrrrrrrr',
          'bnbObnbnRRRRRRRRRRRRrrrrrrrrrr',
          'bnbnbnbnSLSLSPQSLSLSAaAaAaAaAa',
          'bnbDbnDnSLSLS[]SLSLSAaAfAaAeAa',
          ',,,,,,,,..i..__..i..,,,,,,,,,,',
          ',,j,,,,,............,,,,j,,,,,',
          '..............................',
          '......h...F......F............',
          '..........J......J...h........',
          '..o.o.o.o.o.o.o..o.o.o.o.o.o..',
          ',,,,j,,,,,,,,,,,,,,,,,,,,j,,,,',
          '~~~~~~~Ww~~~~~~~~~~~~~Vv~~~~~~',
          '------------------------------',
          '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
          ',,,,,j,,,,,,,,,,,j,,,,,,,,,j,,',
          'gttgttgttgttgttgttgttgttgttgtt',
        ],
        spawn: { start: { x: 3, y: 5, dir: 'down' }, door: { x: 14, y: 5, dir: 'down' }, kjaer: { x: 23, y: 4, dir: 'down' }, bodega: { x: 6, y: 4, dir: 'down' }, east: { x: 27, y: 6, dir: 'left' } },
        doors: [
          { x: 13, y: 3, w: 2, h: 1, to: 'inside', at: 'door', day: 8, locked: 'Næstved Politistation. På døren hænger et skilt: "Arkivet: ring på." Du har ikke noget at gøre her endnu.' },
          { x: 3, y: 3, w: 1, h: 1, place: 't_naestved', area: 'platform', at: 'stairs' }, // back to the trains
          { x: 23, y: 3, w: 1, h: 1, to: 'stue', at: 'door', day: 11, locked: 'Et skævt bindingsværkshus. På dørskiltet står der "S. &amp; T. Kjær". Ingen lukker op.' }, // day 11: Susanne's house
          // day 15: Bodega Kronen (the old brick house left of the station) and the road east to Skovbrynet (Poul Rask's house)
          { x: 6, y: 3, w: 1, h: 1, to: 'bodega', at: 'door', day: 15, locked: 'Bodega Kronen. Gardinerne er trukket for, og et skilt i døren siger: "Lukket i dag – quiz i morgen!"' },
          { x: 29, y: 5, w: 1, h: 3, to: 'skov', at: 'west', day: 15, locked: 'Vejen mod øst fører ud til villakvarteret Skovbrynet. Du har ikke noget at gøre derude.' },
        ],
        marker: { x: 14, y: 2 },
        glows: ['i', 'j'],
        objects: [
          { id: 'sign', char: 'P', label: 'Skilt', say: 'POLITI. Næstved Politistation. Et lille pilskilt peger nedad: "ARKIV".' },
          { id: 'sign', char: 'Q', label: 'Skilt', say: 'POLITI. Næstved Politistation. Et lille pilskilt peger nedad: "ARKIV".' },
          { id: 'clock', char: 'O', label: 'Stationsur', say: 'Stationsuret går tre minutter bagud. Det gør toget også, så det går lige op.' },
          { id: 'kjaerdoor', char: 'f', label: 'S. & T. Kjær', say: 'Et skævt bindingsværkshus med grøn dør. På dørskiltet: "S. &amp; T. Kjær".' },
          { id: 'timber', char: 'e', label: 'Gammelt hus', say: 'Et bindingsværkshus, så skævt, at døren må være tilpasset i hånden. Der lugter af æbleskiver.' },
          { id: 'xmastree', char: 'J', label: 'Juletræ', say: 'Et af torvets juletræer. Alle kuglerne hænger på den ene side. Nogen gav op halvvejs.' },
          { id: 'bench', char: 'h', label: 'Bænk', say: 'En bænk med en lille messingplade: "Til Lotte. Vi venter stadig. 2006."' },
          { id: 'bodegadoor', tiles: [[5, 3], [7, 3]], label: 'Bodega Kronen', say: 'Bodega Kronen. Et gammelt murstenshus med blyindfattede ruder og en messinglampe over døren. Indenfor kan du høre nogen grine.' },
        ],
      },
      inside: {
        name: 'Arkivet · Næstved Politi',
        legend: ARKIV,
        // a maze of shelves (s = top, f = front). The numbers, switches and darkness are in content/day8.js.
        rows: [
          '#########################',
          '#ffffffffffffffffffffsff#',
          '#::::::::::::::::::::s::#',
          '#::::::::::::::::::::s::#',
          '#::s::fffs::sffffff::f::#',
          '#::s:::::s::s:::::::::::#',
          '#::s:::::s::s:::::::::::#',
          '#fff::s::f::sfffffffff::#',
          '#:::::s:::::s:::::::::::#',
          '#:::::s:::::s:::::::::::#',
          '#::f::sffffff::s::s::fff#',
          '#:::::s::::::::s::s:::::#',
          '#:::::s::::::::s::s:::::#',
          '#::sfff::s::f::s::ffff::#',
          '#::s:::::s:::::s::::::::#',
          '#::s:::::s:::::s::::::::#',
          '#::f::sffffffffsffffff::#',
          '#:::::s::::::::s::::::::#',
          '#:::::s::::::::s::::::::#',
          '#::fffs::fffs::f::ffff::#',
          '#:::::s:::::s:::::::::::#',
          '#:::::s:::::s:::::::::::#',
          '##########::#############',
          '#WWWWWWWWW::WWWWWWWWWWWW#',
          '#QQQQ.............l.M...#',
          '#.......................#',
          '#....DDD................#',
          '#p....................T.#',
          '##########EE#############',
        ],
        spawn: { door: { x: 10, y: 27, dir: 'up' } },
        doors: [{ x: 10, y: 28, w: 2, h: 1, to: 'outside', at: 'door' }],
        objects: [
          { id: 'kartotek', char: 'Q', label: 'Kartotek', say: 'Et kartotek med hundredvis af små skuffer.' },
          { id: 'lamp', char: 'l', label: 'Arkitektlampe', say: 'En kraftig arkitektlampe.' },
          { id: 'desk', char: 'D', label: 'Gerdas skrivebord', say: 'Et skrivebord med en gammel regnemaskine.' },
          { id: 'coffee', char: 'M', label: 'Kaffeautomat', say: 'Kaffeautomaten tager kun tokroner fra før 1992. Gerda har en skål med dem.' },
          { id: 'xtree', char: 'T', label: 'Juletræ', say: 'Et lille juletræ, pyntet med papirclips og makuleret papir. Sagsakter fra 1964, hvis man kigger nøje.' },
          { id: 'plant', char: 'p', label: 'Plante', say: 'En plante, der aldrig har set solen. Den er af plastik. Gerda vander den alligevel.' },
        ],
      },
      // day 11: Susanne Kjær's living room. The stairs (top right) lead up to Lotte's room.
      stue: {
        name: 'Hos Susanne Kjær · Næstved',
        legend: KJAER,
        rows: [
          '##############',
          '#WWwWWWWWwWWW#',
          '#OO,,,{},,,X_#',
          '#,,,,,,,,,,x_#',
          '#,,,,RRRR,,,,#',
          '#p,,,RtuR,,,,#',
          '#,,,,ssss,,,,#',
          '#Q,,,,,,,,,K,#',
          '######EE######',
        ],
        spawn: { door: { x: 6, y: 7, dir: 'up' }, stairs: { x: 12, y: 4, dir: 'down' } },
        doors: [
          { x: 6, y: 8, w: 2, h: 1, to: 'outside', at: 'kjaer' },
          { x: 12, y: 2, w: 1, h: 2, to: 'vaerelse', at: 'stairs' },
        ],
        objects: [
          { id: 'k_shelf', char: 'O', label: 'Reol', say: 'Fotoalbum på rad og række. 1989, 1990, 1991 … og så stopper de i 2006.' },
          { id: 'k_tv', char: '{', label: 'Fjernsyn', say: 'Fjernsynet er slukket. Der ligger en fjernbetjening med tape om.' },
          { id: 'k_tv', char: '}', label: 'Fjernsyn' },
          { id: 'k_tree', char: 'X', label: 'Juletræ', say: 'Et lille kunstigt juletræ. Øverst sidder en hjemmelavet stjerne af pap. Der står "LOTTE 3.B" på bagsiden.' },
          { id: 'k_tree', char: 'x', label: 'Juletræ' },
          { id: 'k_table', char: 't', label: 'Sofabord', say: 'To kaffekopper. Den ene er urørt. Susanne har vist dækket op til to.' },
          { id: 'k_table', char: 'u', label: 'Sofabord' },
          { id: 'k_coats', char: 'Q', label: 'Knagerækken', say: 'En dunjakke, en paraply og en gammel grøn uniformsjakke med et Hjemmeværns-mærke på ærmet.' },
          { id: 'k_dresser', char: 'K', label: 'Kommode', say: 'En kommode med billeder i sølvrammer. Lotte på en hest. Lotte med tandbøjle. Lotte og en lille pige med fletninger: Maja.' },
          { id: 'k_plant', char: 'p', label: 'Plante', say: 'En julestjerne. Den har det bedre end de fleste julestjerner.' },
        ],
      },
      // day 12: upstairs at Næstved Politistation. Left: the observation room (dark, behind the one-way mirror).
      // Right: the interrogation room. The door between them is the gap in the wall at the bottom.
      forhoer: {
        name: 'Næstved Politistation · 1. sal',
        legend: FORHOER,
        rows: [
          '################',
          '#WWVWWWW#WWWWWW#',
          '#.......G......#',
          '#K......G..t...#',
          '#.......G......#',
          '#P......G......#',
          '#.......#......#',
          '#M.............#',
          '#.......#......#',
          '###EE###########',
        ],
        spawn: { door: { x: 3, y: 8, dir: 'up' } },
        doors: [{ x: 3, y: 9, w: 2, h: 1, to: 'outside', at: 'door' }],
        objects: [
          { id: 'f_mirror', char: 'G', label: 'Envejsspejl', say: 'Envejsspejlet. Herfra kan du se ind i forhørslokalet. Derinde ser han kun sig selv.' },
          { id: 'f_mon', char: 'V', label: 'Skærm', say: 'En skærm med optagelsen fra forhørslokalet. Den røde lampe lyser: REC.' },
          { id: 'f_cab', char: 'K', label: 'Arkivskab', say: 'Et arkivskab. Øverste skuffe: "FORHØR 2006". Den er tom.' },
          { id: 'f_pc', char: 'P', label: 'Computer', say: 'Vagtens computer. På skærmen: "Torben Kjær, 58. Anholdt 12/12 kl. 07:40. Sigtet: ingenting endnu."' },
          { id: 'f_coffee', char: 'M', label: 'Kaffemaskine', say: 'Kaffemaskinen har et skilt: "VIRKER (NÆSTEN)".' },
          { id: 'f_table', char: 't', label: 'Bordet', say: 'Et gråt bord med en mikrofon og et glas vand.' },
        ],
      },
      // ✏️ day 15: Bodega Kronen. The quiz, the darts, the bar. The day script is content/day15.js.
      bodega: {
        name: 'Bodega Kronen · Næstved',
        legend: BODEGA,
        music: 'bodega',
        rows: [
          '######################',
          '#WwWWwWMSSSSSSSMOoWQq#',
          '#J...W.........W...PP#',
          '#....bbbBbbAbBbb.....#',
          '#....................#',
          '#.htth...htth...hth..#',
          'D....................#',
          '#....................#',
          '#.huth...htth...htth.#',
          '#....................#',
          '#X..................J#',
          '#....................#',
          '##########EE##########',
        ],
        spawn: { door: { x: 10, y: 11, dir: 'up' }, back: { x: 1, y: 6, dir: 'right' } },
        doors: [
          { x: 10, y: 12, w: 2, h: 1, to: 'outside', at: 'bodega' },
          { x: 0, y: 6, w: 1, h: 1, to: 'gaard', at: 'door' },
        ],
        objects: [
          { id: 'b_win', char: 'w', label: 'Vindue', say: 'Blyindfattede ruder. Udenfor falder sneen stille over torvet.' },
          { id: 'b_shelf', char: 'S', label: 'Flaskereol', say: 'Snaps i alle farver. En flaske har et håndskrevet mærke: "Lis\' julesnaps – IKKE til salg."' },
          { id: 'b_mirror', char: 'M', label: 'Spejl', say: 'Et gammelt spejl med guldramme bag baren. Hele lokalet kan ses i det.' },
          { id: 'b_dart', char: 'O', label: 'Dartskive' },
          { id: 'b_chalk', char: 'o', label: 'Kridttavle' },
          { id: 'b_tv', char: 'Q', label: 'Quizskærm' },
          { id: 'b_tv', char: 'q', label: 'Quizskærm' },
          { id: 'b_podium', char: 'P', label: 'Quizpult' },
          { id: 'b_bar', char: 'b', label: 'Baren' },
          { id: 'b_bar', char: 'B', label: 'Fadølshaner' },
          { id: 'b_wreath', char: 'A', label: 'Adventskrans' },
          { id: 'b_juke', char: 'J', label: 'Jukebox' },
          { id: 'b_table', char: 't', label: 'Bord', say: 'Et bord med ølringe, en blyant og en stak tomme svarark.' },
          { id: 'b_table', char: 'u', label: 'Bord', say: 'Et bord med en skål peanuts og et quizsvarark, hvor nogen har skrevet "Ingen anelse" under alle svar.' },
          { id: 'b_tree', char: 'X', label: 'Juletræ', say: 'Et lille juletræ med glaskugler og en stjerne lavet af ølkapsler.' },
        ],
      },
      // day 15: the yard behind the bodega (the paper bins)
      gaard: {
        name: 'Gården bag Bodega Kronen',
        outdoor: true,
        legend: GAARD,
        rows: [
          'RRRRRRRRRRRRRR',
          'bnbnbDbnbnbnbn',
          '..............',
          'mm....j.....mm',
          '.....kk.......',
          'm............M',
          'tttttttttttttt',
        ],
        spawn: { door: { x: 5, y: 2, dir: 'down' } },
        doors: [{ x: 5, y: 1, w: 1, h: 1, to: 'bodega', at: 'back' }],
        glows: ['j'],
        objects: [
          { id: 'g_bin', char: 'm', label: 'Papircontainer' },
          { id: 'g_crates', char: 'k', label: 'Ølkasser', say: 'Tomme ølkasser, stablet til et tårn. Øverst sidder en snemand på størrelse med en kaffekop.' },
          { id: 'g_trash', char: 'M', label: 'Skraldespand', say: 'Restaffald. Det lugter af fiskefrikadeller. Det er ikke her.' },
        ],
      },
      // day 15: Skovbrynet, the quiet villa road east of the square: Poul Rask's house and carport
      skov: {
        name: 'Skovbrynet · Næstved',
        outdoor: true,
        legend: SKOV,
        rows: [
          'tttttttttttttttttttttttt',
          'tgrrrrrgggggrrrrrrgggggt',
          'tgrrrrrgggggrrrrrrCCCCgt',
          'tgbndnbgggggbNbdNbpTUpgt',
          'tgHH,HHgggggHx,,HHcccc,t',
          ',,j,,,,,,,,,,,,,,,,,,j,t',
          '~~~~~~~~~~~~~~~~~~~~~~~~',
          '------------------------',
          '~~~~~~~~~~~~~~~~~~~~~~~~',
          ',,,,,,,,,,,,,,,,,,,,,,,,',
          'tgggtgggtgggtgggtgggtggg',
        ],
        spawn: { west: { x: 1, y: 5, dir: 'right' }, car: { x: 4, y: 5, dir: 'right' } },
        doors: [{ x: 0, y: 5, w: 1, h: 5, to: 'outside', at: 'east' }],
        glows: ['j'],
        objects: [
          { id: 's_door', tiles: [[15, 3]], label: 'Hoveddør', say: 'En brun hoveddør med et messingskilt: "P. RASK".' },
          { id: 's_mail', char: 'x', label: 'Postkasse' },
          { id: 's_tarp', char: 'T', label: 'Presenning' },
          { id: 's_tarp', char: 'U', label: 'Presenning' },
          { id: 's_crutch', tiles: [[14, 3]], label: 'Ved døren' },
          { id: 's_nabodoor', tiles: [[4, 3]], label: 'Nabohuset', say: 'Nabohuset. Der er tændt lys i køkkenet og en adventsstjerne i vinduet.' },
          { id: 's_cport', char: 'C', label: 'Carport', say: 'En carport med bølgeblikstag. Der ligger sne på det hele, undtagen lige over bilen.' },
          { id: 's_cport', char: 'p', label: 'Carport' },
        ],
      },
      // day 11: Lotte's room, untouched since 2006
      vaerelse: {
        name: 'Lottes værelse',
        legend: KJAER,
        rows: [
          '############',
          '#WWkWwWWkWW#',
          '#YN,,,,,,AA#',
          '#y,,,,,,,,,#',
          '#,,,RRRR,,,#',
          '#,,,RRRR,,O#',
          '#DD,,,,,,,K#',
          '#_,,,,,,,,p#',
          '############',
        ],
        spawn: { stairs: { x: 2, y: 7, dir: 'right' } },
        doors: [{ x: 1, y: 7, w: 1, h: 1, to: 'stue', at: 'stairs' }],
        objects: [],
      },
    },
  },

  // ✏️ day 13: Frederiksberg Centret. Outside on the street (Emil's car), inside the centre at Christmas,
  // and behind the service door: the corridor and Bodil's workshop. The day script is content/day13.js.
  frb: {
    name: 'Frederiksberg Centret',
    areas: {
      outside: {
        name: 'Frederiksberg Centret · Falkoner Allé',
        outdoor: true,
        legend: FRB,
        rows: [
          'rrrrrrrkkkkkkkkkkkkkkkkRRRRRRR',
          'bnbnbnbKKKKKKKKKKKKKKKKEEEEEEE',
          'nbnbnbnKKKKKKKKKKKKKKKKEEEEEEE',
          'bnbdbnbKKKKKKKDDKKKKKKKEEEGGEE',
          ',,,,j,,,,,,,,,..,,,,,,j,,,,,,,',
          ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
          '~~~Ww~~~~~~~~~Vv~~~~~~~~~Xx~~~',
          '------------------------------',
          '~~~~~~~~Vv~~~~~~~~~~~~~~~~~~~~',
          ',,,,,,j,,,,h,,,,,,,,j,,,,,M++,',
          'gtgtgtgtgtgtgtgtgtgtgtgtgtgtgt',
        ],
        spawn: { start: { x: 25, y: 9, dir: 'left' }, door: { x: 14, y: 4, dir: 'down' } },
        doors: [
          { x: 14, y: 3, w: 2, h: 1, to: 'inside', at: 'door', day: 13, locked: 'Frederiksberg Centret. Juletravlhed, kø ved døren og en mand udklædt som nisse, der deler pebernødder ud. Du har ikke noget at lave her i aften.' },
          { x: 27, y: 9, w: 2, h: 1, place: 'm_frederiksberg', area: 'platform', at: 'stairs' },
        ],
        marker: { x: 15, y: 3 },
        glows: ['j'],
        objects: [
          { id: 'facade', char: 'K', label: 'Frederiksberg Centret', say: 'Frederiksberg Centret. Glasfacaden er fuld af julelys, og indenfor myldrer det med folk med poser.' },
          { id: 'facade', char: 'k', label: 'Frederiksberg Centret' },
          { id: 'car', char: 'W', label: 'Blå bil' },
          { id: 'car', char: 'w', label: 'Blå bil' },
          { id: 'redcar', char: 'V', label: 'Rød bil', say: 'En rød bil med et juletræ bundet fast på taget. Det er for stort.' },
          { id: 'redcar', char: 'v', label: 'Rød bil' },
          { id: 'othercar', char: 'C', label: 'Bil', say: 'En parkeret bil. Frosten har lagt sig som flormelis på forruden.' },
          { id: 'othercar', char: 'c', label: 'Bil' },
          { id: 'taxi', char: 'X', label: 'Taxa', say: 'En taxa holder og venter med motoren i gang. Chaufføren spiser en æbleskive.' },
          { id: 'taxi', char: 'x', label: 'Taxa' },
          { id: 'yard', char: 'G', label: 'Varelevering', say: 'VARELEVERING · KUN FOR PERSONALE. Bommen er nede, og der er et lille vagtrum bag den.' },
          { id: 'brodoor', char: 'd', label: 'Opgang', say: 'En opgang. På dørtelefonen: "J. HOLT · 3. th."' },
          { id: 'bench', char: 'h', label: 'Bænk', say: 'En bænk med en lille snedrive på. Ingen sidder her i aften.' },
          { id: 'metro', char: 'M', label: 'Metro', say: 'M – Frederiksberg. Metroen kører, når du vil hjem.' },
        ],
      },
      inside: {
        name: 'Frederiksberg Centret · Juletravlhed',
        legend: MALL,
        music: 'centret',
        amb: 'arena', // the murmur of a crowd
        rows: [
          '################################',
          'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
          'W1o11W2o22WWgGggWW3o33WqqqqqWZZW',
          'W............................ZZW',
          'W......................kkkkk...W',
          'W..............................W',
          'W..............ZZ.......Z..Z...W',
          'W..............ZZ..............W',
          'W..............................W',
          'W....ZZZ.......................W',
          'W..........................ZZZ.W',
          'W..........................ZZZ.P',
          'W.........ZZ...............ZZZ.W',
          'W..............................W',
          '###############EE###############',
        ],
        spawn: { door: { x: 15, y: 13, dir: 'up' }, vaerksted: { x: 30, y: 11, dir: 'left' } },
        doors: [
          { x: 15, y: 14, w: 2, h: 1, to: 'outside', at: 'door' },
          { x: 31, y: 11, w: 1, h: 1, to: 'vaerksted', at: 'door' }, // the service door: day13.js guards it
        ],
        objects: [
          { id: 'shop_book', char: '1', label: 'Boghandlen', say: 'Boghandlen. Kogebøger i stakke, og en kø helt ud til døren.' },
          { id: 'shop_book', tiles: [[2, 2]], label: 'Boghandlen' },
          { id: 'shop_cloth', char: '2', label: 'Tøjbutik', say: 'En tøjbutik. Udsalgsskiltet siger "−20 %". Prisskiltet siger noget andet.' },
          { id: 'shop_cloth', tiles: [[7, 2]], label: 'Tøjbutik' },
          { id: 'shop_toy', char: '3', label: 'Legetøjsbutik', say: 'En legetøjsbutik. En bamse i vinduet er større end de fleste børn.' },
          { id: 'shop_toy', tiles: [[19, 2]], label: 'Legetøjsbutik' },
          { id: 'gold', char: 'g', label: 'Guldsmed', say: 'Et smykkevindue. Ringe på mørkeblå fløjl. Gitteret er rullet ned.' },
          { id: 'golddoor', char: 'G', label: 'Gitteret' },
          { id: 'cafewall', char: 'q', label: 'Kaffebaren', say: 'To espressomaskiner, der hvæser i kor.' },
          { id: 'barista', char: 'k', label: 'Kaffebaren' },
          { id: 'booth', tiles: [[29, 3], [30, 3]], label: 'Fotoautomat' },
          { id: 'tree', tiles: [[15, 7], [16, 7], [14, 6], [17, 6], [14, 7], [17, 7]], label: 'Juletræet' },
          { id: 'cafetable', tiles: [[24, 6], [27, 6]], label: 'Cafébord', say: 'Et lille cafébord. Krummer, en serviet og en glemt vante.' },
          { id: 'wrap', tiles: [[5, 9], [6, 9], [7, 9]], label: 'Gaveindpakning' },
          { id: 'escalator', tiles: [[27, 10], [28, 10], [29, 10], [27, 12], [28, 12], [29, 12]], label: 'Rulletrappe', say: 'Rulletrappen til 1. sal. Et barn kører op ad den, der går ned. Det har det sjovt.' },
          { id: 'directory', tiles: [[10, 12], [11, 12]], label: 'Oversigtstavle' },
          { id: 'service', tiles: [[30, 11]], label: 'Kun personale' },
        ],
      },
      vaerksted: {
        name: 'Bag servicedøren · Bodil Guldsmeds værksted',
        legend: VAERK,
        rows: [
          '####################',
          '#WWWWWW#WWWWWWWWVWW#',
          '#......#.ZZ..ZZ..ZK#',
          '#.DP...#..........M#',
          '#..................#',
          '#......#..ZZZ......#',
          '#......#..........p#',
          '#EE#################',
        ],
        spawn: { door: { x: 2, y: 6, dir: 'up' } },
        doors: [{ x: 1, y: 7, w: 2, h: 1, to: 'inside', at: 'vaerksted' }],
        objects: [
          { id: 'bench', tiles: [[9, 2], [10, 2]], label: 'Arbejdsbord' },
          { id: 'engraver', tiles: [[13, 2], [14, 2]], label: 'Graveringsmaskine' },
          { id: 'safe', tiles: [[17, 2]], label: 'Pengeskab' },
          { id: 'w_cab', char: 'K', label: 'Skab', say: 'Små skuffer med etiketter: "LÅSE", "ØSKNER", "PERLER", "DIVERSE (IKKE ÅBN)".' },
          { id: 'w_coffee', char: 'M', label: 'Kaffemaskine', say: 'En gammel kaffemaskine. På den står der med tusch: "BODILS. RØR IKKE."' },
          { id: 'ringtable', tiles: [[10, 5], [11, 5], [12, 5]], label: 'Ringmål' },
          { id: 'cctv', char: 'V', label: 'Overvågning' },
          { id: 'guarddesk', tiles: [[2, 3], [3, 3]], label: 'Vagtens skranke' },
          { id: 'w_plant', char: 'p', label: 'Plante', say: 'En lille juleglad kaktus med en sløjfe om potten.' },
        ],
      },
    },
  },

  campus: {
    name: 'Søndre Campus',
    areas: {
      outside: {
        name: 'Søndre Campus · Karen Blixens Plads',
        outdoor: true,
        legend: CAMPUS,
        decorate: campusDecor,
        rows: [
          '########################################',
          '########################################',
          '########################################',
          '########################################',
          '############DD##########################',
          ',,,,j,,,,,,,,,,,,,,,,j,,,,,,,,,,,,j,,,,,',
          ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
          '..........F.......n.....................',
          '.hhhhhhhh.J....bbb.....s....hhhhhh......',
          '.hhhhhhhh..........kk.......hhhhhh..n...',
          '.hhchhchh..n...........s....hhchch......',
          '................T.......................',
          '.bbb......bbbb.......................M++',
          'gggggggggggggggggggggggggggg..........,,',
          'gggggggggggggggggggggggggggggggggggggggg',
        ],
        spawn: { start: { x: 38, y: 11, dir: 'up' }, door: { x: 12, y: 5, dir: 'down' } },
        doors: [
          { x: 12, y: 4, w: 2, h: 1, to: 'foyer', at: 'door', day: 17, locked: 'Bygning 22. Glasdørene er låst, og en lille skærm siger: "ADGANG KUN MED STUDIEKORT". Indenfor er der mørkt.' },
          { x: 38, y: 12, w: 2, h: 1, place: 'm_islandsbrygge', area: 'platform', at: 'stairs' },
        ],
        marker: { x: 13, y: 3.9 }, // (over the glass doors, under the canopy)
        glows: ['j'],
        objects: [
          { id: 'ku_sign', tiles: [[9, 4], [10, 4], [11, 4], [14, 4], [15, 4]], label: 'Bygning 22', say: 'Bygning 22. Lyse travertinplader, høje smalle vinduer og bånd af perforeret bronzemetal. Over glasdørene: KØBENHAVNS UNIVERSITET. På den lille røde plade: "22 · Studiebiblioteket i stuen".' },
          { id: 'b22', tiles: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [24, 4], [25, 4]], label: 'Bygning 22', say: 'Seks etager travertin. På tredje sal sidder der stadig nogen og læser. Det er eksamenstid.' },
          { id: 'libwin', tiles: [[16, 4], [17, 4], [18, 4], [20, 4], [21, 4], [22, 4], [23, 4]], label: 'Oplyst vindue', say: 'Gennem glasset: reoler, grønne læselamper og et lille plastikjuletræ. Studiebiblioteket.' },
          { id: 'libwinb', tiles: [[19, 4]], label: 'Vindue', say: 'Det her vindue er anderledes. Bagsiden af en reol står presset helt ind mod glasset. Man kan ikke se ind.' },
          { id: 'bridge', tiles: [[26, 4], [27, 4]], label: 'Gangbroen', say: 'En gangbro af glas mellem to bygninger. Under den er der en mørk passage. To studerende går over broen med kaffe i hånden.' },
          { id: 'mesh', tiles: [[28, 4], [29, 4], [30, 4], [31, 4], [32, 4], [33, 4], [34, 4], [35, 4], [36, 4], [37, 4], [38, 4], [39, 4]], label: 'Bygning 21 · medievæggen', say: 'Bygning 21. Hele facaden er et net af små lys – en medievæg, der viser kunst om aftenen. Lige nu skifter den mellem juletræer, hjerter og … en hund?' },
          { id: 'hill', char: 'h', label: 'Cykelbakke', say: 'En af cykelbakkerne på Karen Blixens Plads. Den er hul: indeni står der cykler i hundredvis. Ovenpå ligger sneen, og ned ad siden er der trin, hvor man sidder om sommeren.' },
          { id: 'cave', char: 'c', label: 'Cykelhule', say: 'En buet åbning ind i cykelbakken. Indenfor lyser det varmt som en lygte. Cykler i lange rækker, nogle med jul i kurven.' },
          { id: 'bed', char: 'b', label: 'Plantebed', say: 'Et lavt bed med græsser og stauder, som står og rasler i vinteren. Rimfrost på hvert eneste strå.' },
          { id: 'bikes', char: 'k', label: 'Cykler', say: 'To cykler, der ikke fik plads i bakken. Sneen har lagt sig på sadlerne som små hvide puder.' },
          { id: 'ku_tree', char: 'F', label: 'Juletræ', say: 'Et juletræ midt på pladsen med en seddel på stammen: "Glædelig jul og god eksamensperiode. Kh. Studenterrådet". Den sidste del er ikke ment som en trussel.' },
          { id: 'ku_tree', char: 'J', label: 'Juletræ' },
          { id: 'tree', char: 'T', label: 'Træ', say: 'Et ungt træ med sne på grenene. Om tyve år giver det skygge på pladsen.' },
          { id: 'bench', char: 'n', label: 'Bænk', say: 'En lang træbænk med sne på. Nogen har skrevet "EKSAMEN = 💀" med en finger i sneen.' },
          { id: 'snowpile', char: 's', label: 'Snebunke', say: 'En bunke sne, som viceværten har skubbet sammen. Den er større end en studerende.' },
          { id: 'faelled', char: 'g', label: 'Amager Fælled', say: 'Her begynder Amager Fælled: hvide bakker, tørt græs og mørke, så langt man kan se.' },
          { id: 'metro', char: 'M', label: 'Metro', say: 'M – Islands Brygge. Rambla\'en fører lige derhen. Metroen kører, når du vil hjem.' },
        ],
      },
      foyer: {
        name: 'Bygning 22 · Stueetagen',
        legend: KUFOYER,
        decorate: campusDecor,
        rows: [
          '####################',
          'WWNWWWOOOOWWLWWWSSWW',
          '|..................|',
          '|.K..............V.|',
          '|..................|',
          '|.hh..........p....|',
          '|..................|',
          '#########EE#########',
        ],
        spawn: { door: { x: 9, y: 6, dir: 'up' }, lib: { x: 12, y: 2, dir: 'down' } },
        doors: [
          { x: 9, y: 7, w: 2, h: 1, to: 'outside', at: 'door' },
          { x: 12, y: 1, w: 1, h: 1, to: 'bibliotek', at: 'door' },
        ],
        objects: [
          { id: 'notice', char: 'N', label: 'Opslagstavle', say: 'Opslag: "Værelse udlejes – kun ikkerygere", "Mistet: grøn termokop", "Julefrokost på Humaniora: tag dit eget glas". Og et kort over campus.' },
          { id: 'lockers', char: 'O', label: 'Skabe', say: 'Blå skabe med hængelåse. På et af dem står der med tusch: "Den, der tog min yoghurt: jeg ved, hvem du er."' },
          { id: 'libdoor', char: 'L', label: 'Studiebiblioteket · 22.0.11' },
          { id: 'stairs', char: 'S', label: 'Trappe', say: 'Trappen op til 1. sal. En kæde med et gult skilt: "LUKKET EFTER KL. 22".' },
          { id: 'bust', char: 'K', label: 'Buste', say: 'En buste i gips. Skiltet siger "Søren Kierkegaard (1813–1855)". Han ser ud, som om han også har eksamen i morgen.' },
          { id: 'vend', char: 'V', label: 'Automat', say: 'En automat med kaffe, kakao og "Studiekiks". Den tager kun kort. Den er også tom for kakao.' },
          { id: 'fbench', char: 'h', label: 'Bænk', say: 'En bænk, hvor man kan vente på, at eksamen går over.' },
          { id: 'fplant', char: 'p', label: 'Plante', say: 'En plante, der har overlevet mange eksamensperioder. Ikke uden ar.' },
        ],
      },
      bibliotek: {
        name: 'Studiebiblioteket · 22.0.11',
        legend: BIB,
        music: 'library',
        decorate: campusDecor,
        rows: [
          '##############################',
          'WwwWwwWwwWwwWwwWwwWwwWwwWwwWWW',
          '|..................rrrrrrrP..|',
          '|...................abcabcP..|',
          '|.abca.bcab..tu.ut...........|',
          '|............hh.hh...........|',
          '|............tu.ut..cabc.abca|',
          '|.bcab.abca..hh.hh...........|',
          '|............................|',
          '|...................bcab.vv.o|',
          '|.cabc.abca..................|',
          '|............................|',
          '|kddddC...........X........xg|',
          '|...............Q............|',
          '##############EE##############',
        ],
        spawn: { door: { x: 14, y: 13, dir: 'up' } },
        doors: [{ x: 14, y: 14, w: 2, h: 1, to: 'foyer', at: 'lib' }],
        objects: [
          ...Object.keys(SHELF_TILES).map((id) => ({ id, tiles: shelfTiles(id), label: 'Reol' })),
          { id: 'b_window', char: 'w', label: 'Vindue', say: 'Sort nat og sne udenfor. Du kan se dit eget spejlbillede – og hundens.' },
          { id: 'b_pillar', char: 'P', label: 'Søjle', say: 'En tyk betonsøjle. Den har stået her, siden bygningen blev bygget. Den kan ikke flyttes.' },
          { id: 'b_table', char: 't', label: 'Læsebord', say: 'Et langt læsebord med grønne bankerlamper. Der ligger stadig en glemt overstregningstusch.' },
          { id: 'b_table', char: 'u', label: 'Læsebord' },
          { id: 'b_desk', char: 'd', label: 'Skranken' },
          { id: 'b_pc', char: 'C', label: 'Katalog-pc' },
          { id: 'b_trolley', char: 'v', label: 'Bogvogn' },
          { id: 'b_copy', char: 'x', label: 'Kopimaskine' },
          { id: 'b_gap', char: 'g', label: 'Sprække' },
          { id: 'b_plan', char: 'Q', label: 'Flugtvejsplan' },
          { id: 'b_basket', char: 'k', label: 'Kattekurv' },
          { id: 'b_globe', char: 'o', label: 'Globus', say: 'En gammel globus. Sovjetunionen er der stadig. Det er Danmark også, heldigvis.' },
          { id: 'b_xtree', char: 'X', label: 'Juletræ', say: 'Et lille plastikjuletræ på gulvet. Pynten er papirklip af bogryge. Meget bibliotek.' },
        ],
      },
    },
  },

  laerkevej: {
    name: 'Lærkevej',
    areas: {
      outside: {
        name: 'Lærkevej · København NV',
        outdoor: true,
        legend: LV,
        rows: [
          'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
          'bnbnbnbnbnbnbnbnbnbnbnbnbnbnbn',
          'nbnbnbnbnbnbnbnbnbnbnbnbnbnbnb',
          'bnbnbDbnbnbnbnbnbnbnbnbnbdbnbn',
          'HHHHH,HHHHHHHHHHHHHH_HHHHHHHHH',
          ',,j,,,,,,,,,j,,,,,,,,m,,,,j,,H',
          ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,', // ✏️ no railing: you can walk out on the road
          '~~~~~~~Ww~~~~~~~~~~~~~~Uu~~~~~',
          '------------------------------',
          '~~~~~~~~~~~~~Vv~~~~~~~~~~~~~~~',
          ',,,,,j,,,,,,,,,,,j,,,,,,,,,j,,',
          'gttgttgttgttgttgttgttgttgttgtt',
        ],
        spawn: { start: { x: 2, y: 5, dir: 'right' }, door: { x: 20, y: 5, dir: 'down' }, home: { x: 5, y: 5, dir: 'down' } },
        doors: [
          { x: 20, y: 4, w: 1, h: 1, to: 'inside', at: 'door', day: 7, locked: 'Kældertrappen fører ned til en låst dør. Det er ikke din kælder.' }, // Maja's basement: opens on day 7
          { x: 5, y: 3, w: 1, h: 1, place: 'hjem', area: 'inside', at: 'door' }, // ✏️ her own front door: Lærkevej 10
          { x: 0, y: 5, w: 1, h: 1, place: 'norrebro', area: 'outside', at: 'from_lv' }, // ← back to Nørrebro St.
        ],
        marker: { x: 20.5, y: 4 },
        glows: ['j'],
        objects: [
          { id: 'steps', char: '_', label: 'Kældertrappe', say: 'En smal trappe ned til kælderen på Lærkevej 9. Det lugter af fugt og gammelt papir.' },
          { id: 'policecar', char: 'U', label: 'Politibil', say: 'En patruljevogn holder parkeret i gaden. Der er ingen i den.' }, // day7.js: Hassan's car
          { id: 'policecar', char: 'u', label: 'Politibil' },
          { id: 'bin', char: 'm', label: 'Skraldespand', say: 'En skraldespand. Nogen har smidt en hel bunke gamle aviser fra 2006 ud. Interessant – men gennemblødte.' },
          { id: 'doors', char: 'd', label: 'Opgang', say: 'En opgang. Navneskiltet er så slidt, at man ikke kan læse det.' },
          { id: 'homesign', tiles: [[4, 3]], label: 'Lærkevej 10', say: 'Lærkevej 10. Din opgang. Dit navn står på dørtelefonen – og nogen har tegnet en lille pote ved siden af.' },
        ],
      },
      inside: {
        name: 'Kælderen · Lærkevej 9',
        legend: KAELDER,
        rows: [
          '####################',
          '#WWRRRRXRRWW#FFFFFF#',
          '#...........#......#',
          '#B..........#..DD..#',
          '#B...cccc...,..cc..#',
          '#....cccc...#......#',
          '#BB.........#.SS..B#',
          '#B..........#......#',
          '######EE############',
        ],
        spawn: { door: { x: 6, y: 7, dir: 'up' } },
        doors: [{ x: 6, y: 8, w: 2, h: 1, to: 'outside', at: 'door' }],
        objects: [
          { id: 'wall', char: 'R', label: 'Researchvæg', say: 'Majas researchvæg. Billeder, udklip og noter – og røde snore, der er revet ned.' },
          { id: 'code', char: 'X', label: 'En seddel', say: 'En seddel med tal og streger, sat fast med fire nåle. Den eneste, der ikke er revet ned.' },
          { id: 'desk', char: 'D', label: 'Skrivebord', say: 'Et skrivebord med en mikrofon og en tom holder til en harddisk.' },
          { id: 'booth', char: 'F', label: 'Lydisolering', say: 'Optagerummet. Skumplader på alle vægge. Her er helt stille.' },
          { id: 'sofa', char: 'S', label: 'Sofa', say: 'En gammel sofa med et tæppe. Maja har sovet her mere end én gang.' },
          { id: 'boxes', char: 'B', label: 'Flyttekasser', say: 'Flyttekasser mærket "SANDBY 1", "SANDBY 2" og "SANDBY – IKKE ÅBN". De er alle åbnet.' },
        ],
      },
    },
  },
};

Object.assign(PLACES, STATION_PLACES, { sandby: SANDBY, snejbjerg: SNEJBJERG, glostrup: GLOSTRUP, kirkehyllinge: KIRKEHYLLINGE });

export function tileFor(legend, ch, x, y) {
  const t = legend[ch];
  if (typeof t === 'function') return t(x, y);
  return TILE[t] ?? TILE[legend['.']];
}

export function tilesOf(area, o) {
  if (o.tiles) return o.tiles;
  const out = [];
  area.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === o.char) out.push([x, y]); }));
  return out;
}
