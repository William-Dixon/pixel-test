// ✏️ GLOSTRUP (day 21): Fasanvænget, a quiet villa road five minutes from Glostrup Station.
//   outside  nr. 7 (Christmas lights), nr. 9 – Henrik Bach's house with the garage (one window lit: the timer),
//            nr. 11 – Gunhild, the neighbour. A little green with a bench and a snowman. Kasper and Hassan in a civil car.
//   hus      Henrik's house: the living room (the lamp and the radio on a timer), the study (desk, photo frame,
//            key board, bookcase), the hall and the kitchen.
//   garage   empty: the grey Volvo isn't here. An oil stain, a workbench, the recycling bin.
// The puzzles are in content/day21.js, the pictures in content/glostart.js.
import { glostrupDecor } from './glostart.js';

const GLO = {
  '.': 'SNOW', p: 'SNOWPATH', ',': 'SIDEWALK', '~': 'ROAD', '-': 'ROAD_H', T: 'STREE', H: 'SHEDGE', j: 'SLAMP',
  r: 'ROOF', b: 'WALL_brick', n: 'WINL_brick', N: 'WIND_brick', d: 'DOOR_brick', G: 'WALL_grey', x: 'MAILBOX', h: 'BENCH', m: 'BIN',
};
const HUS = {
  '#': 'IWALL_TOP', W: 'IWALL', w: 'IWINDOW', ',': 'WOOD', '.': 'FLOOR', R: 'F_RUG', S: 'F_SOFA', h: 'F_CHAIR', V: 'F_TV', O: 'F_SHELF',
  D: 'F_DESK', K: 'F_DRESSER', L: 'F_COATS', Q: 'F_COATS', l: 'F_NIGHT', g: 'F_COUNTER', G: 'F_STOVE', F: 'F_FRIDGE', E: 'EXIT_W',
};
const GARAGE = { '#': 'IWALL_TOP', W: 'CWALL', ',': 'CONC', K: 'KDESK', B: 'BOXES', m: 'BIN', E: 'EXIT_W' };

export const GLOSTRUP = {
  name: 'Glostrup',
  areas: {
    outside: {
      name: 'Fasanvænget · Glostrup', outdoor: true, weather: 'snow', music: 'glostrup', legend: GLO, decorate: glostrupDecor,
      rows: [
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
        'TTrrrrrrr....rrrrrrrrr...rrrrrrrTT',
        'TTrrrrrrr....rrrrrrrrr...rrrrrrrTT',
        'TTbnbdbnb....bnbdbNGGG...bnbdbnbTT',
        'TTHHHpHHH....HHHpHxppp...HHHpHHHTT',
        ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '----------------------------------',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        ',,,,,,j,,,,,,,,,,,,,,,,,,j,,,,,,,,',
        'T.......T.........h.......T......T',
        'T..T.............m.....T.........T',
        'T..........T.........T......T....T',
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      ],
      // nr. 7: x 2–8 (door 5,3) · nr. 9 (Henrik): x 13–18 (door 16,3), garage x 19–21 · nr. 11 (Gunhild): x 25–31 (door 28,3)
      spawn: { start: { x: 1, y: 7, dir: 'right' }, hus: { x: 16, y: 4, dir: 'down' } },
      doors: [
        { x: 0, y: 5, w: 1, h: 5, place: 't_glostrup', area: 'platform', at: 'stairs' }, // back to the station
      ],
      marker: { x: 16.5, y: 2 }, glows: ['j'],
      objects: [
        { id: 'gl_door', tiles: [[16, 3]], label: 'Fasanvænget 9' },
        { id: 'gl_garage', tiles: [[19, 3], [20, 3], [21, 3]], label: 'Garageporten' },
        { id: 'gl_win', tiles: [[14, 3]], label: 'Stuevindue' },
        { id: 'gl_dark', tiles: [[18, 3]], label: 'Vindue' },
        { id: 'gl_mail', char: 'x', label: 'Postkasse' },
        { id: 'gl_papers', tiles: [[16, 4]], label: 'Trappen' },
        { id: 'gl_n7', tiles: [[5, 3]], label: 'Fasanvænget 7', say: 'Nr. 7. Lyskæder i alle farver, en oppustelig rensdyr i forhaven og en seddel på døren: "Vi er hos mormor i Vejle – hilsen Asta & Malthe".' },
        { id: 'gl_n7w', tiles: [[3, 3], [7, 3]], label: 'Vindue', say: 'Et adventslys i vinduet hos nr. 7. Det står på 19. Nogen har glemt at slukke.' },
        { id: 'gl_n11', tiles: [[28, 3]], label: 'Fasanvænget 11', say: 'Nr. 11. En dørmåtte med "VELKOMMEN – OGSÅ TIL KATTE" og en lille julenisse på trappen.' },
        { id: 'gl_n11w', tiles: [[26, 3], [30, 3]], label: 'Vindue' },
        { id: 'gl_bench', char: 'h', label: 'Bænk', say: 'En bænk på den lille grønning. Under sneen: en messingplade. "Til minde om Birthe, der elskede fuglene." Du læser den to gange.' },
        { id: 'gl_bin', char: 'm', label: 'Skraldespand', say: 'En skraldespand ved grønningen. Hundeposer og et julekort, der er blæst væk fra nogens postkasse.' },
      ],
    },

    hus: {
      name: 'Fasanvænget 9 · Henrik Bachs hus', music: 'glostrup', amb: 'inside', legend: HUS, decorate: glostrupDecor,
      rows: [
        '##################',
        '#WWwWWWWW#WwWWWWW#',
        '#O,,,,,V,#D,,,,OO#',
        '#,,,,,,,l#,,,,,,,#',
        '#h,,RRR,,#,,,,,,K#',
        '#h,,RRR,,,,,,,,,L#',
        '#,,S,SS,,#,,,,,,,#',
        '####,#####,,,,,,Q#',
        '#gGF,,,,,,,,,,,,,#',
        '#########E#####E##',
      ],
      // living room x 1–8 (the lamp + timer on the night table at 8,3), study x 10–16 (desk 10,2 · shelves 15–16,2 ·
      // the dresser with Birthe's photo 16,4 · the key board 16,5), hall/kitchen below. Front door 9,9 · garage door 15,9
      spawn: { front: { x: 9, y: 8, dir: 'up' }, garage: { x: 15, y: 8, dir: 'up' } },
      doors: [
        { x: 9, y: 9, w: 1, h: 1, to: 'outside', at: 'hus' },
        { x: 15, y: 9, w: 1, h: 1, to: 'garage', at: 'hus' },
      ],
      objects: [
        { id: 'gh_timer', char: 'l', label: 'Lampen og radioen' },
        { id: 'gh_tv', char: 'V', label: 'Fjernsyn', say: 'Et fladskærms-tv. Støv på skærmen. Fjernbetjeningen ligger lige ud for lænestolen, helt parallelt med bordkanten.' },
        { id: 'gh_shelfl', tiles: [[1, 2]], label: 'Reol', say: 'Krimier. Rigtig mange krimier. Sorteret efter forfatter. Ingen af dem ser læst ud.' },
        { id: 'gh_chair', char: 'h', label: 'Lænestol', say: 'En brun læderlænestol med fodskammel. Et hjemmestrikket tæppe ligger foldet på armlænet. Det er ikke hans stil. Det har været en andens.' },
        { id: 'gh_sofa', char: 'S', label: 'Sofa', say: 'En sofa, ingen har siddet i. Puderne står på spidsen.' },
        { id: 'gh_desk', char: 'D', label: 'Skrivebordet' },
        { id: 'gh_books', tiles: [[15, 2], [16, 2]], label: 'Bogreolen' },
        { id: 'gh_frame', char: 'K', label: 'Kommoden' },
        { id: 'gh_keys', char: 'L', label: 'Nøglebrættet' },
        { id: 'gh_coats', char: 'Q', label: 'Knagerækken', say: 'Knagerækken i entréen. En regnfrakke, en kasket og en tom bøjle. Ovenover en hylde med tre par handsker – og en tom plads, hvor der har ligget et fjerde.' },
        { id: 'gh_fridge', char: 'F', label: 'Køleskab' },
        { id: 'gh_kitchen', tiles: [[1, 8], [2, 8]], label: 'Køkkenet', say: 'Et lille køkken. To kopper i opvaskestativet, tørre for længst. Et viskestykke med "Glostrup Badminton 1994".' },
        { id: 'gh_win', char: 'w', label: 'Vindue', say: 'Gennem vinduet: Fasanvænget i sne. Gunhild står bag sit gardin i nr. 11 og lader, som om hun vander blomster.' },
      ],
    },

    garage: {
      name: 'Fasanvænget 9 · Garagen', music: 'glostrup', amb: 'inside', legend: GARAGE, decorate: glostrupDecor,
      rows: [
        '############',
        '#WWWWWWWWWW#',
        '#KK,,,,,,,B#',
        '#,,,,,,,,,,#',
        '#,,,,,,,,,,#',
        '#,,,,,,,,,m#',
        '######E#####',
      ],
      spawn: { hus: { x: 6, y: 5, dir: 'up' } },
      doors: [{ x: 6, y: 6, w: 1, h: 1, to: 'hus', at: 'garage' }],
      objects: [
        { id: 'gg_bench', char: 'K', label: 'Arbejdsbænken' },
        { id: 'gg_boxes', char: 'B', label: 'Kasser' },
        { id: 'gg_bin', char: 'm', label: 'Genbrugsspanden' },
        { id: 'gg_spot', tiles: [[4, 3], [5, 3], [6, 3], [7, 3], [4, 4], [5, 4], [6, 4], [7, 4]], label: 'Hvor bilen stod' },
        { id: 'gg_port', tiles: [[3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1]], label: 'Garageporten', say: 'Garageporten indefra. Låst med en slå. Der er tørre saltrander på betonen foran den – fra hjul, der kom ind en vinterdag og aldrig kørte ud igen. Eller kørte ud og aldrig kom tilbage.' },
      ],
    },
  },
};
