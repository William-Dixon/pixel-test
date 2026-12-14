// ✏️ All 48 episodes of "Kolde Spor" (found on Maja's laptop on day 14, used for Maja's cipher on day 16).
// Day 7's coded note is pairs of episode · letter: 14·1 3·5 27·2 9·1 33·4 21·3 / 6·1 40·2 18·6 2·3 45·1 11·4
// → SØNDRE / CAMPUS. Letters are counted WITHOUT spaces and punctuation ("Den dødes brev": D-E-N-D-Ø → letter 5 = Ø).
// Don't change the titles of those twelve episodes (checked by codeLetter below).
export const EPISODES = [
  'Pigen fra mosen', //  1
  'Kapellet i skoven', //  2 · letter 3 = P
  'Den dødes brev', //  3 · letter 5 = Ø
  'Manden i regnfrakken', //  4
  'Brevene fra Bornholm', //  5
  'Cykelsmeden fra Vejle', //  6 · letter 1 = C
  'Hvem kendte Karen?', //  7
  'Den sidste færge', //  8
  'Dukkehuset', //  9 · letter 1 = D
  'Natten på Knippelsbro', // 10
  'Frost over Fanø', // 11 · letter 4 = S
  'Tavsheden i Tønder', // 12
  'Sporet i sneen', // 13
  'Søstrene fra Skagen', // 14 · letter 1 = S
  'Den forsvundne brud', // 15
  'Hvem slukkede lyset?', // 16
  'Den sidste vagt', // 17
  'Skibsmandens datter', // 18 · letter 6 = M
  'Telefonen, der ringede', // 19
  'Familien på tredje sal', // 20
  'Ukendt afsender', // 21 · letter 3 = E
  'Kroen ved landevejen', // 22
  'Brandnatten i Ribe', // 23
  'Juleaftensgåden', // 24
  'To tvillinger, én sandhed', // 25
  'Den tomme lejlighed', // 26
  'Ung og savnet', // 27 · letter 2 = N
  'Bagerens nøgle', // 28
  'Fyrpasserens søn', // 29
  'Mysteriet på Møn', // 30
  'Kvinden i nattoget', // 31
  'Den glemte hund', // 32
  'Kapreren fra Kastrup', // 33 · letter 4 = R
  'Sidste bus til Hvide Sande', // 34
  'Sagen, der aldrig var', // 35
  'Malerens sidste billede', // 36
  'Stemmer fra kælderen', // 37
  'Smykketyven i Skodsborg', // 38
  'Ingen så noget', // 39
  'Vagtmesterens nøgler', // 40 · letter 2 = A
  'Huset på hjørnet', // 41
  'Billedet fra 1979', // 42
  'Tyven fra Tivoli', // 43
  'Ved vandet', // 44
  'Uden spor', // 45 · letter 1 = U
  'Lytterne ringer ind', // 46
  'Sandby, del 1: Sommerfesten', // 47
  'Sandheden om Sandby', // 48 (never released)
];

// letter n (1-based) of episode e, counting letters only
export const codeLetter = (e, n) => EPISODES[e - 1].replace(/[^\p{L}]/gu, '')[n - 1]?.toUpperCase();
