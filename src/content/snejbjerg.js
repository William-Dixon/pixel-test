// ✏️ SNEJBJERG (days 19–20): a small village west of Herning. The lokaltog stops here.
// The street: Brugsen, the white church, Snejbjerg Rideskole (the riding school) and the paddock.
// East along Engvej, behind the paddock: a small red house (Engvej 3). The puzzles are in content/day19.js,
// the big pictures (church, signs, horses, lights) in content/snejart.js.
import { snejDecor } from './snejart.js';
import { lotteDecor } from './lotteart.js';

// the street: snow everywhere, brick houses, the church block (K, drawn over by snejart.js), the stable (red barn)
const SNJ = {
  '.': 'SNOW', p: 'SNOWPATH', ',': 'SIDEWALK', '~': 'ROAD', '-': 'ROAD_H', T: 'STREE', H: 'SHEDGE', f: 'FENCE', j: 'SLAMP',
  r: 'ROOF', b: 'WALL_brick', n: 'WINL_brick', d: 'DOOR_brick', D: 'DOORWAY_brick',
  R: 'SROOF', B: 'BARN', W: 'BARN_W', G: 'BARN_D', K: 'WALL_stone', F: 'XTREE_T', J: 'XTREE_B', h: 'BENCH', x: 'MAILBOX', m: 'BIN',
};
// Brugsen: shelves, the counter, the notice board, the coffee machine
const SHOP = {
  '#': 'IWALL_TOP', W: 'IWALL', w: 'IWINDOW', B: 'BOARD', '.': 'FLOOR', ',': 'WOOD', S: 'BO_SHELF', D: 'DESK', M: 'COFFEE',
  K: 'CABINET', T: 'XTREE_IN', p: 'PLANT', E: 'EXIT',
};
// the stable: boxes with straw, bars in front, the tack room (sadelrummet) on the right, Kirsten's desk
const STALD = {
  '#': 'BTOP', w: 'BWALL', i: 'BWALL_W', '.': 'BFLOOR', '|': 'STALL', '%': 'BBARS', ',': 'STRAW', E: 'BEXIT', B: 'BOARD', D: 'DESK', L: 'STALL',
};

// ✏️ day 20: inside Engvej 3 – Lotte's kitchen and living room (the tiled stove, rosettes, the table where she tells it all)
const LOTTE = {
  '#': 'IWALL_TOP', W: 'IWALL', w: 'IWINDOW', ',': 'WOOD', g: 'F_COUNTER', G: 'F_STOVE', '~': 'F_COUNTER_SINK', F: 'F_FRIDGE',
  K: 'F_DRESSER', O: 'F_SHELF', p: 'F_PLANT', t: 'F_TABLE', '^': 'F_CHAIR_N', v: 'F_CHAIR_S', '<': 'F_CHAIR_W', '>': 'F_CHAIR_E',
  R: 'F_RUG', S: 'F_SOFA', b: 'F_BASKET', E: 'EXIT_W',
};

const stable = { music: 'snejbjerg', amb: 'insideSnow' };

export const SNEJBJERG = {
  name: 'Snejbjerg',
  areas: {
    outside: {
      name: 'Snejbjerg · Hovedgaden', outdoor: true, weather: 'snow', music: 'snejbjerg', legend: SNJ, decorate: snejDecor,
      rows: [
        'TTTrrrrrrrrTKKKKKKKTRRRRRRRRRRRRTrrrrrrT',
        'TTTrrrrrrrrTKKKKKKKTRRRRRRRRRRRRTrrrrrrT',
        'TTTbnbnnbnbTKKKKKKKTBWBBWBBWBBWBTbnbbnbT',
        'TTTbnbDbnbbTKKKKKKKTBWBBWGGWBBWBTbndbnbT',
        ',,,,,,,,,,,j,,,,,,,j,,,,,,,,,,,,j,,,,,x,',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '----------------------------------------',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        ',,,,,,,,,,,,,,,,,,,,,,,,j,,,,,,,,,,,,,,,',
        'TTfffffffff.fffffffffffT..F...h..ppppppp',
        'T.f.........f.........f...J......p.....p',
        'T.f...................f..........p.....p',
        'T.f...................f....m.....p.....p',
        'T.fffffffffffffffffffff.....TT...pppppp.',
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      ],
      // the paddock: x 2–22, y 9–13 (the gate is the gap at 11,9 – Pjevs goes back in there)
      spawn: { start: { x: 1, y: 6, dir: 'right' }, brugsen: { x: 6, y: 4, dir: 'down' }, stald: { x: 25, y: 4, dir: 'down' }, engvej: { x: 38, y: 11, dir: 'left' } },
      doors: [
        { x: 0, y: 4, w: 1, h: 5, place: 't_snejbjerg', area: 'platform', at: 'stairs' }, // back to the trinbræt
        { x: 6, y: 3, w: 1, h: 1, to: 'brugsen', at: 'door' },
        { x: 25, y: 3, w: 2, h: 1, to: 'stald', at: 'door' },
        { x: 39, y: 10, w: 1, h: 3, to: 'engvej', at: 'west', day: 19, locked: 'Engvej fører ud mellem markerne. Der er kun mørke derude – og et par huse med lys i vinduerne.' },
      ],
      marker: { x: 25.5, y: 2 }, glows: ['j'],
      objects: [
        { id: 'sj_church', tiles: [[12, 3], [13, 3], [14, 3], [15, 3]], label: 'Snejbjerg Kirke' },
        { id: 'sj_church_side', tiles: [[16, 3], [17, 3], [18, 3]], label: 'Kirken' },
        { id: 'sj_house', tiles: [[35, 3]], label: 'Et hus', say: 'Et gult murstenshus med en adventsstjerne i vinduet. På dørskiltet står der "Familien Kjeldsen". Inde fra stuen lyder Disney Sjov.' },
        { id: 'sj_shopwin', tiles: [[4, 3], [8, 3]], label: 'Brugsens vindue' },
        { id: 'sj_stablewin', tiles: [[21, 3], [24, 3], [27, 3], [30, 3]], label: 'Staldvindue' },
        { id: 'sj_paddock', tiles: [[5, 9], [8, 9], [15, 9], [19, 9], [2, 11], [22, 11]], label: 'Folden' },
        { id: 'sj_gate', tiles: [[11, 9]], label: 'Låge til folden' },
        { id: 'sj_xtree', char: 'F', label: 'Byens juletræ' },
        { id: 'sj_xtree', char: 'J', label: 'Byens juletræ' },
        { id: 'sj_bench', char: 'h', label: 'Bænk', say: 'En bænk med en pude af sne. Nogen har skrevet "S + M" i den med en finger.' },
        { id: 'sj_mail', char: 'x', label: 'Postkasse', say: 'En rød postkasse. "Sidste tømning 10:00". Der står også "God jul" med tusch – det er ikke Postnords skrift.' },
        { id: 'sj_bin', char: 'm', label: 'Skraldespand', say: 'En skraldespand med låg. Under låget: en tom æbleskivepose fra julemarkedet.' },
        { id: 'sj_sign', tiles: [[39, 9], [33, 9]], label: 'Vejskilt' },
      ],
    },

    brugsen: {
      name: 'Brugsen · Snejbjerg', music: 'snejbjerg', amb: 'inside', legend: SHOP, decorate: snejDecor,
      rows: [
        '################',
        '#WWBWWwWWWwWWWW#',
        '#.............M#',
        '#SS.SS.....DDD.#',
        '#SS.SS.........#',
        '#.........T....#',
        '#SS.SS.....p.KK#',
        '#SS.SS.........#',
        '#######EE#######',
      ],
      spawn: { door: { x: 7, y: 7, dir: 'up' } },
      doors: [{ x: 7, y: 8, w: 2, h: 1, to: 'outside', at: 'brugsen' }],
      objects: [
        { id: 'sj_notice', char: 'B', label: 'Opslagstavlen' },
        { id: 'sj_shelf', tiles: [[1, 3], [2, 3], [1, 4], [2, 4]], label: 'Reol', say: 'Rugbrød, leverpostej i bakke og en hel hylde med "Snejbjerg-honning". Glassene har håndskrevne etiketter.' },
        { id: 'sj_shelf2', tiles: [[4, 3], [5, 3], [4, 4], [5, 4]], label: 'Reol', say: 'Julehylden: pebernødder, risengrød på dåse, glimmer og fire slags juleøl fra Herning.' },
        { id: 'sj_shelf3', tiles: [[1, 6], [2, 6], [1, 7], [2, 7]], label: 'Reol', say: 'Grøntsager. En hel kasse gulerødder med et skilt: "Til mennesker OG heste – 10 kr. posen".' },
        { id: 'sj_shelf4', tiles: [[4, 6], [5, 6], [4, 7], [5, 7]], label: 'Reol', say: 'Hundemad, kattemad og hestegodbidder med æblesmag. Fluffy … kigger meget længe på hundemaden.' },
        { id: 'sj_counter', char: 'D', label: 'Disken' },
        { id: 'sj_coffee', char: 'M', label: 'Kaffemaskine', say: 'En kaffemaskine med et skilt: "Kaffe ud af huset 15 kr. – betal hos Jytte (eller i bøssen)".' },
        { id: 'sj_tree', char: 'T', label: 'Juletræ', say: 'Et lille juletræ fuldt af ønskesedler fra børnene i Snejbjerg. "Kære julemand. Jeg vil gerne have en pony. Eller en hamster. – Asger, 6".' },
        { id: 'sj_freezer', char: 'K', label: 'Frysedisk', say: 'Frysedisken. Flæskesteg, ænder og is. Én and har et gult mærke: "Reserveret: Kirsten (rideskolen)".' },
        { id: 'sj_plant', char: 'p', label: 'Julestjerne', say: 'En julestjerne i en potte med guldpapir. Den har tabt de fleste blade, men den kæmper.' },
      ],
    },

    stald: {
      name: 'Snejbjerg Rideskole · Stalden', ...stable, legend: STALD, decorate: snejDecor,
      rows: [
        '##########################',
        '#wwwwwwwwwwwwwBwwiwwwwwww#',
        '#,,|,,|,,|,,|.....|......#',
        '#,,|,,|,,|,,|.....|......#',
        '#%%|%%|%%|%%|.....|......#',
        '#.................|||L|||#',
        '#........................#',
        '#..............DD........#',
        '#........................#',
        '#........................#',
        '#####EE###################',
      ],
      // the four boxes (x 1–2, 4–5, 7–8, 10–11): PJEVS (empty – he's out), SIGURD, FREJA, NOVA
      // the tack room (sadelrummet): x 19–24, y 2–4, behind the locked door at 21,5
      spawn: { door: { x: 5, y: 9, dir: 'up' } },
      doors: [{ x: 5, y: 10, w: 2, h: 1, to: 'outside', at: 'stald' }],
      objects: [
        { id: 'sj_board', char: 'B', label: 'Staldtavlen' },
        { id: 'sj_desk', char: 'D', label: 'Kirstens skrivebord' },
        { id: 'sj_box0', tiles: [[1, 4], [2, 4]], label: 'Boks: PJEVS' },
        { id: 'sj_box1', tiles: [[4, 4], [5, 4]], label: 'Boks: SIGURD' },
        { id: 'sj_box2', tiles: [[7, 4], [8, 4]], label: 'Boks: FREJA' },
        { id: 'sj_box3', tiles: [[10, 4], [11, 4]], label: 'Boks: NOVA' },
        { id: 'sj_tackdoor', char: 'L', label: 'Sadelrummet' },
        { id: 'sj_racks', tiles: [[19, 2], [20, 2], [21, 2], [22, 2], [23, 2], [24, 2]], label: 'Sadelholderne' },
        { id: 'sj_window', char: 'i', label: 'Vindue', say: 'Gennem det rimede vindue: folden, sneen og lyset fra kirken. Pjevs\' fodspor går i ring derude.' },
      ],
    },

    engvej: {
      name: 'Engvej · Snejbjerg', outdoor: true, weather: 'snow', music: 'snejbjerg', legend: SNJ, decorate: snejDecor,
      rows: [
        'TTTTTTTTTTTTTTTTTTTTTT',
        'T......rrrrrrr...TT..T',
        'T......rrrrrrr....T..T',
        'T......bnbdbnb.......T',
        'T..HHHHHHx.HHHH......T',
        'T.........p..........T',
        '..........p..........T',
        'ppppppppppp..........T',
        '.....................T',
        'ffffffff.............T',
        'TTTTTTTTTTTTTTTTTTTTTT',
      ],
      spawn: { west: { x: 1, y: 7, dir: 'right' }, door: { x: 10, y: 4, dir: 'down' } },
      doors: [{ x: 0, y: 6, w: 1, h: 3, to: 'outside', at: 'engvej' }], // (the front door of nr. 3 is opened by day20.js: E on it)
      glows: [],
      objects: [
        { id: 'sj_ldoor', tiles: [[10, 3]], label: 'Engvej 3' },
        { id: 'sj_lwin', tiles: [[8, 3], [12, 3]], label: 'Vindue' },
        { id: 'sj_lmail', char: 'x', label: 'Postkasse' },
        { id: 'sj_lhedge', tiles: [[4, 4], [6, 4], [12, 4], [14, 4]], label: 'Hæk', say: 'En klippet bøgehæk med brune blade, der aldrig rigtig falder af. Hækken er klippet helt lige. Nogen her holder af orden.' },
      ],
    },

    // ✏️ day 20: Engvej 3 inside. Kitchen on the left (the table with the shoebox), the tiled stove (kakkelovn) in the middle,
    // the living room on the right with Lene's rosettes over the shelves. The pictures are drawn by content/lotteart.js.
    lotte: {
      name: 'Engvej 3 · Lottes køkken', music: 'lotte', amb: 'homeSnow', legend: LOTTE, decorate: lotteDecor,
      rows: [
        '################',
        '#WWwWWWWWWWwWWW#',
        '#gG~gF,K,,OO,p,#',
        '#,,,,,,,,,,,,,,#',
        '#,,^,,,,,,,RRR,#',
        '#,<tt>,,,,,RRR,#',
        '#,,v,,,,,,,,,,,#',
        '#,,,,,,,,,,SSS,#',
        '#,,,,,,,,,,,,,b#',
        '#######E########',
      ],
      spawn: { door: { x: 7, y: 8, dir: 'up' } },
      doors: [{ x: 7, y: 9, w: 1, h: 1, to: 'engvej', at: 'door' }],
      objects: [
        { id: 'lo_table', char: 't', label: 'Køkkenbordet' },
        { id: 'lo_stove', char: 'K', label: 'Kakkelovnen' },
        { id: 'lo_shelf', char: 'O', label: 'Rosetterne' },
        { id: 'lo_kitchen', tiles: [[1, 2], [2, 2], [3, 2], [4, 2]], label: 'Køkkenet' },
        { id: 'lo_fridge', char: 'F', label: 'Køleskab', say: 'Køleskabet. Mælk, æg fra hønsene, en halv rugbrød og en seddel med magnet: "Nova: 2 gulerødder + kram". Seddlen er fem uger gammel.' },
        { id: 'lo_window', char: 'w', label: 'Vindue', say: 'Gennem vinduet: mørke marker, sne og for enden af Engvej to små lys – Hassans civile bil med motoren slukket.' },
        { id: 'lo_sofa', char: 'S', label: 'Sofa', say: 'En slidt grøn sofa med et hjemmestrikket tæppe. Der ligger en strikkepind med en halvfærdig hue i en kurv ved siden af.' },
        { id: 'lo_basket', char: 'b', label: 'En kurv', say: 'En stor flettet kurv med et tæppe. Der har ikke ligget en hund i den i mange år – men den står der stadig.' },
        { id: 'lo_plant', char: 'p', label: 'Julestjerne', say: 'En julestjerne i en potte, pakket ind i guldpapir. Den har det bedre end den i Brugsen.' },
        { id: 'lo_rug', char: 'R', label: 'Kludetæppe', say: 'Et kludetæppe i rødt og brunt. Hjemmevævet. Det ligger helt lige.' },
      ],
    },
  },
};
