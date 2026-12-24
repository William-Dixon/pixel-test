// ✏️ The transit network: metro stops, train stations, and the red routes drawn on the maps.
//
// How travelling works:
// - Rigspolitiet has its own metro stop (Polititorvet). Walk down the stairs on the square.
// - Down on any platform, walk to the metro map on the wall and pick a stop.
// - You arrive on that stop's platform, walk up the stairs, and walk to the place.
// - Trains leave from København H: take the metro there, walk up into the hall,
//   and use the big departure board. Snejbjerg is reached by local train from Herning.
//
// Coordinates are [longitude, latitude] (real positions, so the lines sit right on the maps).

// ---------- stops you can travel to ----------
// kind: metro | train · net: which map you pick it on · exit: where the stairs/door lead
// look: wall style (g granite, w white tiles, b blue tiles, c concrete, r red tiles, k dark glass),
//       floor (g light, d dark), stairs side, and a few posters – so every stop looks different
export const STOPS = {
  m_polititorvet: {
    name: 'Polititorvet', sign: 'POLITITORVET', kind: 'metro', net: 'metro', lines: ['M4'], ll: [12.5560, 55.6680],
    exit: { place: 'rigspolitiet', area: 'outside', at: 'start' },
    look: { wall: 'b', floor: 'g', stairs: 'left', posters: ['savnet', 'podcast'], pillars: [5, 16] },
    about: 'Polititorvet. Metrostationen lige uden for Politigården. Herfra kører M4 til København H og videre.',
  },
  m_kbh: {
    name: 'København H', sign: 'KØBENHAVN H', kind: 'metro', net: 'metro', lines: ['M3', 'M4'], ll: [12.5655, 55.6726],
    exit: { place: 't_kbh', area: 'hall', at: 'metro' },
    look: { wall: 'g', floor: 'd', stairs: 'right', posters: ['tivoli', 'savnet', 'concert'], pillars: [4, 9, 14] },
    about: 'København H. Gå op ad trappen til banegårdshallen – derfra går togene til resten af landet.',
  },
  m_raadhus: {
    name: 'Rådhuspladsen', sign: 'RÅDHUSPLADSEN', kind: 'metro', net: 'metro', lines: ['M3', 'M4'], ll: [12.5694, 55.6763],
    exit: { place: 'taget', area: 'outside', at: 'start' },
    look: { wall: 'r', floor: 'g', stairs: 'left', posters: ['tivoli', 'tivoli', 'podcast'], pillars: [7, 13] },
    about: 'Rådhuspladsen. Op ad trappen ligger H.C. Andersens Boulevard og Tivoli.',
  },
  m_norrebro: {
    name: 'Nørrebro', sign: 'NØRREBRO', kind: 'metro', net: 'metro', lines: ['M3'], ll: [12.5375, 55.7005],
    exit: { place: 'norrebro', area: 'outside', at: 'start' },
    look: { wall: 'c', floor: 'd', stairs: 'right', posters: ['concert', 'savnet', 'podcast'], pillars: [6, 12] },
    about: 'Nørrebro. Op ad trappen er Nørrebro St. under S-togsbanen. Mågevej og Lærkevej – hvor du bor – ligger i gåafstand.',
  },
  m_trianglen: {
    name: 'Trianglen', sign: 'TRIANGLEN', kind: 'metro', net: 'metro', lines: ['M3'], ll: [12.5765, 55.6990],
    exit: { place: 'riget', area: 'outside', at: 'start' },
    look: { wall: 'w', floor: 'g', stairs: 'left', posters: ['podcast', 'concert'], pillars: [8, 14] },
    about: 'Trianglen. Op ad trappen og hen ad Blegdamsvej ligger Rigshospitalet.',
  },
  m_frederiksberg: {
    name: 'Frederiksberg', sign: 'FREDERIKSBERG', kind: 'metro', net: 'metro', lines: ['M1', 'M2', 'M3'], ll: [12.5317, 55.6812],
    exit: { place: 'frb', area: 'outside', at: 'start' },
    look: { wall: 'g', floor: 'g', stairs: 'right', posters: ['tivoli', 'concert', 'savnet'], pillars: [5, 10, 15] },
    about: 'Frederiksberg. Op ad trappen ligger Frederiksberg Centret.',
  },
  m_islandsbrygge: {
    name: 'Islands Brygge', sign: 'ISLANDS BRYGGE', kind: 'metro', net: 'metro', lines: ['M1'], ll: [12.5853, 55.6635],
    exit: { place: 'campus', area: 'outside', at: 'start' },
    look: { wall: 'w', floor: 'd', stairs: 'left', posters: ['podcast', 'savnet'], pillars: [6, 15] },
    about: 'Islands Brygge. Op ad trappen og ned mod havnen ligger Københavns Universitet, Søndre Campus.',
  },
  m_oerestad: {
    name: 'Ørestad', sign: 'ØRESTAD', kind: 'metro', net: 'metro', lines: ['M1'], ll: [12.5763, 55.6290], edge: true,
    exit: { place: 'arena', area: 'outside', at: 'start' },
    look: { wall: 'k', floor: 'g', stairs: 'right', posters: ['concert', 'concert', 'podcast'], pillars: [7, 12] },
    about: 'Ørestad. Metroen kører oppe på en bro herude. Royal Arena ligger lige ved siden af.',
  },

  // ---------- trains (picked on the big board at København H, or on any station platform) ----------
  t_kbh: {
    name: 'København H', sign: 'KØBENHAVN H', kind: 'hall', net: 'rail', ll: [12.5655, 55.6726],
    exit: null, // the hall: stairs down to the metro
    about: 'Hovedbanegården. Herfra går togene til resten af landet.',
  },
  t_glostrup: {
    name: 'Glostrup', sign: 'GLOSTRUP', kind: 'train', net: 'rail', lines: ['S-tog'], ll: [12.4030, 55.6650],
    exit: { place: 'glostrup', area: 'outside', at: 'start' }, day: 21,
    locked: '<b>Glostrup</b><br><br>Villaveje, hække og lyskæder. Du går et stykke op ad Hovedvejen og vender om. Der er ikke noget for dig her endnu.',
    look: { wall: 'grey', variant: 0 },
    about: 'Glostrup Station. S-toget til København H kører hvert 10. minut.',
  },
  t_kirkehyllinge: {
    name: 'Kirke Hyllinge', sign: 'KIRKE HYLLINGE', kind: 'train', net: 'rail', lines: ['Regionaltog'], ll: [11.93, 55.72],
    exit: { place: 'kirkehyllinge', area: 'outside', at: 'start' }, day: 24,
    locked: '<b>Kirke Hyllinge</b><br><br>Marker, en hvid kirke og en vej, der forsvinder ned mod fjorden. Der er ikke noget for dig her endnu.',
    look: { wall: 'brick', variant: 1 },
    about: 'Kirke Hyllinge. En lille station med ét spor, marker og en enkelt lygtepæl.',
  },
  t_naestved: {
    name: 'Næstved', sign: 'NÆSTVED', kind: 'train', net: 'rail', lines: ['Regionaltog'], ll: [11.760, 55.229],
    exit: { place: 'naestved', area: 'outside', at: 'start' },
    look: { wall: 'brick', variant: 0 },
    about: 'Næstved Station. Den gamle røde banegård fra 1870.',
  },
  t_sandby: {
    name: 'Sandby', sign: 'SANDBY', kind: 'train', net: 'rail', lines: ['Lokaltog'], ll: [11.58, 55.29],
    exit: { place: 'sandby', area: 'outside', at: 'start' },
    look: { wall: 'stone', variant: 1 },
    about: 'Sandby. Et trinbræt ved landevejen. Man kan lugte havet herfra.',
  },
  t_herning: {
    name: 'Herning', sign: 'HERNING', kind: 'train', net: 'rail', lines: ['Intercity', 'Lokaltog'], ll: [8.9787, 56.1365],
    exit: null, msg: 'Herning er bare et skift. Snejbjerg-toget kører fra samme perron – brug tavlen.',
    look: { wall: 'grey', variant: 0 },
    about: 'Herning Station. Intercity til København og lokaltog til Snejbjerg.',
  },
  t_snejbjerg: {
    name: 'Snejbjerg', sign: 'SNEJBJERG', kind: 'train', net: 'herning', lines: ['Lokaltog'], ll: [8.8965, 56.1322],
    exit: { place: 'snejbjerg', area: 'outside', at: 'start' },
    look: { wall: 'brick', variant: 1 },
    about: 'Snejbjerg. Et lille trinbræt vest for Herning.',
  },
};

// The Herning platform board can pick Snejbjerg too (two maps: Danmark + Herning)
export const BOARDS = {
  metro: ['metro'],
  hall: ['rail'],
  train: ['rail'],
  t_herning: ['rail', 'herning'],
  t_snejbjerg: ['herning'],
};
export function boardsFor(stopId) {
  const s = STOPS[stopId];
  return BOARDS[stopId] || BOARDS[s.kind] || ['rail'];
}
// Which stops you can go to on a given map
export const NET_STOPS = {
  metro: ['m_polititorvet', 'm_kbh', 'm_raadhus', 'm_norrebro', 'm_trianglen', 'm_frederiksberg', 'm_islandsbrygge', 'm_oerestad'],
  rail: ['t_kbh', 't_glostrup', 't_kirkehyllinge', 't_naestved', 't_sandby', 't_herning'],
  herning: ['t_herning', 't_snejbjerg'],
};

// ---------- which stop serves each story place, and how to get there ----------
export const LOC_STOP = {
  rigspolitiet: 'm_polititorvet', maagevej: 'm_norrebro', laerkevej: 'm_norrebro', norrebro: 'm_norrebro',
  taget: 'm_raadhus', riget: 'm_trianglen', arena: 'm_oerestad', frb: 'm_frederiksberg', campus: 'm_islandsbrygge',
  glostrup: 't_glostrup', kirkehyllinge: 't_kirkehyllinge', naestved: 't_naestved', sandby: 't_sandby', snejbjerg: 't_snejbjerg',
};
export const ROUTE = {
  rigspolitiet: 'Metro til Polititorvet – Politigården ligger lige ved trappen.',
  maagevej: 'Metro til Nørrebro → gå til Mågevej.',
  laerkevej: 'Metro til Nørrebro → gå til Lærkevej.',
  norrebro: 'Metro til Nørrebro.',
  taget: 'Metro til Rådhuspladsen.',
  riget: 'Metro til Trianglen → gå til Rigshospitalet.',
  arena: 'Metro til Ørestad.',
  frb: 'Metro til Frederiksberg.',
  campus: 'Metro til Islands Brygge.',
  glostrup: 'Metro til København H → S-tog til Glostrup.',
  kirkehyllinge: 'Metro til København H → tog til Kirke Hyllinge.',
  naestved: 'Metro til København H → tog til Næstved.',
  sandby: 'Metro til København H → tog til Sandby.',
  snejbjerg: 'Metro til København H → tog til Herning → lokaltog til Snejbjerg.',
};

// ---------- red routes on the maps (inspired by the real network maps) ----------
// style: metro (thick, own colour), stog (thin), rail (thin), local (dashed)
export const ROUTES = {
  metro: [
    // the four metro lines in their real positions and colours (M1 green, M2 yellow, M3 red, M4 blue)
    { name: 'M1', style: 'metro', shade: '#5b9a68', off: -1, badge: [12.5835, 55.6555], pts: [[12.4913, 55.6873], [12.4996, 55.6858], [12.5133, 55.6833], [12.5230, 55.6817], [12.5317, 55.6812], [12.5420, 55.6812], [12.5527, 55.6818], [12.5620, 55.6840], [12.5717, 55.6834], [12.5790, 55.6810], [12.5852, 55.6795], [12.5900, 55.6760], [12.5915, 55.6722], [12.5880, 55.6680], [12.5855, 55.6633], [12.5893, 55.6560], [12.5862, 55.6453], [12.5832, 55.6377], [12.5763, 55.6290]] },
    { name: 'M2', style: 'metro', shade: '#efc35a', off: 1, badge: [12.6080, 55.6575], pts: [[12.4913, 55.6873], [12.4996, 55.6858], [12.5133, 55.6833], [12.5230, 55.6817], [12.5317, 55.6812], [12.5420, 55.6812], [12.5527, 55.6818], [12.5620, 55.6840], [12.5717, 55.6834], [12.5790, 55.6810], [12.5852, 55.6795], [12.5900, 55.6760], [12.5915, 55.6722], [12.5960, 55.6670], [12.6026, 55.6636], [12.6134, 55.6623], [12.6224, 55.6612], [12.6318, 55.6567]] },
    { name: 'M3', style: 'metro', shade: '#e0405a', off: -1, ring: true, badge: [12.5560, 55.7110], pts: [[12.5655, 55.6726], [12.5694, 55.6763], [12.5755, 55.6782], [12.5800, 55.6780], [12.5852, 55.6795], [12.5895, 55.6830], [12.5893, 55.6860], [12.5885, 55.6900], [12.5877, 55.6927], [12.5820, 55.6965], [12.5765, 55.6990], [12.5755, 55.7040], [12.5765, 55.7085], [12.5730, 55.7100], [12.5646, 55.7062], [12.5560, 55.7045], [12.5490, 55.7032], [12.5375, 55.7005], [12.5440, 55.6975], [12.5488, 55.6940], [12.5465, 55.6905], [12.5424, 55.6882], [12.5321, 55.6858], [12.5317, 55.6812], [12.5350, 55.6770], [12.5402, 55.6740], [12.5420, 55.6700], [12.5455, 55.6668], [12.5540, 55.6680], [12.5610, 55.6705], [12.5655, 55.6726]] },
    { name: 'M4', style: 'metro', shade: '#2b4f9a', off: 1, badge: [12.6035, 55.7085], pts: [[12.5970, 55.7135], [12.5945, 55.7100], [12.5905, 55.7050], [12.5850, 55.7005], [12.5830, 55.6975], [12.5877, 55.6927], [12.5885, 55.6900], [12.5893, 55.6860], [12.5895, 55.6830], [12.5852, 55.6795], [12.5800, 55.6780], [12.5755, 55.6782], [12.5694, 55.6763], [12.5655, 55.6726], [12.5610, 55.6705], [12.5560, 55.6680], [12.5545, 55.6662], [12.5575, 55.6635], [12.5600, 55.6608], [12.5580, 55.6560], [12.5530, 55.6500], [12.5451, 55.6454], [12.5336, 55.6477], [12.5146, 55.6519]] },
    { name: 'S-tog', style: 'stog', pts: [[12.4900, 55.6640], [12.5160, 55.6640], [12.5455, 55.6640], [12.5600, 55.6658], [12.5655, 55.6726], [12.5615, 55.6756], [12.5717, 55.6834], [12.5877, 55.6927], [12.5900, 55.7055], [12.5850, 55.7160]] },
    { name: 'F', style: 'stog', pts: [[12.4996, 55.6858], [12.5130, 55.6948], [12.5225, 55.7005], [12.5375, 55.7005], [12.5390, 55.7075], [12.5450, 55.7160]] },
  ],
  rail: [
    { name: 'Kyst/Øresund', style: 'rail', pts: [[12.5655, 55.6726], [12.5160, 55.6640], [12.4030, 55.6650], [12.2700, 55.6500], [12.0880, 55.6390]] },
    { name: 'Sydbanen', style: 'rail', pts: [[12.0880, 55.6390], [11.7880, 55.4430], [11.7000, 55.3500], [11.7600, 55.2290]] },
    { name: 'Lokalbane', style: 'local', pts: [[11.7600, 55.2290], [11.6800, 55.2600], [11.5800, 55.2900]] },
    { name: 'Isefjordbanen', style: 'local', pts: [[12.0880, 55.6390], [12.0500, 55.6800], [11.9800, 55.7100], [11.9300, 55.7200]] },
    { name: 'Intercity', style: 'rail', pts: [[11.7880, 55.4430], [11.3530, 55.4020], [11.1390, 55.3360], [10.8000, 55.3100], [10.3870, 55.4020], [9.7300, 55.5050], [9.7460, 55.5660], [9.5350, 55.7080], [9.4200, 55.7550], [9.2400, 55.8450], [9.1200, 55.9450], [8.9787, 56.1365]] },
  ],
  herning: [
    { name: 'Lokaltog', style: 'rail', pts: [[9.0438, 56.1600], [9.0100, 56.1450], [8.9787, 56.1365], [8.9450, 56.1340], [8.9200, 56.1330], [8.8965, 56.1322], [8.8673, 56.1300]] },
    { name: 'Intercity', style: 'local', pts: [[8.9787, 56.1365], [9.0050, 56.1150], [9.0438, 56.0950]] },
  ],
};
// Other real stations drawn as small dots (not stops in the game), for a real-map feel
export const MINOR = {
  metro: [
    ['Vanløse', 12.4913, 55.6873], ['Flintholm', 12.4996, 55.6858], ['Lindevang', 12.5133, 55.6833], ['Fasanvej', 12.5230, 55.6817],
    ['Forum', 12.5527, 55.6818], ['Nørreport', 12.5717, 55.6834], ['Kongens Nytorv', 12.5852, 55.6795], ['Christianshavn', 12.5915, 55.6722],
    ['DR Byen', 12.5893, 55.6560], ['Amagerbro', 12.6026, 55.6636], ['Lergravsparken', 12.6134, 55.6623],
    ['Gammel Strand', 12.5800, 55.6780], ['Marmorkirken', 12.5893, 55.6860], ['Østerport', 12.5877, 55.6927], ['Poul Henningsens Plads', 12.5765, 55.7085],
    ['Vibenshus Runddel', 12.5646, 55.7062], ['Skjolds Plads', 12.5490, 55.7032], ['Nørrebros Runddel', 12.5488, 55.6940], ['Nuuks Plads', 12.5424, 55.6882],
    ['Aksel Møllers Have', 12.5321, 55.6858], ['Frederiksberg Allé', 12.5402, 55.6740], ['Enghave Plads', 12.5455, 55.6668],
    ['Nordhavn', 12.5905, 55.7050], ['Orientkaj', 12.5945, 55.7100], ['Havneholmen', 12.5600, 55.6608], ['Enghave Brygge', 12.5580, 55.6560],
  ],
  rail: [['Roskilde', 12.088, 55.639], ['Ringsted', 11.788, 55.443], ['Slagelse', 11.353, 55.402], ['Odense', 10.387, 55.402], ['Fredericia', 9.746, 55.566], ['Vejle', 9.535, 55.708]],
  herning: [],
};

// Which side of the dot each stop's name goes (r = right, default)
export const LABEL_SIDE = {
  m_kbh: 'l', m_islandsbrygge: 'l', m_oerestad: 'l', m_polititorvet: 'b',
  t_kbh: 'bl', t_glostrup: 't', t_kirkehyllinge: 'l', t_sandby: 'l', t_naestved: 'r', t_herning: 'r',
};

// The three maps the boards show (crop = the part of the picture shown)
export const MAPS = {
  metro: { title: 'Metro & S-tog · København', box: [12.500, 12.615, 55.650, 55.715], img: 'kbh', dim: 0.55 },
  rail: { title: 'Tog · Danmark', box: [7.5, 13.35, 54.55, 57.8], crop: [8.35, 12.85, 54.95, 56.45], img: 'dk', dim: 0.9 },
  herning: { title: 'Lokaltog · Herning – Snejbjerg', box: [8.8673, 9.0438, 56.0839, 56.1823], img: 'herning', dim: 0.8 },
};
