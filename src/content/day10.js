// DAY 10 · Sandby Strand · "Mødet i mørket"
// Ruth's kiosk on the beach car park. The winter bathers sit there every evening and saw Maja and Torben on Fri 27/11.
// But they only talk over something warm, and Ruth's helper is ill: Zille runs the kiosk for three rounds (content/kiosk.js).
//   ruth          talk to Ruth (d10_ruth) → round 1 (d10_r1): hot dogs + cocoa, regular Bent
//   upgrade       d10_up_<grill|cocoa|music|lamp> → round 2 (d10_r2): + æbleskiver, Jasmina, regular Grethe
//   upgrade       → round 3 (d10_r3): + gløgg, rush, Janne and Louis, regular Søren
//   torben        after closing (d10_torben): he gave Maja Lotte's diary; she locked it in beach hut 15, "the code is the night it happened"
//   hut 15        code 1507 (15 July) → the diary (d10_diary) → solved
// Facts: (1) Torben cried and gave Maja a book, (2) a second car sat dark by the fence the whole time, (3) tall upright tail lights, like the Volvo.
// The man in the second car is Henrik. NEVER hint at him here.
// The rest of Sandby (the farm, the barn) still runs on day 9's script.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import * as d9 from './day9.js';
import { runRound, pickUpgrade } from './kiosk.js';

const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const RUTH = 'Ruth (kiosken)', BENT = 'Bent', GRETHE = 'Grethe', SOREN = 'Søren', TORBEN = 'Torben Kjær', BOSS = 'Birgitte Krogh', JAS = 'Jasmina';
const solved = () => !!state.solved[10];
const ok = (k) => solved() || flag(`d10_${k}`);
const HUT = [26, 8]; // beach huts 11–20 stand at x 22–31; number 15 is x 26

export const music = 'kiosk';
export const NPCS = {
  ...d9.NPCS,
  strand: [
    { id: 'ruth', name: RUTH, x: 14, y: 9, dir: 'down' },
    { id: 'bent', name: BENT, x: 9, y: 12, dir: 'down' },
    { id: 'grethe', name: GRETHE, x: 10, y: 12, dir: 'left' },
    { id: 'soren', name: SOREN, x: 5, y: 13, dir: 'right' },
  ],
};
export const ALL_FLAGS = ['hi', 'ruth', 'r1', 'r2', 'r3', 'torben', 'diary', 'glove', 'sm_ring', 'ringgot', 'ring', 'capask', 'capgot', 'cap', 'scarf', 'gullask', 'gulls', 'g0', 'g1', 'g2', 'g3', 'g4', 'bottle', 'up_grill', 'up_cocoa', 'up_music', 'up_lamp', 'f1a', 'f1b', 'f2a', 'f2b', 'f3a', 'f3b', 'mjas', 'mjan', 'mlou', 'mall'].map((k) => `d10_${k}`);

let A = null, SC = null; // the area she's in, and the scene
const rounds = () => [1, 2, 3].filter((n) => ok(`r${n}`)).length;

export function hudText() {
  if (solved() || currentDay() !== 10) return null;
  const s = A !== 'strand' ? 'Gå vest ad landevejen til Sandby Strand'
    : !flag('d10_ruth') ? 'Tal med Ruth ved kiosken'
      : rounds() < 3 ? `Hjælp Ruth i kiosken – runde ${rounds() + 1} af 3`
        : !flag('d10_torben') ? 'Nogen står ved strandhusene'
          : 'Åbn strandhus nr. 15';
  return `<span class="tag">Dag 10</span> · Mødet i mørket &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName(a) { return a === 'strand' ? null : d9.areaName(a); }
export function gated(door) { return A !== 'strand' && d9.gated(door); }
export function gate(scene, target) { return d9.gate(scene, target); }
export function dogAction(scene) {
  if (A !== 'strand') return d9.dogAction(scene);
  if (flag('d10_glove') && !flag('d10_sm_ring')) return { label: `Lad ${D()} snuse til Bents handske 👃`, run: async () => {
    sfx('sniff'); setFlag('d10_sm_ring');
    await ui.say(null, `${D()} snuser grundigt til handsken. Gammel mand, havvand og pebermynte. Nu kender ${D()} lugten.`);
    ui.toast(`Tryk <b>Q</b> for at blive til ${D()} og <b>F</b> for snusesyn. Følg det <b style="color:#ffe04a">gule</b> spor.`, 6000);
  } };
  return d9.dogAction(scene);
}
export function useEvidence(...a) { return A === 'strand' ? false : d9.useEvidence(...a); }

export function onEnter(area, scene) {
  A = area; SC = scene;
  if (area !== 'strand') return d9.onEnter(area, scene);
  d9.onEnter(area, scene, beach); // the two-player controls (Q, F, R) and the side quests
  // numbers on the beach huts, and the padlock on 15
  for (let i = 0; i < 10; i++) scene.add.text((22 + i) * 16 + 8, 8 * 16 + 1, `${11 + i}`, { fontFamily: 'VT323', fontSize: '8px', color: '#f4f1ea', stroke: '#22252b', strokeThickness: 2 }).setOrigin(0.5).setResolution(4).setDepth(6);
  scene.add.rectangle(HUT[0] * 16 + 11, HUT[1] * 16 + 10, 3, 4, ok('diary') ? 0x5c6066 : 0xe0b83f).setDepth(6);
  scene.addObject('d10_hut', HUT[0], HUT[1], 'Strandhus 15');
  for (const x of [22, 23, 24, 25, 27, 28, 29, 30, 31]) scene.addObject(`d10_hut${x}`, x, 8, `Strandhus ${x - 11}`);
  scene.addObject('d10_kiosk', 13, 8, 'Kiosken'); scene.addObject('d10_kiosk2', 17, 8, 'Kiosken');
  scene.addObject('d10_sea', 12, 14, 'Havet'); scene.addObject('d10_jetty', 7, 16, 'Badebroen');
  scene.addObject('d10_fence', 26, 4, 'Ude ved hegnet');
  if (!flag('d10_hi')) scene.time.delayedCall(9000, () => SC === scene && !solved() && ui.toast(`Du kan stadig styre ${D()} med <b>Q</b>. Der er nok at snuse til på stranden.`, 6000));
  if (ok('r3') && !solved()) addTorben();
  if (ok('r3')) addFriends();
  if (!flag('d10_hi') && !solved() && currentDay() === 10) scene.time.delayedCall(1500, async () => {
    if (SC !== scene || ui.busy) return;
    setFlag('d10_hi');
    await ui.talk([
      [null, 'Sandby Strand. Sort hav, hvid sne og én oplyst kiosk midt på P-pladsen.'],
      [null, `Det var her, Maja mødtes med Torben fredag den 27. november. Kl. 20:52 til 22:40, siger parkeringsbilletten.`],
      [null, 'Nede ved vandet står tre mennesker i badekåber og damper. Vinterbadere. Midt i december.'],
    ]);
  });
}
// after the kiosk: Jasmina, Janne and Louis hang around by the kiosk
const FRIENDS = { jasmina: [JAS, 18, 10, 'down'], janne: ['Janne', 20, 11, 'left'], louis: ['Louis', 16, 11, 'right'] };
function addFriends() {
  for (const [id, [name, x, y, dir]] of Object.entries(FRIENDS)) if (!SC.npc(id)) SC.addNpc(id, x, y, dir, id, name);
}
async function friend(id) {
  const me = N(), J = (t) => [JAS, t, 'jasmina'], JA = (t) => ['Janne', t, 'janne'], L = (t) => ['Louis', t, 'louis'];
  const first = !flag(`d10_m${id.slice(0, 3)}`);
  if (id === 'jasmina') await ui.talk(first ? [
    J(`${me}!! Du var SÅ god derinde. Jeg har filmet det hele. Det skal på storskærm til jul.`),
    [me, 'Hvad laver I overhovedet her? Midt i december?'],
    J('Mor ville se vinterbaderne. Louis ville have pølser. Og jeg ville bare se, om det virkelig var dig. Det var det.'),
    J(`Men seriøst … du ser træt ud. Er det den sag? Du skal huske at spise noget, der ikke kommer fra en grill.`),
    J(`Og ${D()} skal have et kram. Kom her, ${D()}!`),
  ] : [J(ok('diary') ? 'Fandt du det, du ledte efter? Du må ikke fortælle mig noget, jeg ved det godt. Men jeg er stolt af dig.' : 'Gå bare. Vi står her og fryser lidt endnu. Det er hyggeligt, når man har kakao.')]);
  if (id === 'janne') await ui.talk(first ? [
    JA(`Nej, ${me}! Kom lige her og få et kram. Du var jo helt professionel.`),
    JA('Men sig mig … du kneb øjnene sammen, da du læste bestillingerne. Det så jeg godt.'),
    [me, 'Det var bare damp fra gløggen.'],
    JA('Det siger de alle sammen. Jeg er optiker, skat. Jeg ser den slags. Kom forbi butikken efter jul, så tjekker jeg dine øjne. Gratis, selvfølgelig.'),
    JA('En kriminalassistent skal kunne se skarpt. Også i mørke.'),
  ] : [JA(ok('r2') ? 'Ham Søren siger, han så nogle baglygter i mørket. Han har briller fra os. Dem stoler jeg på.' : 'Husk nu: efter jul. Øjentjek. Jeg skriver det i kalenderen.')]);
  if (id === 'louis') await ui.talk(first ? [
    L('Hotdoggen var god. Jeg vil bare sige det igen.'),
    [me, 'Skal du ikke også have en gløgg?'],
    L('Nej, jeg skal være frisk. Jeg tager på skiferie på lørdag. Østrig. Sort pist.'),
    J('Han har stået på ski én gang før. Han faldt af liften.'),
    L('Det var liftens skyld. Den kørte for hurtigt.'),
    L(`Jeg sender et billede fra toppen. Eller fra skadestuen. Vi får se.`),
  ] : [L(['Ved du, hvad de har i Østrig? Pølser. Men ikke som dine.', 'Jeg har øvet mig på sne her. Det er det samme som en pist. Bare fladt.'][Math.random() < 0.5 ? 0 : 1])]);
  setFlag(`d10_m${id.slice(0, 3)}`);
  if (!flag('d10_mall') && ['mjas', 'mjan', 'mlou'].every((k) => flag(`d10_${k}`))) {
    setFlag('d10_mall'); sfx('solved');
    await ui.talk([
      J(`Okay, alle sammen, samlet billede! ${me}, du står i midten. ${D()}, kig herhen!`),
      [null, `Klik. Fire røde næser, én hund og en kiosk med slukket lys. Jasmina sender det med det samme.`],
      JA('Pas nu på dig selv derude. Og ring, hvis du har brug for noget. Også bare suppe.'),
      L('Og hvis du nogensinde mangler en, der kan spise hotdogs, så ved du, hvor jeg bor.'),
    ]);
    ui.toast('📸 Jasmina har sendt dig billedet.', 4000);
  }
  return true;
}
function addTorben() {
  if (SC.npc('torben') || (flag('d10_torben') && !solved())) return;
  SC.addNpc('torben', 24, 10, 'left', 'torben', TORBEN);
}

// ---------- the three rounds ----------
const ROUNDS = {
  1: { title: 'Runde 1 · Pølser og kakao', menu: ['hd', 'cocoa'], duration: 240000, gap: 11000, patience: 55000, goal: 300,
    specials: [{ at: 70, key: 'bent', name: 'Bent', regular: true, order: [{ k: 'hd', t: true, x: ['sennep', 'loeg'] }, { k: 'cocoa', x: [] }], say: 'En ristet med sennep og ristede løg. Og en sort kakao. Som altid.', thanks: 'Tak, min pige. Sæt dig lige her bagefter.' }] },
  2: { title: 'Runde 2 · Toast og æbleskiver', menu: ['hd', 'cocoa', 'toast', 'aeble'], duration: 240000, gap: 9500, patience: 58000, goal: 340,
    specials: [
      { at: 35, key: 'jasmina', name: 'Jasmina', order: [{ k: 'cocoa', x: ['floede', 'skum'] }, { k: 'aeble', x: ['sukker', 'sylt'] }], say: () => `${N()}?! Står DU i kiosk nu? Kakao med flødeskum OG skumfiduser, og æbleskiver med det hele!`, thanks: 'Bedste kiosk i Danmark. Jeg giver 6 stjerner.' },
      { at: 95, key: 'grethe', name: 'Grethe', regular: true, order: [{ k: 'aeble', x: ['sukker'] }, { k: 'cocoa', x: ['floede'] }], say: 'Æbleskiver med flormelis og en kakao med flødeskum. Jeg har svømmet 200 meter.', thanks: 'Mmm. Ruth har fundet en god en.' }] },
  3: { title: 'Runde 3 · Gløgg og myldretid', menu: ['hd', 'cocoa', 'toast', 'aeble', 'glogg'], duration: 240000, gap: 8200, patience: 60000, goal: 420,
    specials: [
      { at: 25, key: 'janne', name: 'Janne', order: [{ k: 'glogg', x: ['mandler'] }, { k: 'toast', x: [] }], say: () => `Nej, er det ikke ${N()}! Jasmina sagde, du stod her. En gløgg med mandler og en parisertoast, tak.`, thanks: 'Du er altså for sød. Hils derhjemme!' },
      { at: 45, key: 'louis', name: 'Louis', order: [{ k: 'hd', t: true, x: ['ketchup'] }, { k: 'hd', t: true, x: ['ketchup'] }], say: 'To ristede hotdogs. Med ketchup. Meget ketchup. Mor betaler.', thanks: 'Den bedste hotdog, jeg nogensinde har fået. Seriøst.' },
      { at: 110, key: 'soren', name: 'Søren', regular: true, order: [{ k: 'glogg', x: ['mandler'] }, { k: 'hd', t: true, x: ['ketchup', 'sennep', 'remo', 'loeg', 'agurk'] }], say: 'Gløgg med mandler og en ristet hotdog med det hele. Jeg fryser helt ind i sjælen.', thanks: 'Ahh. Nu kan jeg mærke tæerne igen.' }] },
};
const STORIES = {
  1: () => [
    [null, 'Bent sætter sig på bænken ved kiosken med sin kakao. Han ser på dit politiskilt.'],
    [BENT, 'Fredag den 27.? Jo, jeg var her. Jeg er her hver aften kl. ni. Vinter og sommer.', 'bent'],
    [BENT, 'Der sad en ung kvinde og en ældre mand på bænken dér. Mørkt hår, grøn jakke. Ham kender jeg godt: Torben fra ejendomsfirmaet i Næstved.', 'bent'],
    [BENT, 'Han græd. En voksen mand. Og så gav han hende noget. En bog, tror jeg, i en plastikpose. Hun holdt den, som om den var lavet af glas.', 'bent'],
  ],
  2: () => [
    [null, 'Grethe pakker sig ind i sit håndklæde og blæser på æbleskiverne.'],
    [GRETHE, 'Jamen jeg så noget, som ingen andre lagde mærke til. Fordi jeg tørrer mig derovre ved hegnet. Der er læ.', 'grethe'],
    [GRETHE, 'Der holdt en bil mere. Helt ude ved hegnet, med lyset slukket. Hele tiden, mens de to sad og snakkede.', 'grethe'],
    [GRETHE, 'Der sad nogen i den. Jeg så en telefonskærm lyse op. To gange. Hvem sidder dog i en mørk bil i en time?', 'grethe'],
  ],
  3: () => [
    [null, 'Søren tømmer sin gløgg i én slurk og tørrer skægget.'],
    [SOREN, 'Den mørke bil? Den kørte, lige efter kvinden kørte. Uden lys til den var ude på landevejen.', 'soren'],
    [SOREN, 'Jeg har haft bilværksted i 40 år. Jeg kender alle biler på deres baglygter.', 'soren'],
    [SOREN, 'Høje, smalle, helt oppe ved taget. Lodrette. Det er en gammel Volvo stationcar. Det er jeg sikker på.', 'soren'],
    [N(), 'En Volvo. Ligesom på billederne fra Nørrebro St.'],
    [null, 'Nogen fulgte efter Maja. Allerede tre dage før hun forsvandt.'],
  ],
};
const UP_FLAGS = ['grill', 'cocoa', 'music', 'lamp'];
const owned = () => Object.fromEntries(UP_FLAGS.map((k) => [k, flag(`d10_up_${k}`)]));
async function playRound() {
  const n = rounds() + 1, cfg = ROUNDS[n];
  const fails = [flag(`d10_f${n}a`), flag(`d10_f${n}b`)].filter(Boolean).length, easy = fails >= 2;
  const specials = cfg.specials.map((s) => ({ ...s, say: typeof s.say === 'function' ? s.say() : s.say }));
  const res = await runRound({ ...cfg, n, specials, up: owned(), easy, start: flag('d10_ring') ? 15 : 0, calm: flag('d10_gulls'), tutorial: fails === 0 ? n : 0, dogName: D() });
  if (res.quit) return ui.say(RUTH, 'Det er helt i orden. Kom bare tilbage, når du er klar. Pølserne går ingen steder.', 'ruth');
  if (!res.win) {
    setFlag(fails ? `d10_f${n}b` : `d10_f${n}a`);
    const why = !res.regularOk ? `${['', 'Bent gik, før han', 'Grethe gik, før hun', 'Søren gik, før han'][n]} fik sin mad. Stamkunderne skal have deres, ellers snakker de ikke.` : `Du fik ${res.coins} af ${cfg.goal} mønter.`;
    await ui.talk([[RUTH, `${why} Det sker for os alle. Den første aften brændte jeg fyrre pølser.`, 'ruth'],
      ...(fails >= 1 ? [[RUTH, 'Ved du hvad? Næste gang står jeg ved siden af dig. Så tager vi det lidt roligere.', 'ruth']] : [])]);
    return;
  }
  setFlag(`d10_r${n}`); sfx('solved');
  await ui.talk(STORIES[n]());
  if (n < 3) {
    const k = await pickUpgrade(owned(), res.coins);
    setFlag(`d10_up_${k}`);
    await ui.say(RUTH, n === 1 ? 'Godt gået! Om lidt kommer aftenholdet. Så skal der æbleskiver på panden. Sig til, når du er klar.' : 'Nu kommer myldretiden. Og så sætter jeg gløggen over. Sig til.', 'ruth');
  } else {
    await ui.talk([[RUTH, 'Det var det. Jeg lukker. Du er hermed ansat, hvis politiet nogensinde smider dig ud.', 'ruth'],
      [null, 'Ruth slukker lyset i kiosken. P-pladsen er tom. Næsten.'],
      [null, 'Ovre ved strandhusene står en mand i en mørk frakke. Han har stået der længe.']]);
    addTorben(); addFriends();
    ui.toast('Jasmina, Janne og Louis venter på dig ved kiosken.', 5000);
  }
}

// ---------- E ----------
const BATHERS = {
  bent: [BENT, () => ok('r1') ? 'Torben græd. Det glemmer jeg ikke.' : 'Først badet, så kakao. Det er reglen. Ruth ved, hvad jeg skal have.'],
  grethe: [GRETHE, () => ok('r2') ? 'Bilen ved hegnet. Lyset slukket. Det var ikke kærestefolk, det var noget andet.' : 'Vandet er fire grader. Det er godt for kredsløbet, siger min læge. Han har aldrig prøvet det.'],
  soren: [SOREN, () => ok('r3') ? 'Volvo. Høje baglygter. Jeg tager aldrig fejl af en bil.' : 'Sidste mand i vandet giver gløgg. Det er altid mig, der giver gløgg.'],
};
export async function interact(id, ctx) {
  if (A !== 'strand') return d9.interact(id, ctx);
  const dog = d9.duo.isDog();
  if (await side(id, dog)) return true;
  if (dog) {
    if (id === 'ruth') { await ui.say(`${D()} 🐾`, 'Hun lugter af pølser. Hun er min bedste ven nu.'); return true; }
    if (FRIENDS[id]) { await ui.say(`${D()} 🐾`, { jasmina: 'Hun kløer lige det rigtige sted bag øret. Jeg bliver her.', janne: 'Hun har pølse i lommen. Jeg ved det.', louis: 'Han taber krummer. Han er en god mand.' }[id]); return true; }
    if (BATHERS[id] || id === 'torben' || id.startsWith('d10_')) { await ui.say(`${D()} 🐾`, id === 'torben' ? 'Han lugter af gamle tårer.' : 'Interessant. Men der er vigtigere ting at snuse til.'); return true; }
    return d9.interact(id, ctx);
  }
  if (FRIENDS[id]) return friend(id);
  if (BATHERS[id]) { const [name, line] = BATHERS[id]; await ui.say(name, line(), id); return true; }
  switch (id) {
    case 'ruth': return ruth();
    case 'torben': return torben();
    case 'd10_hut': return hut(ctx);
    case 'd10_kiosk': case 'd10_kiosk2': await ui.say(null, ok('r3') ? 'Kiosken er lukket. Der dufter stadig af gløgg og brændte pølser.' : '"RUTHS KIOSK – PØLSER · KAKAO · ÆBLESKIVER". Der er ingen kø endnu.'); return true;
    case 'd10_sea': await ui.say(null, 'Sort vand, der slår mod isen ved kanten. Nogle mennesker bader i det frivilligt.'); return true;
    case 'd10_jetty': await ui.say(null, 'Badebroen. Der ligger tre badekåber og en termokande. Ingen stjæler noget herude.'); return true;
    case 'd10_fence': await ui.say(null, ok('r2') ? 'Herude ved hegnet holdt den mørke bil. Med næsen mod P-pladsen. Hvor man kan se alt.' : 'Et gammelt hegn mod marken. Her er læ for vinden.'); return true;
  }
  if (id.startsWith('d10_hut')) { await ui.say(null, 'Et lille strandhus med hængelås. Låst for vinteren.'); return true; }
  return d9.interact(id, ctx);
}

async function ruth() {
  const say = (t) => ui.say(RUTH, t, 'ruth');
  if (solved()) return say('Kom igen til sommer. Så får du personalerabat.');
  if (ok('r3')) return say('Kiosken er lukket for i aften. Men ham ved strandhusene står der stadig.');
  if (!flag('d10_ruth')) {
    await ui.talk([
      [RUTH, 'Politi? Hvis det er om parkeringen, så er det ikke mine biler.', 'ruth'],
      [null, 'Du spørger til fredag den 27. november. En kvinde og en mand på P-pladsen.'],
      [RUTH, 'Det kan jeg ikke hjælpe dig med. Jeg står herinde og vender pølser. Men vinterbaderne derovre, de sidder her hver aften. De ser alt.', 'ruth'],
      [RUTH, 'Problemet er bare, at de ikke siger et ord, før de har fået noget varmt. Og min hjælper har influenza.', 'ruth'],
      [RUTH, 'Så hvis du vil have dem til at snakke … skal du stå i kiosken.', 'ruth'],
    ]);
    setFlag('d10_ruth');
  }
  const c = await ui.choose(RUTH, rounds() === 0 ? 'Tager du forklædet på?' : `Klar til runde ${rounds() + 1}?`, ['Ja, åbn kiosken!', 'Ikke endnu']);
  if (c !== 0) return say('Jeg er her.');
  await playRound();
  return true;
}

async function torben() {
  const say = (t) => ui.say(TORBEN, t, 'torben');
  if (solved()) return say('Find hende. Det er alt, jeg beder om.');
  if (flag('d10_torben')) return say('Nummer 15. Koden er den nat, det hele skete. Mere ved jeg ikke.');
  await ui.talk([
    [TORBEN, 'Du er fra politiet. Jeg så dig i kiosken. Du er bedre til æbleskiver end Ruth.', 'torben'],
    [null, 'Det er Torben Kjær. Lottes stedfar. Han ser ud, som om han ikke har sovet i tyve år.'],
    [TORBEN, 'Ja, jeg mødte Maja her. Ja, jeg græd. Hun var den første i tyve år, der spurgte til Lotte uden at kigge væk.', 'torben'],
    [TORBEN, 'Jeg gav hende Lottes dagbog fra sommeren 2006. Politiet ville aldrig se den. De sagde, den var "en teenagers fantasier".', 'torben'],
    [TORBEN, 'Maja ville ikke have den med hjem. "Den er mere sikker her," sagde hun. Hun låste den inde i strandhus nummer 15. Det er hendes mosters.', 'torben'],
    [N(), 'Og koden?'],
    [TORBEN, 'Hun sagde bare: "Koden er den nat, det hele skete." Hun troede, jeg ville forstå det. Jeg har ikke turdet prøve.', 'torben'],
    [N(), 'Hvor var du mandag aften den 30.?'],
    [TORBEN, 'Det rager ikke dig. Find hende i stedet for at spørge mig.', 'torben'],
    [null, 'Han går op mod P-pladsen og bliver væk i mørket.'],
  ]);
  setFlag('d10_torben');
  const n = SC.npc('torben');
  if (n) { n.body.enable = false; SC.interactables.splice(SC.interactables.indexOf(n.it), 1); SC.tweens.add({ targets: n, alpha: 0, y: n.y - 50, duration: 2200, onComplete: () => n.setVisible(false) }); }
  ui.toast('Strandhus 15 er det femte hus fra venstre i rækken.', 5000);
  return true;
}

// the padlock: four digits
function padlock() {
  return new Promise((resolve) => {
    let v = [0, 0, 0, 0], tries = 0;
    const m = ui.modal(`<h2>Hængelås · strandhus 15</h2><div class="sub">Fire hjul med tal. "Koden er den nat, det hele skete."</div><div class="d10-lock">${v.map((_, i) => `<div class="d10-wheel" data-i="${i}"><button data-d="1">▲</button><b>0</b><button data-d="-1">▼</button></div>`).join('')}</div><div class="cf-feedback"></div><div class="row"><button class="btn try">Prøv låsen</button><button class="btn ghost close">Gå væk</button></div>`, 'd10-pad');
    const b = m.box, fb = b.querySelector('.cf-feedback');
    const draw = () => b.querySelectorAll('.d10-wheel b').forEach((x, i) => { x.textContent = v[i]; });
    b.querySelectorAll('.d10-wheel button').forEach((btn) => { btn.onclick = () => { const i = +btn.parentElement.dataset.i; v[i] = (v[i] + +btn.dataset.d + 10) % 10; sfx('click'); draw(); }; });
    b.querySelector('.try').onclick = () => {
      if (v.join('') === '1507') { sfx('unlock'); m.close(); resolve(true); return; }
      tries++; sfx('wrong');
      fb.innerHTML = tries < 2 ? 'Klik. Låsen rører sig ikke.' : tries < 4 ? 'Den nat, det hele skete … Natten, hvor Lotte forsvandt. Hvornår var det?' : 'Lotte cyklede hjem fra Sandby Strand natten til den <b>15. juli</b> 2006. Dag og måned: fire tal.';
    };
    b.querySelector('.close').onclick = () => { m.close(); resolve(false); };
  });
}
async function hut({ startLevel }) {
  if (ok('diary')) return ui.say(null, 'Strandhus 15. Låsen hænger åben. Dagbogen har du.');
  if (!flag('d10_torben')) return ui.say(null, 'Strandhus nr. 15. En ny, blank hængelås med fire tal. Alle de andre huse har rustne låse.');
  if (!await padlock()) return;
  setFlag('d10_diary');
  await ui.talk([
    [null, 'Låsen springer op. Inde i huset lugter det af solcreme og salt. Under en stak håndklæder ligger en plastikpose.'],
    [null, 'En lille blå dagbog. På forsiden står der med tusch: <b>"Lotte K. – sommer 2006. PRIVAT!!!"</b>'],
    [null, 'Du bladrer. Siderne er fulde af små tegn og streger. Ikke bogstaver. Lotte skrev i kode.'],
    [N(), 'Maja kunne læse den. Det kan jeg også. Bare ikke i aften.'],
  ]);
  await startLevel();
  return true;
}

export async function level() { return true; }

export const CLUE = {
  day: 10,
  title: 'Mødet i mørket',
  text: 'Fredag 27/11 gav Torben Kjær Maja sin steddatter Lottes dagbog fra sommeren 2006. Maja låste den inde i strandhus 15 ved Sandby Strand (kode 1507 – 15. juli). Imens holdt en anden bil med slukket lys ved hegnet hele tiden. Den kørte efter Maja: høje, lodrette baglygter, som en gammel Volvo stationcar. Nogen fulgte efter Maja tre dage før, hun forsvandt.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 Du ringer til Krogh.'],
    [BOSS, 'En Volvo, der fulgte efter hende. Tre dage før. Så var det planlagt.', 'birgitte'],
    [BOSS, 'Og Torben? Han græder, han giver hende en dagbog, og han nægter at sige, hvor han var mandag. Han er ikke ude af billedet.', 'birgitte'],
    [BOSS, `Tag dagbogen med hjem. I morgen knækker vi den kode. Og ${N()}? Godt arbejde. Jeg har hørt, æbleskiverne var fremragende.`, 'birgitte'],
  ]);
}
export async function afterBag() {
  await ui.talk([
    [null, 'På vej op mod stationen ser du dig over skulderen. P-pladsen er tom. Ingen biler ved hegnet.'],
    [null, `${D()} kigger også. Længe.`],
  ]);
}

// ================= side quests on the beach: she plays as the dog =================
// ✏️ The note in the bottle. William: write your own words to her here (two or three short lines).
const BOTTLE_NOTE = [
  'Snyyyydt, ikke noget spændende her - Wille',
];
const SIDE = ['ring', 'cap', 'gulls', 'bottle'];
const sideDone = () => SIDE.filter((k) => flag(`d10_${k}`)).length;
const RING = [3, 12], CAP = [29, 17], ICE = [[28, 15], [28, 16], [29, 16], [29, 17]], BOTTLE = [32, 11];
const GULLS = [[8, 3], [16, 2], [22, 4], [3, 9], [19, 12]];
let B = null; // the beach's own state

function texB(scene) {
  const make = (key, w, h, list) => { if (scene.textures.exists(key)) return; const t = scene.textures.createCanvas(key, w, h), g = t.getContext(); for (const [x, y, ww, hh, c] of list) { g.fillStyle = c; g.fillRect(x, y, ww, hh); } t.refresh(); };
  make('d10_gull', 12, 10, [[2, 8, 8, 2, '#00000033'], [2, 4, 7, 4, '#f4f6fa'], [0, 3, 4, 2, '#8c919c'], [7, 1, 3, 4, '#f4f6fa'], [10, 3, 2, 1, '#e0b83f'], [8, 2, 1, 1, '#111'], [3, 8, 1, 1, '#e0b83f'], [6, 8, 1, 1, '#e0b83f']]);
  make('d10_gullfly', 14, 8, [[0, 2, 5, 2, '#c9cdd3'], [9, 2, 5, 2, '#c9cdd3'], [4, 3, 6, 3, '#f4f6fa'], [10, 4, 2, 1, '#e0b83f']]);
  make('d10_ice', 16, 16, [[1, 1, 14, 14, '#c9dbe8'], [2, 2, 12, 2, '#eef3fa'], [3, 6, 4, 1, '#a9c0d4'], [9, 10, 4, 1, '#a9c0d4'], [1, 14, 14, 2, '#7a95ad']]);
  make('d10_cap', 10, 7, [[1, 2, 8, 5, '#e0b83f'], [2, 1, 6, 2, '#e0b83f'], [3, 3, 2, 2, '#f4f1ea'], [6, 4, 2, 2, '#f4f1ea'], [4, 0, 2, 1, '#c99a2a']]);
  make('d10_ring', 6, 6, [[1, 0, 4, 1, '#e0b83f'], [0, 1, 1, 4, '#e0b83f'], [5, 1, 1, 4, '#e0b83f'], [1, 5, 4, 1, '#e0b83f'], [2, 0, 1, 1, '#fff6c0']]);
  make('d10_glove', 8, 8, [[1, 2, 6, 6, '#3f5f8a'], [1, 0, 1, 3, '#3f5f8a'], [3, 0, 1, 2, '#3f5f8a'], [5, 0, 1, 2, '#3f5f8a'], [1, 6, 6, 1, '#e9e3d0']]);
  make('d10_bottle', 12, 6, [[0, 1, 8, 4, '#4a8f7a'], [8, 2, 3, 2, '#4a8f7a'], [11, 2, 1, 2, '#8a6544'], [2, 2, 4, 2, '#e9e3d0']]);
}

function beach() {
  const { obj, img, at, px } = d9.duo, S = d9.duo.S, scene = S.scene;
  texB(scene);
  B = { carry: null, digs: 0, gulls: [] };
  // ice floes: only the dog is light enough
  for (const [x, y] of ICE) { img('d10_ice', px(x), px(y), 1.5); S.gaps.add(`${x},${y}`); }
  B.cap = img('d10_cap', px(CAP[0]), px(CAP[1]) - 2, 3).setVisible(!flag('d10_capgot'));
  obj('d10_cap', CAP[0], CAP[1], 'Badehætte', { who: 'dog', when: () => !flag('d10_capgot') && !B.carry });
  obj('d10_icefloe', 28, 14, 'Isflager', { who: 'z', when: () => !flag('d10_cap') });
  // the ring under the snow, and the bottle
  obj('d10_ringspot', RING[0], RING[1], 'Grav her', { who: 'dog', when: () => flag('d10_sm_ring') && !flag('d10_ringgot') && S.sniff });
  S.bones.push({ x: BOTTLE[0], y: BOTTLE[1], f: 'd10_bottle' });
  obj('d10_bottlespot', BOTTLE[0], BOTTLE[1], 'Noget, der glimter', { who: 'dog', when: () => !flag('d10_bottle') && S.sniff });
  // the seagulls
  if (!flag('d10_gulls')) GULLS.forEach(([x, y], i) => { if (!flag(`d10_g${i}`)) B.gulls.push({ i, s: scene.add.image(px(x), px(y), 'd10_gull').setDepth(10 + px(y) / 1000), t: Math.random() * 6 }); });
  // the yellow trail from the jetty to the ring
  S.ribbons = () => (flag('d10_glove') && !flag('d10_ringgot') ? [{ col: 0xffe04a, need: flag('d10_sm_ring') ? undefined : '__no', pts: [[8, 13], [9, 11], [6, 10], [7, 12], [4, 11], [5, 13], RING] }] : []);
  // what the dog carries in its mouth
  B.mouth = scene.add.image(0, 0, 'd10_ring').setDepth(40).setVisible(false);
  S.tick = (time) => {
    const d = S.d;
    if (B.carry) { B.mouth.setTexture(B.carry === 'cap' ? 'd10_cap' : 'd10_ring').setPosition(d.x + (d.dir === 'left' ? -5 : 5), d.y + 3).setDepth(d.depth + 0.001).setVisible(d.visible); } else B.mouth.setVisible(false);
    for (const g of B.gulls) {
      if (g.gone) continue;
      g.s.y += Math.sin(time / 400 + g.t) * 0.03;
      const near = Math.hypot(g.s.x - d.x, g.s.y - d.y), barked = time - (S.barkT || -9999) < 250;
      if (d9.duo.isDog() && (near < 20 || (barked && near < 80))) scare(g);
    }
  };
}
function scare(g) {
  const scene = d9.duo.S.scene;
  g.gone = true; setFlag(`d10_g${g.i}`); sfx('honk');
  g.s.setTexture('d10_gullfly');
  scene.tweens.add({ targets: g.s, y: g.s.y - 90, x: g.s.x + (Math.random() < 0.5 ? -60 : 60), alpha: 0, duration: 1200, onComplete: () => g.s.destroy() });
  const left = B.gulls.filter((x) => !x.gone).length;
  if (left) { d9.duo.pop(g.s.x, g.s.y, `${5 - left}/5`); return; }
  setFlag('d10_gulls'); sideToast(`Alle mågerne er væk! Ruth: "Så får kunderne ro." <span style="color:#c9c3b2">(Kunderne i kiosken venter lidt længere)</span>`);
}
function sideToast(t) { sfx('clue'); d9.duo.happy(); ui.toast(`${t}<br>Sidemission klaret (${sideDone()} af 4)`, 6500); }

// returns true when it handled the E
async function side(id, dog) {
  const say = (t) => ui.say(dog ? `${D()} 🐾` : null, t);
  if (id === 'bent' && !dog && !flag('d10_glove') && !flag('d10_ring')) {
    await ui.talk([
      [BENT, 'Du er politi, ikke? Så kan du måske hjælpe en gammel mand.', 'bent'],
      [BENT, 'Jeg har tabt min vielsesring. I sneen et sted mellem badebroen og hegnet. 51 år har den siddet der. Min kone bliver rasende.', 'bent'],
      [BENT, 'Her. Det er min handske. Den har ligget på den hånd hele vinteren. Måske kan din hund …', 'bent'],
    ]);
    setFlag('d10_glove'); sfx('click');
    ui.toast(`Gå hen til ${D()}, tryk <b>E</b>, og lad ${D()} snuse til handsken.`, 6000); return true;
  }
  if (id === 'bent' && dog && B?.carry === 'ring') {
    B.carry = null; setFlag('d10_ring');
    await ui.talk([[null, `${D()} lægger ringen i Bents hånd. Han kigger på den. Så kigger han på ${D()}.`], [BENT, 'Det her … Det skal du have tak for. Og du også, frøken. Jeg lægger drikkepenge til dig i kassen hver eneste runde i aften.', 'bent']]);
    sideToast(`Bent fandt sin ring! <span style="color:#c9c3b2">(+15 mønter fra start i hver runde i kiosken)</span>`); return true;
  }
  if (id === 'bent' && flag('d10_glove') && !flag('d10_ring') && !dog) { await ui.say(BENT, `Ringen ligger et sted i sneen. ${D()} har næsen. Jeg har bare kolde fingre.`, 'bent'); return true; }
  if (id === 'grethe' && !dog && !flag('d10_capask') && !flag('d10_cap')) {
    setFlag('d10_capask');
    await ui.talk([[GRETHE, 'Kan du se den gule prik derude på isen? Det er min badehætte. Vinden tog den.', 'grethe'], [GRETHE, 'Isen kan ikke bære et menneske. Men en hund … en let, klog hund …', 'grethe']]);
    ui.toast(`Isflagerne ligger ude i vandet til højre. Skift til ${D()} med <b>Q</b>.`, 5500); return true;
  }
  if (id === 'grethe' && dog && B?.carry === 'cap') {
    B.carry = null; setFlag('d10_cap'); setFlag('d10_scarf');
    await ui.talk([[null, `${D()} afleverer badehætten, kun lidt savlet på. Grethe er helt rørt.`], [GRETHE, 'Sikke en helt. Vent, jeg har strikket et halstørklæde til min barnebarns hund, men han vil ikke have det. Det her er dit nu.', 'grethe'], [null, `${D()} har fået et <b>rødt halstørklæde</b>. ${D()} er meget stolt.`]]);
    sideToast(`${D()} reddede badehætten og fik et halstørklæde.`); return true;
  }
  if (id === 'ruth' && !dog && !flag('d10_gullask') && !flag('d10_gulls') && flag('d10_ruth')) {
    setFlag('d10_gullask');
    await ui.say(RUTH, `Og hvis din hund keder sig: de forbandede måger stjæler mine pølser. Fem af dem. Jag dem væk, så skal ${D()} få en pølse.`, 'ruth');
    return false; // (then Ruth's normal talk goes on)
  }
  switch (id) {
    case 'd10_icefloe': await say('Isflager. De knager bare ved at se på dem. Ikke for mennesker.'); return true;
    case 'd10_cap':
      B.carry = 'cap'; setFlag('d10_capgot'); B.cap.setVisible(false); sfx('wuf');
      await say('Hætten er min nu. Nej. Den er Grethes. Men den er min lige nu.'); return true;
    case 'd10_ringspot':
      sfx('dig'); d9.duo.dirt(10, [0xf4f8fd, 0xcdd7e4, 0xc9c0ae]);
      if (++B.digs < 3) return true;
      B.carry = 'ring'; setFlag('d10_ringgot'); sfx('clue');
      await say('Noget skinner! Det smager af metal og gammel mand. Jeg bringer det til den gamle mand.'); return true;
    case 'd10_bottlespot': {
      sfx('dig'); d9.duo.dirt(10, [0xf4f8fd, 0xcdd7e4, 0xc9c0ae]); setFlag('d10_bottle');
      await ui.talk([[`${D()} 🐾`, 'En flaske! Med papir indeni! Den lugter af … nogen, jeg kender.'], [null, 'Du trækker sedlen ud af flasken. Den er skrevet med en hånd, du genkender.'], ...BOTTLE_NOTE.map((l) => [null, `<i>${l}</i>`])]);
      sideToast('Du fandt en flaskepost.'); return true;
    }
  }
  return false;
}
