// Overview of all 24 days: which location each day happens at, plus the episode card text.
export const ACTS = { 1: 'Akt I · Forsvindingen', 2: 'Akt II · Det kolde spor', 3: 'Akt III · Falske spor', 4: 'Akt IV · Sandheden' };

export const DAYS = {
  1: { loc: 'rigspolitiet', act: 1, title: 'Første arbejdsdag', sub: 'Rigspolitiet, København' },
  2: { loc: 'maagevej', act: 1, title: 'Lejligheden', sub: 'Mågevej, København NV' },
  3: { loc: 'taget', act: 1, title: 'Festen på taget', sub: 'H.C. Andersens Boulevard' },
  4: { loc: 'norrebro', act: 1, title: 'Overvågningen', sub: 'Nørrebro St.' },
  5: { loc: 'riget', act: 1, title: 'Nattevagten', sub: 'Rigshospitalet' },
  6: { loc: 'arena', act: 1, title: 'Koncerten', sub: 'Royal Arena' },
  7: { loc: 'laerkevej', act: 2, title: 'Kælderen', sub: 'Lærkevej, København NV' },
  8: { loc: 'naestved', act: 2, title: 'Arkivet', sub: 'Næstved' },
  9: { loc: 'sandby', act: 2, title: 'Laden', sub: 'Sandby' },
  10: { loc: 'sandby', act: 2, title: 'Mødet i mørket', sub: 'Sandby Strand' },
  11: { loc: 'naestved', act: 2, title: 'Dagbogen', sub: 'Næstved' },
  12: { loc: 'naestved', act: 2, title: 'Stedfaren', sub: 'Næstved' },
  13: { loc: 'frb', act: 3, title: 'Ringen', sub: 'Frederiksberg Centret' },
  14: { loc: 'taget', act: 3, title: 'Indbakken', sub: 'Sofies lejlighed, H.C. Andersens Boulevard' },
  15: { loc: 'naestved', act: 3, title: 'Alibiet', sub: 'Næstved' },
  16: { loc: 'laerkevej', act: 3, title: 'Koden', sub: 'Lærkevej, København NV' },
  17: { loc: 'campus', act: 3, title: 'Reol 7', sub: 'Søndre Campus' },
  18: { loc: 'rigspolitiet', act: 3, title: 'Stemmen', sub: 'Rigspolitiet' },
  19: { loc: 'snejbjerg', act: 4, title: 'Et nyt navn', sub: 'Snejbjerg' },
  20: { loc: 'snejbjerg', act: 4, title: 'Ansigtet', sub: 'Snejbjerg' },
  21: { loc: 'glostrup', act: 4, title: 'Alibiet brister', sub: 'Glostrup' },
  22: { loc: 'rigspolitiet', act: 4, title: 'Beviserne', sub: 'Rigspolitiet' },
  23: { loc: 'rigspolitiet', act: 4, title: 'Sommerhuset', sub: 'Rigspolitiet' },
  24: { loc: 'kirkehyllinge', act: 4, title: 'Juleaften', sub: 'Lyndby ved Isefjorden' },
};

// Places outside the city are reached by train from København H (see content/transit.js).
export const FARAWAY = ['naestved', 'sandby', 'snejbjerg', 'glostrup', 'kirkehyllinge'];

export const LOC_NAMES = {
  rigspolitiet: 'Rigspolitiet', maagevej: 'Mågevej', laerkevej: 'Lærkevej', taget: 'H.C. Andersens Boulevard',
  norrebro: 'Nørrebro St.', riget: 'Rigshospitalet', arena: 'Royal Arena', frb: 'Frederiksberg Centret',
  campus: 'Søndre Campus', station: 'Hovedbanegården',
  naestved: 'Næstved', sandby: 'Sandby', snejbjerg: 'Snejbjerg', glostrup: 'Glostrup', kirkehyllinge: 'Lyndby',
};

// Days that have content built so far.
export const BUILT = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]);
