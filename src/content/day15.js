// DAY 15 · Næstved · "Alibiet"
// Torben was released after 24 hours (day 12) and still wouldn't say where he was on Monday 30/11. Tonight he talks – but only to Zille.
//   1. THE SQUARE: Kasper texts the drive time (d15_ksms: Næstved → Nørrebro St. = 1 t 5 min, so anything after 22:50 clears him).
//      Torben by Lotte's bench (d15_hi): Bodega Kronen's Monday quiz, every Monday since 2006. He promised Susanne he'd stopped going.
//   2. BODEGA KRONEN (the brick house left of the station). Tonight is the Christmas extra quiz.
//      Bjarne the quizmaster (d15_bj) has photos from 30/11 on his phone – after the quiz. Kaj and Inge ("De Tre Vise Mænd",
//      only two of them tonight) need a third: THE PUB QUIZ (d15_team → d15_quiz), three rounds, the last one sent in by "W. fra Lærkevej".
//      Dennis at the dartboard (d15_den): THE DARTS GAME (aim across, then up/down) → his dart book: lost to Torben 23:31 (d15_darts).
//      Lis behind the bar (d15_lis) gives Torben's beer mug (d15_mug) → the yard: the dog finds his answer sheet, handed in 23:22 (d15_sheet).
//   3. MAIN PUZZLE: Bjarne's two photos (d15_phone): spot the 8 differences (d15_diff), then prove the late one is real and from
//      30/11 (d15_proof): the chalkboard, the advent wreath (1 candle = the week after 1st Advent, 29/11), the clock 23:48, the mirror.
//   4. All three proofs → Krogh calls: Torben is cleared (d15_cleared). Rask lives at Skovbrynet, east of the square.
//   5. SKOVBRYNET: Rask isn't home (d15_rask). Crutches by his door (d15_crutch, optional – a quiet hint for day 18).
//      The car under a tarpaulin (d15_tarp): lift a corner → Else the neighbour (d15_else) → Krogh → solved.
// Fixed facts: Torben at the quiz 19:30–00:30 on 30/11, team "Hjernerystelsen" won the final; photo 23:48; darts 23:31; sheet 23:22.
// Rask's car is under a green tarpaulin; in the street light the paint looks grey – or blue (day 18: a blue Saab). Henrik stays modest.
import { ui } from '../ui.js';
import { state, flag, setFlag, currentDay } from '../state.js';
import { sfx } from '../audio.js';
import * as d12 from './day12.js';

const T = 16;
const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'Hunden';
const TB = 'Torben Kjær', BOSS = 'Birgitte Krogh', KA = 'Kasper', HB = 'Henrik Bach';
const LIS = 'Lis', BJ = 'Bjarne', DEN = 'Dennis', KAJ = 'Kaj', INGE = 'Inge', ELSE = 'Else';
const solved = () => !!state.solved[15];
const f = (k) => solved() || flag(`d15_${k}`);
const set = (k) => setFlag(`d15_${k}`);
const today = () => currentDay() === 15 && !solved();
const sayT = (...a) => ui.say(...a).then(() => true);
const MINE = ['bodega', 'gaard', 'skov'];

export const music = null;
export const NPCS = {
  ...d12.NPCS,
  outside: [...(d12.NPCS.outside || []), { id: 'torben15', key: 'torben', name: TB, x: 6, y: 6, dir: 'down' }],
  bodega: [
    { id: 'lis', name: LIS, x: 10, y: 2, dir: 'down' },
    { id: 'bjarne', name: BJ, x: 19, y: 3, dir: 'down' },
    { id: 'dennis', name: DEN, x: 17, y: 2, dir: 'down' },
    { id: 'kaj', name: KAJ, x: 2, y: 4, dir: 'down' },
    { id: 'inge', name: INGE, x: 5, y: 4, dir: 'down' },
    { id: 'rival1', key: 'shop3', name: 'Quizdeltager', x: 9, y: 6, dir: 'up' },
    { id: 'rival2', key: 'shop2', name: 'Quizdeltager', x: 12, y: 6, dir: 'up' },
    { id: 'rival3', key: 'shop5', name: 'Quizdeltager', x: 17, y: 9, dir: 'up' },
    { id: 'rival4', key: 'shop4', name: 'Quizdeltager', x: 20, y: 9, dir: 'up' },
  ],
  skov: [{ id: 'else', name: ELSE, x: 8, y: 5, dir: 'right' }],
};
export const ALL_FLAGS = ['ksms', 'hi', 'in', 'lis', 'bj', 'team', 'quiz', 'phone', 'den', 'darts', 'mug', 'sheet', 'diff', 'proof',
  'cleared', 'rask', 'crutch', 'tarp', 'else'].map((k) => `d15_${k}`);

let A = null, SC = null;
// run fn once the screen is free (no dialog, no modal) – retries every 400 ms while this scene is still active
function whenFree(scene, delay, fn) {
  scene.time.delayedCall(delay, function tryIt() {
    if (SC !== scene) return;
    if (ui.busy) { scene.time.delayedCall(400, tryIt); return; }
    fn();
  });
}
const proofs = () => ['proof', 'darts', 'sheet'].filter(f).length;

// ---------- the line at the top ----------
export function hudText() {
  if (!today()) return null;
  let s;
  if (!f('hi')) s = 'Torben venter ved bænken på torvet';
  else if (!f('cleared')) {
    if (!MINE.includes(A)) s = 'Bodega Kronen: murstenshuset til venstre for stationen';
    else if (A === 'gaard') s = f('mug') && !f('sheet') ? `Lad ${D()} finde Torbens svarark: gå hen til ${D()}, og tryk E` : 'Gå tilbage ind i bodegaen';
    else {
      const todo = [];
      if (!f('quiz')) todo.push(f('team') ? 'vind quizzen med Kaj og Inge' : 'tal med Bjarne ved quizpulten');
      else if (!f('proof')) todo.push('tjek Bjarnes billeder (tal med Bjarne)');
      if (!f('darts')) todo.push('udfordr Dennis ved dartskiven');
      if (!f('sheet')) todo.push(f('mug') ? 'gårdens papircontainere (bagdøren)' : 'tal med Lis i baren');
      s = `Tjek Torbens alibi · beviser ${proofs()}/3 · ${todo.join(' · ')}`;
    }
  } else if (A !== 'skov') s = 'Skovbrynet, Rasks vej: gå mod øst fra torvet';
  else s = 'Kig dig omkring ved Rasks hus';
  return `<span class="tag">Dag 15</span> · Alibiet &nbsp;<span class="hud-where">➜ ${s}</span>`;
}
export function areaName() { return null; }

// ---------- arriving ----------
export function onEnter(area, scene) {
  A = area; SC = scene;
  if (!MINE.includes(area)) {
    d12.onEnter(area, scene);
    if (area === 'outside') {
      scene.add.text(6 * T + 8, 2 * T + 12, 'KRONEN', { fontFamily: 'VT323', fontSize: '7px', color: '#f2c76b', backgroundColor: '#3a2418', padding: { x: 1, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(6);
      scene.addGlow(6 * T + 8, 3 * T, 0.6, 0.45);
      scene.add.text(28 * T + 8, 4 * T + 10, 'Skovbrynet →', { fontFamily: 'VT323', fontSize: '7px', color: '#e9eef6', backgroundColor: '#2a2f3a', padding: { x: 1, y: 0 } }).setOrigin(0.5).setResolution(4).setDepth(6);
      const tb = scene.npc('torben15');
      if (tb && !today()) { tb.body.enable = false; tb.setVisible(false); tb.it.off = true; } // only there on the evening of day 15
      if (today() && !f('ksms')) whenFree(scene, 1800, async () => {
        set('ksms');
        await ui.talk([
          [null, '📱 En sms fra Kasper:'],
          [KA, '"Har regnet på det: Næstved → Nørrebro St. om natten er 1 t 5 min i bil. Var Torben i Næstved efter kl. 22:50, kan han ikke have været ved Volvoen kl. 23:54. ⏱️🚗"', 'kasper'],
        ]);
        ui.toast('Torben venter ved bænken med messingpladen.', 4500);
      });
      // the "!" over tonight's place: Torben first, then the bodega door, then the road east (not the police station)
      const mk = scene.marker;
      if (mk && today()) {
        const [mx, my] = !f('hi') ? [6 * T + 8, 6 * T - 12] : !f('cleared') ? [6 * T + 8, 2 * T - 2] : [28 * T + 8, 5 * T - 6];
        scene.tweens.killTweensOf(mk);
        mk.setPosition(mx, my);
        scene.tweens.add({ targets: mk, y: my - 3, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.inOut' });
      }
    }
    return;
  }
  if (area === 'bodega') {
    for (const [x, y, s] of [[2, 1, 0.8], [5, 1, 0.8], [11, 3, 0.45], [19, 1, 0.5], [20, 10, 0.5], [1, 10, 0.5]]) scene.addGlow(x * T + 8, y * T + 8, s, 0.4);
    const tv = scene.addGlow(19.5 * T + 8, T + 8, 0.6, 0.3, 0x9fc0ff);
    scene.tweens.add({ targets: tv, alpha: 0.15, yoyo: true, repeat: -1, duration: 1500 });
    for (const id of ['rival1', 'rival2', 'rival3', 'rival4', 'kaj', 'inge']) if (Math.random() < 0.5) scene.npcWander(id, 1);
    if (today() && !f('in')) whenFree(scene, 800, async () => {
      set('in');
      await ui.talk([
        [null, 'Varmen slår imod dig. Det lugter af fadøl, gran og frikadeller. Fra jukeboksen synger nogen om en hvid jul.'],
        [BJ, '"… OG DET VAR RUNDE ÉN! Fem minutters pause, så går vi videre!"', 'bjarne'],
        [N(), 'En quiz. Selvfølgelig er der quiz.'],
      ]);
      ui.toast('Bjarne står ved quizpulten til højre. Lis er bag baren.', 5000);
    });
  }
  if (area === 'skov') {
    scene.addGlow(4 * T + 8, 3 * T + 4, 0.5, 0.45);
    // the crutches by Rask's door
    if (!scene.textures.exists('d15_crutch')) {
      const t = scene.textures.createCanvas('d15_crutch', 10, 15), g = t.getContext(), r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      r(2, 0, 2, 15, '#8b8f99'); r(6, 1, 2, 14, '#8b8f99'); r(1, 0, 4, 2, '#3a3f4a'); r(5, 1, 4, 2, '#3a3f4a'); r(1, 6, 3, 2, '#3a3f4a'); r(5, 7, 3, 2, '#3a3f4a'); r(2, 0, 2, 1, '#eef3fa'); r(6, 1, 2, 1, '#eef3fa');
      t.refresh();
    }
    scene.add.image(14 * T + 10, 3 * T + 9, 'd15_crutch').setDepth(6);
    if (today() && f('cleared') && !f('rask')) whenFree(scene, 900, async () => {
      set('rask');
      await ui.talk([
        [null, 'Skovbrynet. Villaer med hække, snemænd og en enkelt oppustelig nisse, der er faldet om.'],
        [null, 'Nummer 7 er mørkt. Ingen julelys. Ingen fodspor i sneen på flisegangen. I carporten står noget stort under en grøn presenning.'],
        [N(), 'Poul Rask. Manden, hvis navn står på ordren fra 2006.'],
      ]);
      ui.toast('Du må ikke gå ind. Men du må godt kigge dig omkring.', 4500);
    });
  }
}

// ---------- doors ----------
export function gated(door) {
  if (door.to === 'bodega' || door.to === 'skov') return true;
  return d12.gated?.(door) ?? false;
}
export async function gate(scene, target) {
  if (target.area === 'bodega') {
    if (today() && !f('hi')) { await ui.say(null, 'Bodega Kronen. Indefra kan du høre en mikrofon og nogen, der griner. Men først: Torben venter ved bænken.'); return false; }
    return true;
  }
  if (target.area === 'skov') {
    if (today() && !f('cleared')) { await ui.say(null, 'Vejen mod øst fører ud til villakvarteret Skovbrynet. Først skal Torbens alibi tjekkes.'); return false; }
    return true;
  }
  return d12.gate(scene, target);
}

// ================= interaction =================
export async function interact(id, ctx) {
  if (id === 'torben15') return torben();
  if (!MINE.includes(ctx.area)) return d12.interact(id, ctx);
  switch (id) {
    case 'lis': case 'b_bar': return lis();
    case 'bjarne': case 'b_podium': return bjarne();
    case 'kaj': case 'inge': return team(id);
    case 'dennis': case 'b_dart': return dennis();
    case 'b_chalk': return sayT(null, f('darts') ? 'Kridttavlen ved dartskiven: "DENNIS – UBESEJRET SIDEN 2019". Nogen har streget "UBESEJRET" ud. To gange.' : 'Kridttavlen ved dartskiven: "DENNIS – UBESEJRET SIDEN 2019". Nogen har streget "UBESEJRET" ud.');
    case 'b_tv': return sayT(null, f('quiz') ? 'Quizskærmen: "VINDER: DE TRE VISE MÆND (+1)". Bjarne har tegnet en krone ved siden af med musen.' : 'Quizskærmen: "JULEEKSTRA · RUNDE 2 STARTER OM LIDT". Under står en julemand med en blyant.');
    case 'b_wreath': return sayT(null, 'En adventskrans på baren: gran, røde bånd og fire hvide lys. Tre af dem er tændt i aften – tredje søndag i advent var i søndags. Lis tænder et nyt hver søndag.');
    case 'b_juke': return jukebox();
    case 'rival1': case 'rival2': case 'rival3': case 'rival4': return rival(id);
    case 'g_bin': return bins();
    case 'else': return elseTalk(ctx);
    case 's_door': return knock();
    case 's_mail': return sayT(null, 'Postkassen: "P. RASK". Den er proppet med juletilbud og en lokalavis fra i lørdags.');
    case 's_crutch': return crutches();
    case 's_tarp': return tarp(ctx);
    default: return false;
  }
}

// ---------- Torben on the square ----------
async function torben() {
  if (solved() || f('cleared')) return sayT(TB, f('cleared') ? 'Jeg går hjem og fortæller Susanne det hele nu. Det skulle jeg have gjort for længe siden. … Tak.' : '…', 'torben');
  if (!today()) return sayT(TB, 'Lad mig være.', 'torben');
  if (f('hi')) return sayT(TB, ['Bodega Kronen. Huset til venstre for stationen. Spørg Bjarne. Og Dennis.', 'Lis bag baren kan ikke lide mig. Men hun lyver ikke.', 'Jeg venter her. Jeg har ventet på en bænk før.'][Math.floor(Math.random() * 3)], 'torben');
  await ui.talk([
    [null, 'Torben sidder på bænken med messingpladen. Han har sne på skuldrene, som om han har siddet der længe.'],
    [TB, 'Du kom. Godt. Jeg ville ikke sige det til Krogh. Og slet ikke til ham Bach bag spejlet.', 'torben'],
    [N(), 'Mandag den 30. november. Hvor var du?'],
    [TB, '… Bodega Kronen. Lige derovre. Mandagsquiz, fra halv otte til de lukkede.', 'torben'],
    [N(), 'Du sad i en celle i et døgn i stedet for at sige, at du var til quiz?'],
    [TB, 'Efter 2006 sad jeg derinde hver aften. I seks år. Til sidst sagde Susanne: dem eller mig.', 'torben'],
    [TB, 'Jeg valgte hende. Jeg holdt op. Alt undtagen mandagsquizzen. Hun tror, jeg er til bestyrelsesmøde i grundejerforeningen.', 'torben'],
    [TB, 'Det er det eneste sted i Næstved, hvor jeg er Torben. Ikke "ham stedfaren".', 'torben'],
  ]);
  const c = await ui.choose(null, 'Hvad siger du?', ['"Hvem kan bekræfte det?"', '"Du kunne have sparet os alle for meget."']);
  if (c === 1) await ui.say(TB, 'Jeg ved det. Men nu siger jeg det. Til dig.', 'torben');
  await ui.talk([
    [TB, 'Bjarne, quizmasteren. Han tager billeder til Facebook hver mandag. Og Dennis ved dartskiven. Jeg slog ham den aften. Det glemmer han aldrig.', 'torben'],
    [TB, 'Og vi afleverer svarark. Bjarne stempler dem med klokkeslæt. Han er … grundig.', 'torben'],
    [TB, 'I aften er der juleekstra-quiz. De er der alle sammen.', 'torben'],
  ]);
  set('hi');
  if (SC?.marker) { SC.tweens.killTweensOf(SC.marker); SC.marker.setPosition(6 * T + 8, 2 * T - 2); SC.tweens.add({ targets: SC.marker, y: 2 * T - 5, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.inOut' }); }
  ui.toast('Bodega Kronen er murstenshuset til venstre for stationen.', 5000);
  return true;
}

// ---------- the bodega ----------
async function lis() {
  if (solved() || !today()) return sayT(LIS, 'Kaffe? Den er gratis til politiet. Øllen er ikke.', 'lis');
  if (!f('lis')) {
    await ui.talk([
      [null, 'Lis tørrer et glas af med et viskestykke med nisser på. Hun ser på dig, før du har sagt noget.'],
      [LIS, 'Politi. Det kan jeg se på skoene.', 'lis'],
      [N(), 'Torben Kjær. Var han her mandag den 30. november?'],
      [LIS, 'Torben er her hver mandag. Og hver mandag drikker han to fadøl og en kop kaffe, og så går han hjem til Susanne og lyver.', 'lis'],
      [LIS, 'Jeg kan ikke lide ham. Men han var her. Spørg Bjarne. Han har styr på det hele.', 'lis'],
    ]);
    set('lis');
  }
  if (f('bj') && !f('mug')) {
    await ui.talk([
      [N(), 'Bjarne siger, at svararkene ender i papircontaineren i gården.'],
      [LIS, 'Det gør de. Den bliver tømt i morgen tidlig, så du har ikke lang tid.', 'lis'],
      [LIS, 'Der står fem containere. Held og lykke med at rode i dem.', 'lis'],
      [N(), `Jeg har en, der er god til at rode. Har du noget, Torben har rørt ved?`],
      [null, 'Lis tænker. Så rækker hun op og tager et stort ølkrus ned fra en krog over baren. Der står "TORBEN" på det med neglelak.'],
      [LIS, 'Hans faste krus. Det har ikke været vasket ordentligt siden 2006. Hvis din hund kan bruge det, så værsgo.', 'lis'],
    ]);
    set('mug'); sfx('clue');
    ui.toast(`${D()} har snuset til kruset. Gården ligger bag bagdøren til venstre.`, 5500);
    return true;
  }
  if (f('mug') && !f('sheet')) return sayT(LIS, 'Gården er bag bagdøren. Pas på glatføret.', 'lis');
  if (!f('bj')) return sayT(LIS, 'Bjarne står ved quizpulten. Ham med julesweateren. Du kan ikke overse ham. Du kan heller ikke overhøre ham.', 'lis');
  return sayT(LIS, ['Halvdelen af Næstved er her hver mandag. Den anden halvdel er her om tirsdagen.', 'Julesnapsen er IKKE til salg. Den er til mig.', 'Dennis har tabt én gang siden 2019. Det har han ikke tænkt sig at glemme.'][Math.floor(Math.random() * 3)], 'lis');
}

async function bjarne() {
  if (solved() || !today()) return sayT(BJ, 'Mandag halv otte! Og tirsdage i december! Tag en ven med!', 'bjarne');
  if (!f('bj')) {
    await ui.talk([
      [BJ, 'Velkommen, velkommen! Er du hold eller publikum?', 'bjarne'],
      [N(), `Politi. ${N()}. Torben Kjær siger, han var her mandag den 30. november.`],
      [BJ, 'Torben? Det var han. Hans hold vandt. "Hjernerystelsen". De vinder aldrig. Det var en historisk aften.', 'bjarne'],
      [BJ, 'Jeg tog billeder hele aftenen. De ligger på min telefon. Men jeg er midt i en quiz, og telefonen er mit stopur.', 'bjarne'],
      [BJ, 'Svararkene? Dem stempler jeg med klokkeslæt og smider i papircontaineren i gården bagefter. Spørg Lis.', 'bjarne'],
      [BJ, 'Men vent nu lidt …', 'bjarne'],
      [null, 'Bjarne kigger ud over lokalet. Hans blik lander på et bord med to ældre mennesker og en tom stol.'],
      [BJ, 'De Tre Vise Mænd er kun to i aften. Sæt dig hos Kaj og Inge. Vinder I, får du min telefon. Det er en aftale!', 'bjarne'],
    ]);
    set('bj');
    ui.toast('Kaj og Inge sidder ved bordet til venstre. Lis bag baren ved noget om svararkene.', 5500);
    return true;
  }
  if (!f('quiz')) return sayT(BJ, f('team') ? 'Hele holdet skal være ved bordet, før jeg starter runden! Snak med Kaj!' : 'Kaj og Inge mangler en tredje vismand. Bordet til venstre!', 'bjarne');
  if (!f('proof')) { await photos(); return true; }
  return sayT(BJ, 'Kom igen på mandag! Og tag hunden med. Den virker klogere end halvdelen af holdene.', 'bjarne');
}

async function team(id) {
  if (solved() || !today()) return sayT(id === 'kaj' ? KAJ : INGE, id === 'kaj' ? 'Vi vandt! Første gang i fire år! Inge har ringet til sin søster.' : 'Du er altid velkommen på holdet, min pige.', id);
  if (f('quiz')) return sayT(id === 'kaj' ? KAJ : INGE, id === 'kaj' ? 'Vi vandt! Og det var dig, der vidste det med risalamanden.' : 'Den sidste runde … det var vist en hilsen til dig, var det ikke? 😉', id);
  if (!f('bj')) return sayT(id === 'kaj' ? KAJ : INGE, id === 'kaj' ? 'Vi venter på Bjarne. Han tager altid en lang pause. Han ryger ikke, han snakker bare.' : 'Vi er De Tre Vise Mænd. Men Svend har influenza. Så nu er vi to.', id);
  if (!f('team')) {
    await ui.talk([
      [KAJ, 'Bjarne siger, du er vores tredje vismand! Sid ned, sid ned.', 'kaj'],
      [INGE, 'Vi er gode til Danmark og dårlige til alt efter 1985. Hvad er du god til?', 'inge'],
      [N(), 'Spor. Og jul, tror jeg.'],
      [KAJ, 'Så er vi uovervindelige.', 'kaj'],
      [INGE, 'Vi har én joker. Den giver dobbelt point i én runde. Brug den klogt.', 'inge'],
    ]);
    set('team');
  }
  const c = await ui.choose(BJ, '"Er De Tre Vise Mænd klar?"', ['Ja! Start quizzen', 'Ikke endnu'], 'bjarne');
  if (c !== 0) return true;
  const won = await pubQuiz();
  if (!won) return true;
  set('quiz'); sfx('cheer');
  await ui.talk([
    [BJ, '"… OG VINDEREN AF AFTENENS JULEEKSTRA ER … DE TRE VISE MÆND!"', 'bjarne'],
    [null, 'Kaj rejser sig så hurtigt, at stolen vælter. Inge krammer dig. Hun dufter af hyacinter.'],
    [BJ, 'En aftale er en aftale. Her er min telefon. Mandag den 30. november ligger lige her.', 'bjarne'],
  ]);
  set('phone');
  await photos();
  return true;
}

async function rival(id) {
  const lines = {
    rival1: '"Hjernedøde"? Ja, det er vores holdnavn. Nej, vi har ikke valgt det selv.',
    rival2: 'Vi var her mandag den 30. også. Torbens hold vandt. Ingen forstod noget. De vinder ALDRIG.',
    rival3: 'Vi er "Quizzy Rascals". Vi har aldrig vundet. Det er en del af konceptet.',
    rival4: 'Bjarne snyder ikke. Bjarne har bare meget stærke holdninger til, hvad der tæller som "rigtigt".',
  };
  return sayT('Quizdeltager', lines[id]);
}

async function jukebox() {
  const songs = ['"Last Christmas" – igen', '"Søren Banjomus" – nogen har trykket på den tre gange', '"White Christmas" – knitrende', '"Jeg har en drøm om en hvid jul" – Lis nynner med'];
  const c = await ui.choose(null, 'Jukeboksen. 5 kr. pr. sang. Der hænger en seddel: "INGEN LAST CHRISTMAS EFTER KL. 22. – LIS".', ['Læg en femmer i', 'Lad være']);
  if (c === 0) { sfx('coin'); await ui.say(null, `Den spiller: ${songs[Math.floor(Math.random() * songs.length)]}.`); }
  return true;
}

// ---------- the yard: the dog finds the answer sheet ----------
async function bins() {
  if (!today() || f('sheet')) return sayT(null, f('sheet') ? 'Papircontaineren. Her lå Torbens svarark – lige under en kasse fra et julesnapsfirma.' : 'En papircontainer. Fuld af pap, aviser og gamle svarark.');
  if (!f('mug')) return sayT(null, 'Fem papircontainere, propfulde af pap, aviser og svarark fra mange ugers quizzer. At lede med hænderne ville tage hele natten.');
  return sayT(null, `Fem containere. Det ville tage hele natten. Men ${D()} har allerede snuset til Torbens krus …`);
}
export function dogAction(scene) {
  if (A === 'gaard' && today() && f('mug') && !f('sheet')) return { label: `${D()}, find Torbens svarark! 👃`, run: () => dogBins(scene) };
  if (A === 'skov' && today() && f('rask') && !f('tarp')) return { label: `${D()}, snus til presenningen 👃`, run: () => dogTarp(scene) };
  if (MINE.includes(A)) return null;
  return d12.dogAction?.(scene) ?? null;
}
function dogBins(scene) {
  return new Promise((res) => {
    ui.toast(`${D()} snuser til jorden …`, 2500);
    sfx('sniff');
    scene.dogGoTo([[2, 2], [1, 4], [4, 4], [8, 2], [12, 2], [13, 2]], () => {
      ui.busy = true;
      const d = scene.dog; d.setFrame(0); sfx('sniff');
      scene.tweens.add({ targets: d, y: d.y + 5, duration: 300, yoyo: true, repeat: 2, onComplete: async () => {
        sfx('wuf'); scene.dogParked = false; scene.trail = [];
        for (let i = 0; i < 6; i++) {
          const p = scene.add.rectangle(d.x - 4 + Math.random() * 8, d.y + 6, 2, 2, 0xe9e3d0).setDepth(30);
          scene.tweens.add({ targets: p, x: p.x - 8 + Math.random() * 16, y: p.y - 6 - Math.random() * 8, alpha: 0, duration: 800, onComplete: () => p.destroy() });
        }
        ui.busy = false;
        await ui.say(null, `${D()} forbigår de første fire containere med næsen i vejret. Ved den sidste står ${D()} på bagbenene, stikker hovedet ned i hullet og trækker et krøllet ark op.`);
        set('sheet'); sfx('clue');
        await ui.message('Torbens svarark', `<div class="d15-sheet">
            <div class="d15-sh-head"><b>BODEGA KRONEN · MANDAGSQUIZ</b><span>Hold: <i class="d15-caps">HJERNERYSTELSEN</i></span><span>Runde 5 · Finalerunden</span></div>
            <ol><li class="d15-caps">SUSÅ</li><li class="d15-caps">29. NOVEMBER</li><li class="d15-caps">MØLLEHØJ</li><li class="d15-caps">GASOLIN'</li><li class="d15-caps">EN HEL MANDEL</li></ol>
            <div class="d15-stamp">MODTAGET<br><b>30 NOV · 23.22</b><br>– B.</div>
          </div><p>Store blokbogstaver. Torbens skrift. Og Bjarnes stempel: <b>afleveret kl. 23:22</b> – 32 minutter før Maja steg ind i Volvoen, 80 km herfra.</p>`, 'Gem det');
        await checkCleared();
        res();
      } });
    });
  });
}

// ================= THE PUB QUIZ =================
// ✏️ The questions. Round 3 is "sent in by W. from Lærkevej" – William: put your own questions about the two of you here.
// a = the right answer's index in opts. note = what the team says afterwards (optional).
const ROUNDS = [
  {
    title: 'Runde 1 · Danmark', intro: 'Første runde handler om vores eget lille land!',
    qs: [
      { q: 'Hvilken å løber gennem Næstved?', opts: ['Gudenåen', 'Suså', 'Mølleåen', 'Skjern Å'], a: 1, note: 'Suså! Torben svarer altid Suså. Til alt.' },
      { q: 'Hvad hedder Danmarks højeste naturlige punkt?', opts: ['Himmelbjerget', 'Ejer Bavnehøj', 'Møllehøj', 'Yding Skovhøj'], a: 2, note: 'Møllehøj. 170,86 meter. Kaj har været deroppe. Han siger, han kunne se Sverige. Det kunne han ikke.' },
      { q: 'Hvad hedder Danmarks største ø (Grønland ikke medregnet)?', opts: ['Fyn', 'Sjælland', 'Lolland', 'Bornholm'], a: 1 },
    ],
  },
  {
    title: 'Runde 2 · Jul', intro: 'Anden runde: julen! Og jeg vil ikke høre nogen synge svarene!',
    qs: [
      { q: 'Hvilken dato var 1. søndag i advent i år?', opts: ['22. november', '29. november', '1. december', '6. december'], a: 1, note: '29. november. Lis tændte det første lys i kransen den søndag.' },
      { q: 'Hvad gemmer man i risalamanden juleaften?', opts: ['En hel mandel', 'En mønt', 'En rosin', 'En lille nisse'], a: 0 },
      { q: 'Hvilket land kom juletræet til Danmark fra omkring år 1800?', opts: ['Sverige', 'England', 'Tyskland', 'Norge'], a: 2 },
    ],
  },
  {
    title: 'Runde 3 · Ekstrarunde', intro: 'Den sidste runde er sendt ind af en vis "W. fra Lærkevej". Han siger, at kun én her i lokalet kan svare på den …', special: true,
    qs: [
      { q: 'Hvad er Williams yndlingsret?', opts: ['Pastasnask', 'Flæskestegssandwich', 'Stegt flæsk med persillesovs', 'Pizza'], a: 1, note: 'Flæskestegssandwich! Med rødkål og agurkesalat, håber jeg. Den mand har styr på det.' },
      { q: 'Hvad er Williams yndlingsfarve?', opts: ['Rød', 'Grøn', 'Blå', 'Sort'], a: 2, note: 'Blå! Så ved du, hvilken farve gavepapir du skal bruge.' },
      { q: () => `Hvor mange lande har ${N()} og William været i sammen – ud over Danmark?`, opts: ['3', '4', '5', '6'], a: 2, note: 'Fem: England, Italien, Canada, USA og Tyskland. Bjarne læser en ekstra linje op: "… og han glæder sig til alle dem, der mangler." Inge siger "Åååh".' },
    ],
  },
];
// the other teams' points per round
const RIVALS = [
  { name: 'Hjernedøde', pts: [2, 2, 2] },
  { name: 'Quizzy Rascals', pts: [1, 2, 1] },
  { name: 'Lis\' Mor', pts: [2, 1, 1] },
];
const txt = (v) => (typeof v === 'function' ? v() : v);
function pubQuiz() {
  return new Promise((resolve) => {
    let r = 0, qi = 0, mine = [0, 0, 0], joker = -1, answered = false, stage = 'intro';
    const m = ui.modal(`<div class="d15-quiz"><div class="d15-qmain"></div><div class="d15-qside"></div></div>`, 'd15 d15-wide');
    const $ = (s) => m.box.querySelector(s);
    const total = (arr) => arr.reduce((a, b) => a + b, 0);
    const board = () => {
      const rows = [{ name: `De Tre Vise Mænd <small>(+ ${N()})</small>`, sum: total(mine), me: true }, ...RIVALS.map((t) => ({ name: t.name, sum: total(t.pts.slice(0, stage === 'end' ? 3 : r)) }))];
      $('.d15-qside').innerHTML = `<div class="d15-qb-title">STILLING</div>${rows.map((t) => `<div class="d15-qb-row${t.me ? ' me' : ''}"><span>${t.name}</span><b>${t.sum}</b></div>`).join('')}
        <div class="d15-joker ${joker >= 0 ? 'used' : ''}">🃏 Joker: ${joker >= 0 ? `brugt i runde ${joker + 1}` : 'ikke brugt'}</div>`;
    };
    const render = () => {
      board();
      const R = ROUNDS[r];
      if (stage === 'intro') {
        $('.d15-qmain').innerHTML = `<div class="d15-qround">${R.title}${R.special ? ` · ${N()} &amp; William` : ''}</div>
          <p class="d15-qintro">🎤 <b>Bjarne:</b> "${R.intro}"</p>
          ${joker < 0 ? '<label class="d15-jk"><input type="checkbox" class="jk"> 🃏 Brug jokeren på denne runde (dobbelt point)</label>' : ''}
          <div class="row"><button class="btn go">Start runden</button></div>`;
        $('.go').onclick = () => { if ($('.jk')?.checked) joker = r; stage = 'q'; qi = 0; answered = false; sfx('click'); render(); };
        return;
      }
      if (stage === 'q') {
        const Q = R.qs[qi];
        $('.d15-qmain').innerHTML = `<div class="d15-qround">${R.title}${joker === r ? ' · 🃏 JOKER' : ''}<span>Spørgsmål ${qi + 1}/${R.qs.length}</span></div>
          <div class="d15-qq">${txt(Q.q)}</div>
          <div class="d15-opts">${Q.opts.map((o, i) => `<button class="d15-opt" data-i="${i}">${'ABCD'[i]}. ${txt(o)}</button>`).join('')}</div>
          <div class="d15-qnote"></div><div class="row"><button class="btn next hidden">${qi < R.qs.length - 1 ? 'Næste spørgsmål' : 'Aflever svararket'}</button></div>`;
        m.box.querySelectorAll('.d15-opt').forEach((b) => { b.onclick = () => {
          if (answered) return; answered = true;
          const i = +b.dataset.i, ok = i === Q.a;
          b.classList.add(ok ? 'right' : 'wrong'); m.box.querySelectorAll('.d15-opt')[Q.a].classList.add('right');
          if (ok) { mine[r] += joker === r ? 2 : 1; sfx('clue'); } else sfx('wrong');
          const who = qi % 2 ? `<b>${INGE}:</b>` : `<b>${KAJ}:</b>`;
          $('.d15-qnote').innerHTML = `${ok ? '✓ Rigtigt!' : `✗ Det rigtige svar var <b>${txt(Q.opts[Q.a])}</b>.`} ${Q.note ? `${who} ${Q.note}` : ''}`;
          $('.next').classList.remove('hidden'); $('.next').focus(); board();
        }; });
        $('.next').onclick = () => { sfx('click'); answered = false; if (qi < R.qs.length - 1) { qi++; render(); } else { stage = 'after'; render(); } };
        return;
      }
      if (stage === 'after') {
        const last = r === ROUNDS.length - 1;
        const said = r === 0 ? 'Svararkene er samlet ind! Lis, kaffe til quizmasteren!' : r === 1 ? 'Så er der kun én runde tilbage. Og den er … personlig.' : 'Så tæller jeg sammen. Ingen må snyde, mens jeg tæller. Dennis!';
        $('.d15-qmain').innerHTML = `<div class="d15-qround">${R.title} · slut</div><p class="d15-qintro">🎤 <b>Bjarne:</b> "${said}"</p>
          <p>De Tre Vise Mænd fik <b>${mine[r]} point</b> i denne runde.</p><div class="row"><button class="btn go">${last ? 'Se resultatet' : 'Næste runde'}</button></div>`;
        r++; board(); r--;
        $('.go').onclick = () => { sfx('click'); if (last) { stage = 'end'; render(); } else { r++; stage = 'intro'; render(); } };
        return;
      }
      // the end
      const best = Math.max(...RIVALS.map((t) => total(t.pts)));
      const won = total(mine) > best;
      $('.d15-qmain').innerHTML = `<div class="d15-qround">Resultat</div>${won
        ? `<p class="d15-qintro">🎤 <b>Bjarne:</b> "Med ${total(mine)} point … DE TRE VISE MÆND!"</p><p>Kaj slår i bordet. Inge giver dig et kram. Hele bodegaen klapper – undtagen Hjernedøde.</p>`
        : `<p class="d15-qintro">🎤 <b>Bjarne:</b> "Med ${best} point … Hjernedøde! Igen!"</p><p>${KAJ}: "Pyt. Bjarne holder altid en omkamp i december, hvis man køber ham en kaffe." ${total(mine) === best ? 'Det var lige ved og næsten!' : ''}<br><span class="muted">Tip: Jokeren giver dobbelt point i den runde, du er bedst til.</span></p>`}
        <div class="row">${won ? '<button class="btn ok">Hent præmien</button>' : '<button class="btn ghost no">Ikke nu</button><button class="btn again">Omkamp!</button>'}</div>`;
      board();
      if (won) $('.ok').onclick = () => { m.close(); resolve(true); };
      else {
        $('.again').onclick = () => { r = 0; qi = 0; mine = [0, 0, 0]; joker = -1; stage = 'intro'; sfx('click'); render(); };
        $('.no').onclick = () => { m.close(); resolve(false); };
      }
    };
    render();
  });
}

// ================= DARTS =================
// Dennis throws first; she has to beat his three darts. She aims in two steps: first across (a line sweeps left–right,
// press to stop it), then up–down. Each lost game Dennis gets a bit worse ("han har drukket en fadøl mere").
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const DENNIS = [[[20, 1], [19, 1], [5, 1]], [[20, 1], [1, 1], [5, 1]], [[5, 1], [1, 1], [0, 0]], [[0, 0], [0, 0], [0, 0]]]; // [segment, multiplier] per attempt
function scoreAt(dx, dy) { // dx, dy relative to the board's centre, in units of its radius (1 = outer edge of the double ring)
  const r = Math.hypot(dx, dy);
  if (r > 1) return { pts: 0, label: 'Ved siden af' };
  if (r < 0.06) return { pts: 50, label: 'BULLSEYE!' };
  if (r < 0.13) return { pts: 25, label: 'Bull · 25' };
  const ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360 + 9) % 360;
  const seg = ORDER[Math.floor(ang / 18)];
  if (r > 0.55 && r < 0.64) return { pts: seg * 3, label: `Triple ${seg} · ${seg * 3}` };
  if (r > 0.92) return { pts: seg * 2, label: `Double ${seg} · ${seg * 2}` };
  return { pts: seg, label: `${seg}` };
}
function segPos(seg, mult) { // where Dennis' dart lands for a segment
  if (!seg) return [1.15 + Math.random() * 0.1, -0.3];
  const a = (ORDER.indexOf(seg) * 18) * Math.PI / 180, rr = mult === 3 ? 0.6 : mult === 2 ? 0.96 : 0.36 + Math.random() * 0.12;
  return [Math.sin(a) * rr, -Math.cos(a) * rr];
}
let dennisTries = 0;
async function dennis() {
  if (solved() || !today()) return sayT(DEN, f('darts') ? 'To gange. To gange på en måned. Jeg sælger skiven.' : 'Kom igen, når du har øvet dig.', 'dennis');
  if (f('darts')) return sayT(DEN, 'Jeg har skrevet dig ind i bogen. Med blyant. Måske visker jeg det ud igen.', 'dennis');
  if (!f('den')) {
    await ui.talk([
      [null, 'En mand i en blå skjorte med "DENNIS" broderet på brystet står ved dartskiven. Han holder en pil op mod lyset, som om den har gjort ham noget.'],
      [N(), 'Torben Kjær siger, at han slog dig i dart mandag den 30.'],
      [DEN, 'Det siger han, ja. Det siger han til alle.', 'dennis'],
      [DEN, 'Jeg skriver hver eneste kamp ned i min dartbog. Dato, klokkeslæt, resultat. Siden 2019.', 'dennis'],
      [N(), 'Må jeg se den?'],
      [DEN, 'Bogen er kun for folk, der har slået mig. Det er to i hele verden. Den ene er Torben.', 'dennis'],
      [DEN, 'Slå mig, så får du den at se.', 'dennis'],
    ]);
    set('den');
  }
  const c = await ui.choose(DEN, `"Tre pile hver. Højeste sum vinder. Jeg kaster først."`, ['Tag imod udfordringen', 'Ikke lige nu'], 'dennis');
  if (c !== 0) return true;
  const won = await darts();
  if (won === null) return true;
  dennisTries++;
  if (!won) {
    await ui.say(DEN, ['Ha! Bare rolig. Den første gang er altid svær. Det sagde jeg også til Torben.', 'Igen? Fint. Lis, en fadøl mere. Jeg skal fejre.', 'Jeg … jeg er vist lidt træt. Det er de fadøl.'][Math.min(2, dennisTries - 1)], 'dennis');
    return true;
  }
  sfx('cheer');
  await ui.talk([
    [null, 'Dennis stirrer på skiven. Så på dig. Så på skiven igen.'],
    [DEN, '… To. Nu er der to i hele verden.', 'dennis'],
    [null, 'Han tager en lille sort notesbog op af brystlommen og bladrer langsomt, som om hver side gør ondt.'],
  ]);
  set('darts'); sfx('clue');
  await ui.message('Dennis\' dartbog', `<div class="d15-book">
      <div class="d15-bk-row"><span>Man 23/11 · 21.05</span><span>Dennis – Bjarne</span><b>VUNDET</b></div>
      <div class="d15-bk-row"><span>Man 23/11 · 22.40</span><span>Dennis – Kaj</span><b>VUNDET</b></div>
      <div class="d15-bk-row hl"><span>Man 30/11 · <b>23.31</b></span><span>Dennis – Torben K.</span><b>TABT (!!)</b></div>
      <div class="d15-bk-note">Han ramte dobbelt 16 til sidst. HELDIG. Omkamp næste mandag.</div>
      <div class="d15-bk-row"><span>Man 7/12 · 22.15</span><span>Dennis – Torben K.</span><b>VUNDET</b></div>
      <div class="d15-bk-row"><span>Tir 15/12 · ${new Date().toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Copenhagen' }).replace(':', '.')}</span><span>Dennis – politiet</span><b>TABT</b></div>
    </div><p>Mandag den 30. november kl. 23:31 stod Torben ved dartskiven i Næstved. 23 minutter før Maja steg ind i Volvoen.</p>`, 'Tak, Dennis');
  await checkCleared();
  return true;
}
function darts() {
  return new Promise((resolve) => {
    const S = 340, C = S / 2, RB = 132; // canvas size, centre, board radius (outer double)
    const him = DENNIS[Math.min(dennisTries, DENNIS.length - 1)];
    const hisPts = him.reduce((a, [s, k]) => a + s * k, 0);
    const m = ui.modal(`<h2>Dart mod Dennis</h2>
      <div class="d15-darts"><canvas width="${S}" height="${S}"></canvas>
        <div class="d15-dside"><div class="d15-dsc"><span>Dennis</span><b class="hs">${hisPts}</b></div><div class="d15-dsc me"><span>${N()}</span><b class="ms">0</b></div>
          <div class="d15-dthrows"></div><div class="d15-dhelp"></div></div></div>
      <div class="row"><button class="btn ghost no">Giv op</button><button class="btn act">Kast!</button></div>`, 'd15 d15-wide');
    const cv = m.box.querySelector('canvas'), g = cv.getContext('2d'), $ = (s) => m.box.querySelector(s);
    let phase = 'dennis', x = 0, y = 0, t0 = performance.now(), mineDarts = [], his = [], dartsLeft = 3, raf = 0, total = 0, flying = null;
    const drawBoard = () => {
      g.fillStyle = '#1f2a24'; g.fillRect(0, 0, S, S);
      g.fillStyle = '#16171c'; g.beginPath(); g.arc(C, C, RB + 26, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 20; i++) {
        const a0 = ((i * 18 - 9) - 90) * Math.PI / 180, a1 = ((i * 18 + 9) - 90) * Math.PI / 180;
        const ring = (r0, r1, col) => { g.fillStyle = col; g.beginPath(); g.arc(C, C, r1, a0, a1); g.arc(C, C, r0, a1, a0, true); g.closePath(); g.fill(); };
        const dark = i % 2 === 0;
        ring(RB * 0.13, RB * 0.55, dark ? '#1b1b1b' : '#efe2bd');
        ring(RB * 0.55, RB * 0.64, dark ? '#c0302a' : '#2f8a4a');
        ring(RB * 0.64, RB * 0.92, dark ? '#1b1b1b' : '#efe2bd');
        ring(RB * 0.92, RB, dark ? '#c0302a' : '#2f8a4a');
        const am = (i * 18 - 90) * Math.PI / 180;
        g.fillStyle = '#f1ead2'; g.font = '18px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(ORDER[i]), C + Math.cos(am) * (RB + 14), C + Math.sin(am) * (RB + 14));
      }
      g.fillStyle = '#2f8a4a'; g.beginPath(); g.arc(C, C, RB * 0.13, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c0302a'; g.beginPath(); g.arc(C, C, RB * 0.06, 0, Math.PI * 2); g.fill();
      const dart = (px, py, col) => { g.fillStyle = '#00000099'; g.fillRect(px - 2, py + 1, 5, 4); g.fillStyle = '#e9ecef'; g.fillRect(px - 2, py - 2, 4, 4); g.fillStyle = '#8b8f99'; g.fillRect(px + 1, py - 10, 3, 9); g.fillStyle = col; g.fillRect(px + 2, py - 18, 3, 9); g.fillRect(px, py - 21, 7, 5); g.fillStyle = '#ffffff55'; g.fillRect(px + 2, py - 20, 1, 3); };
      for (const [dx, dy] of his) dart(C + dx * RB, C + dy * RB, '#3f6b8a');
      for (const d of mineDarts) dart(d.px, d.py, '#c0302a');
    };
    const help = (h) => { $('.d15-dhelp').innerHTML = h; };
    const throws = () => {
      $('.d15-dthrows').innerHTML = mineDarts.map((d, i) => `<div>Pil ${i + 1}: <b>${d.label}</b></div>`).join('') + (dartsLeft ? `<div class="muted">${dartsLeft} pil${dartsLeft === 1 ? '' : 'e'} tilbage</div>` : '');
      $('.ms').textContent = total;
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      drawBoard();
      const tt = (now - t0) / 1000;
      if (phase === 'x' || phase === 'y') {
        const speed = 2.4 + (3 - dartsLeft) * 0.25;
        const v = Math.sin(tt * speed) * (RB + 12);
        g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.setLineDash([6, 4]);
        if (phase === 'x') { x = v; g.beginPath(); g.moveTo(C + x, 6); g.lineTo(C + x, S - 6); g.stroke(); }
        else { y = v; g.beginPath(); g.moveTo(C + x, 6); g.lineTo(C + x, S - 6); g.stroke(); g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(6, C + y); g.lineTo(S - 6, C + y); g.stroke(); }
        g.setLineDash([]);
      }
      if (flying) {
        const k = Math.min(1, (now - flying.t) / 260);
        const px = flying.px, py = flying.py - (1 - k) * 60, sz = 1 + (1 - k) * 2;
        g.fillStyle = '#c0302a'; g.fillRect(px - sz, py - 10 * sz, 2 * sz, 9 * sz);
        if (k >= 1) { const fl = flying; flying = null; land(fl); }
      }
    };
    const land = (d) => {
      sfx('thunk');
      mineDarts.push(d); total += d.pts; dartsLeft--; throws();
      help(d.pts ? `<b>${d.label}</b>` : `<b>Ved siden af!</b> Dennis fniser.`);
      if (dartsLeft > 0) { setTimeout(() => { phase = 'x'; t0 = performance.now(); help('Sigt <b>vandret</b>: stop den gule linje med <b>mellemrum</b> eller "Kast!".'); }, 700); return; }
      phase = 'done';
      setTimeout(() => {
        const won = total > hisPts;
        help(won ? `<b>Du vinder ${total} – ${hisPts}!</b>` : `<b>Dennis vinder ${hisPts} – ${total}.</b>`);
        $('.act').textContent = 'Færdig';
      }, 500);
    };
    const act = () => {
      if (phase === 'x') { phase = 'y'; t0 = performance.now(); sfx('click'); help('Sigt <b>lodret</b>: stop den hvide linje.'); return; }
      if (phase === 'y') {
        phase = 'fly'; sfx('whoosh');
        const jx = (Math.random() - 0.5) * 8, jy = (Math.random() - 0.5) * 8; // a shaky hand
        const px = C + x + jx, py = C + y + jy, sc = scoreAt((px - C) / RB, (py - C) / RB);
        flying = { px, py, t: performance.now(), ...sc };
        return;
      }
      if (phase === 'done') { finish(total > hisPts); }
    };
    const finish = (v) => { cancelAnimationFrame(raf); window.removeEventListener('keydown', key); m.close(); resolve(v); };
    const key = (e) => { if (['Space', 'Enter'].includes(e.code)) { e.preventDefault(); act(); } else if (e.code === 'Escape') finish(null); };
    window.addEventListener('keydown', key);
    $('.act').onclick = act;
    cv.onclick = act;
    $('.no').onclick = () => finish(phase === 'done' ? total > hisPts : null);
    // Dennis throws his three darts first
    help('Dennis kaster …'); $('.act').disabled = true;
    raf = requestAnimationFrame(loop);
    him.forEach(([s, k], i) => setTimeout(() => { his.push(segPos(s, k)); sfx(s ? 'thunk' : 'wrong'); }, 500 + i * 650));
    setTimeout(() => {
      $('.act').disabled = false; phase = 'x'; t0 = performance.now(); throws();
      help(`Dennis fik <b>${hisPts}</b>. ${hisPts ? 'Slå det!' : 'Han ramte væggen. Tre gange.'}<br>Sigt <b>vandret</b>: stop den gule linje med <b>mellemrum</b> eller "Kast!".`);
    }, 500 + 3 * 650 + 200);
  });
}

// ================= MAIN PUZZLE: the two photos =================
// Bjarne's photos from Monday 30/11: 22:10 (round 2) and 23:48 (the winners). Same spot behind his podium. 160 × 100 pixel scenes.
const DIFFS = [
  { k: 'clock', rects: [[112, 12, 20, 20]], text: 'Uret: 22:10 → 23:48.' },
  { k: 'candle', rects: [[58, 40, 26, 16]], text: 'Det tændte lys i adventskransen er brændt ned.' },
  { k: 'window', rects: [[2, 4, 30, 34]], text: 'Det er begyndt at sne udenfor.' },
  { k: 'trophy', rects: [[136, 0, 16, 10], [36, 44, 20, 14], [40, 58, 16, 22]], text: 'Pokalen er væk fra hylden – Torben står og holder den over hovedet.' },
  { k: 'tv', rects: [[134, 12, 26, 20]], text: 'Skærmen: "RUNDE 2" → "VINDER!".' },
  { k: 'dennis', rects: [[94, 40, 16, 26], [16, 52, 16, 28]], text: 'Dennis står ikke længere ved baren, men ved dartskiven.' },
  { k: 'darts', rects: [[2, 38, 34, 20]], text: 'Der sidder pile i skiven, og kridttavlen siger T 2 – D 1.' },
  { k: 'mirror', rects: [[64, 2, 48, 34]], text: 'Spejlbilledet: Torben sidder ikke længere – han står med armene i vejret.' },
];
const PROOF = [
  { q: 'Bevis, at billederne er fra en mandagsquiz den 30. november.', k: 'chalk', rect: [32, 4, 30, 26], ok: 'Kridttavlen: <b>"MANDAGSQUIZ · 30/11"</b>.', no: 'Datoen … Står den skrevet et sted?' },
  { q: 'Men tavlen kan være skrevet når som helst. Hvad viser, at det ikke er en anden mandag?', k: 'wreath', rect: [58, 40, 26, 16], ok: 'Adventskransen: <b>præcis ét lys er tændt</b>. 1. søndag i advent var den 29/11. Mandagen før var der intet lys, mandagen efter to.', no: 'Noget i lokalet, der ændrer sig fra uge til uge i december …' },
  { q: 'Hvad er klokken på det sene billede?', k: 'clock', rect: [112, 12, 20, 20], ok: 'Uret viser <b>23:48</b>. Seks minutter senere steg Maja ind i Volvoen på Nørrebro – 80 km herfra.', no: 'Klokken … Kig efter et ur.' },
  { q: 'Er Torben klippet ind på billedet? Find det, der beviser, at han virkelig stod dér.', k: 'mirror', rect: [64, 2, 48, 34], ok: 'Spejlet bag baren: <b>Torben med pokalen, set bagfra</b>. Den, der klipper en person ind på et billede, glemmer altid spejlet.', no: 'Hvis nogen havde klippet ham ind, hvad ville de så have glemt? Noget, der viser rummet en gang til …' },
];
function px(x, y, w, h, c) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`; }
function fig(x, y, p, o = {}) { // a little person, head top-left at x,y (5 wide)
  let s = px(x, y + 1, 5, 4, p.skin) + px(x, y, 5, 2, p.hair) + px(x - 1, y + 1, 1, 3, p.hair) + px(x + 5, y + 1, 1, o.long ? 5 : 2, p.hair);
  if (o.back) s += px(x, y, 5, 5, p.hair);
  else s += px(x + 1, y + 3, 1, 1, '#1b1d24') + px(x + 3, y + 3, 1, 1, '#1b1d24') + (p.glasses ? px(x, y + 3, 5, 1, '#cfd3da88') : '');
  s += px(x - 1, y + 5, 7, o.sit ? 6 : 8, p.top);
  if (o.arms) s += px(x - 3, y - 2, 2, 8, p.top) + px(x + 6, y - 2, 2, 8, p.top) + px(x - 3, y - 3, 2, 2, p.skin) + px(x + 6, y - 3, 2, 2, p.skin);
  else s += px(x - 2, y + 6, 1, 5, p.top) + px(x + 6, y + 6, 1, 5, p.top);
  if (!o.sit) s += px(x, y + 13, 2, 6, p.bottom) + px(x + 3, y + 13, 2, 6, p.bottom);
  return s;
}
const TOR = { skin: '#d9a888', hair: '#b8b0a0', top: '#5a4632', bottom: '#26262c', glasses: true };
const DENP = { skin: '#e3b48f', hair: '#3a2a1e', top: '#3f6b8a', bottom: '#2a2a35' };
const LISP = { skin: '#f0c6a0', hair: '#d9a441', top: '#2c2c33', bottom: '#2a2a35' };
const MATE1 = { skin: '#e9c09b', hair: '#3a2a1e', top: '#3f5a3a', bottom: '#2a2a35' };
const MATE2 = { skin: '#f0d0b4', hair: '#c4782e', top: '#8a3340', bottom: '#2a2a35' };
function hand(cx, cy, ang, len, col) { const a = (ang - 90) * Math.PI / 180; return `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * len).toFixed(1)}" y2="${(cy + Math.sin(a) * len).toFixed(1)}" stroke="${col}" stroke-width="1.2" stroke-linecap="round"/>`; }
function photoSVG(late) {
  let s = '';
  s += px(0, 0, 160, 62, '#24402f'); for (let x = 3; x < 160; x += 6) s += px(x, 0, 1, 52, '#1d3426');
  s += px(0, 52, 160, 10, '#5a3a22') + px(0, 52, 160, 1, '#8d6542') + px(0, 62, 160, 38, '#4f3424');
  for (let y = 66; y < 100; y += 6) s += px(0, y, 160, 1, '#432b1e');
  // window (snow on the late one)
  s += px(4, 6, 26, 30, '#3a2418') + px(6, 8, 22, 26, '#1d2a44') + px(16, 8, 2, 26, '#3a2418') + px(6, 20, 22, 2, '#3a2418') + px(4, 34, 26, 2, '#6a4426');
  if (late) { for (const [a, b] of [[8, 11], [12, 15], [21, 10], [25, 17], [9, 25], [14, 29], [23, 26], [26, 31], [19, 14], [11, 19]]) s += px(a, b, 1, 1, '#e9eef6'); s += px(6, 32, 22, 2, '#e9eef6') + px(4, 33, 26, 1, '#ffffff'); }
  // chalkboard: MANDAGSQUIZ 30/11 (the same on both)
  s += px(34, 6, 26, 22, '#6a4426') + px(36, 8, 22, 18, '#1f2a24');
  s += '<text x="47" y="14" font-size="4.2" fill="#e9eef6" text-anchor="middle" font-family="VT323,monospace">MANDAGS-</text><text x="47" y="19" font-size="4.2" fill="#e9eef6" text-anchor="middle" font-family="VT323,monospace">QUIZ</text><text x="47" y="25" font-size="5" fill="#ffd84a" text-anchor="middle" font-family="VT323,monospace">30/11</text>';
  // the mirror behind the bar, and the room in it
  s += px(66, 4, 44, 30, '#c9a25a') + px(68, 6, 40, 26, '#7d93a8') + px(70, 8, 10, 6, '#a9bdd0') + px(68, 26, 40, 6, '#5f7388');
  s += px(76, 24, 26, 3, '#6a5040');
  s += late ? fig(86, 9, TOR, { back: true, arms: true }) + px(84, 3, 4, 4, '#f2c76b') : fig(86, 15, TOR, { back: true, sit: true });
  // shelf with bottles, the trophy (only on the early one)
  s += px(112, 8, 44, 2, '#6a4426');
  for (let x = 113; x < 136; x += 4) s += px(x, 2, 2, 6, ['#3f8f5a', '#c0453f', '#e9e3d0', '#c99a3a', '#5fa3c9', '#8a3340'][(x / 4) % 6 | 0]);
  if (!late) s += px(141, 1, 7, 2, '#f2c76b') + px(143, 3, 3, 3, '#f2c76b') + px(142, 6, 5, 2, '#c99a3a') + px(140, 1, 1, 2, '#f2c76b') + px(148, 1, 1, 2, '#f2c76b');
  for (let x = 150; x < 156; x += 4) s += px(x, 2, 2, 6, '#7a4a2a');
  // clock
  s += `<circle cx="122" cy="22" r="7.5" fill="#f1ead2" stroke="#3a2418" stroke-width="1.6"/>`;
  for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; s += px(+(122 + Math.sin(a) * 6).toFixed(1) - 0.4, +(22 - Math.cos(a) * 6).toFixed(1) - 0.4, 0.8, 0.8, '#3a2418'); }
  s += late ? hand(122, 22, 354, 3.8, '#1b1d24') + hand(122, 22, 288, 5.6, '#1b1d24') : hand(122, 22, 305, 3.8, '#1b1d24') + hand(122, 22, 60, 5.6, '#1b1d24');
  // the TV
  s += px(136, 14, 22, 16, '#111216') + px(137, 15, 20, 14, '#1d3a6a');
  s += late ? '<text x="147" y="24" font-size="5.2" fill="#f2c76b" text-anchor="middle" font-family="VT323,monospace">VINDER!</text>' : '<text x="147" y="24" font-size="5.2" fill="#e9eef6" text-anchor="middle" font-family="VT323,monospace">RUNDE 2</text>';
  // dartboard and its little chalk score
  s += `<circle cx="13" cy="46" r="7" fill="#16171c"/><circle cx="13" cy="46" r="5.6" fill="#e9d9a8"/><circle cx="13" cy="46" r="3.4" fill="#16171c"/><circle cx="13" cy="46" r="1.2" fill="#c0302a"/>`;
  s += px(23, 40, 11, 12, '#6a4426') + px(24, 41, 9, 10, '#1f2a24');
  s += late ? '<text x="28.5" y="45.5" font-size="3.6" fill="#e9eef6" text-anchor="middle" font-family="VT323,monospace">T 2</text><text x="28.5" y="50" font-size="3.6" fill="#e9eef6" text-anchor="middle" font-family="VT323,monospace">D 1</text>' : '<text x="28.5" y="45.5" font-size="3.6" fill="#e9eef6" text-anchor="middle" font-family="VT323,monospace">D 0</text><text x="28.5" y="50" font-size="3.6" fill="#e9eef6" text-anchor="middle" font-family="VT323,monospace">T 0</text>';
  if (late) s += px(11, 42, 1, 4, '#c0302a') + px(15, 44, 1, 4, '#3f6b8a') + px(13, 47, 1, 4, '#c0302a');
  // Lis behind the bar
  s += fig(120, 38, LISP);
  // the bar and the advent wreath (the first candle lit; on the late photo it has burned down)
  s += px(56, 52, 104, 12, '#6a4426') + px(56, 52, 104, 2, '#9a7046') + px(56, 55, 104, 1, '#3a2418');
  s += `<ellipse cx="70" cy="52.5" rx="10" ry="2.6" fill="#1d4a35"/>` + px(63, 51, 2, 1, '#c0302a') + px(74, 52, 2, 1, '#c0302a');
  const h1 = late ? 3 : 7;
  s += px(62, 51 - h1, 2, h1, '#f1ead2') + px(62, 51 - h1 - 3, 2, 3, '#ffd84a') + px(62.5, 51 - h1 - 2, 1, 1, '#fff2a8');
  for (const cx of [67, 72, 77]) s += px(cx, 44, 2, 7, '#f1ead2');
  // Dennis
  s += late ? fig(22, 56, DENP) : fig(100, 44, DENP);
  // Torben's table
  s += fig(28, 66, MATE1, { sit: true }) + fig(62, 66, MATE2, { sit: true });
  s += late ? fig(44, 58, TOR, { arms: true }) + px(41, 48, 9, 3, '#f2c76b') + px(43, 51, 5, 3, '#f2c76b') + px(44, 54, 3, 2, '#c99a3a') : fig(44, 66, TOR, { sit: true }) + px(51, 72, 1, 4, '#e9e3d0');
  s += px(24, 78, 50, 8, '#7a5536') + px(24, 78, 50, 1, '#8d6542') + px(30, 86, 2, 12, '#3a2418') + px(66, 86, 2, 12, '#3a2418');
  s += px(34, 79, 3, 4, '#f2c76b') + px(58, 79, 3, 4, '#f2c76b') + px(46, 80, 6, 3, '#f1ead2');
  // the Christmas tree
  for (const [x, y, w] of [[148, 60, 2], [146, 64, 6], [144, 69, 10], [142, 75, 14], [140, 81, 18], [139, 87, 20]]) s += px(x, y, w, 6, '#1d4a35');
  s += px(147, 58, 4, 2, '#ffd84a') + px(147, 93, 4, 6, '#3b2a1e') + px(145, 70, 1, 1, '#c0453f') + px(151, 77, 1, 1, '#f2c76b') + px(143, 84, 1, 1, '#5fa3c9') + px(154, 88, 1, 1, '#c0453f');
  return `<svg viewBox="0 0 160 100" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const inRect = ([x, y, w, h], px0, py0, pad = 2) => px0 >= x - pad && px0 <= x + w + pad && py0 >= y - pad && py0 <= y + h + pad;
const ring = ([x, y, w, h], cls) => `<div class="d15-ring ${cls}" style="left:${(x / 160) * 100}%;top:${(y / 100) * 100}%;width:${(w / 160) * 100}%;height:${(h / 100) * 100}%"></div>`;

async function photos() {
  if (!f('phone')) return;
  if (!f('diff')) { const ok = await spotDiff(); if (!ok) return; }
  if (!f('proof')) {
    if (!flag('d15_kasper')) {
      await ui.talk([
        [null, '📱 Du sender billederne til Kasper. Svaret kommer med det samme:'],
        [KA, '"Fede billeder. Men billeder kan redigeres – og Torben kender sikkert en, der kan Photoshop. Kan du BEVISE, at det sene billede er ægte og fra den 30.?"', 'kasper'],
      ]);
      setFlag('d15_kasper');
    }
    const ok = await proveIt();
    if (!ok) return;
    set('proof'); sfx('clue');
    await ui.talk([
      [N(), 'Mandag den 30. november. Klokken 23:48. Torben Kjær med en pokal over hovedet i Bodega Kronen i Næstved.'],
      [BJ, 'Den pokal er af plastik. Men den betød alt for ham. Han græd lidt, tror jeg. Det gør han ikke, når andre ser det.', 'bjarne'],
    ]);
    await checkCleared();
  }
}
function spotDiff() {
  return new Promise((resolve) => {
    const found = new Set(), started = Date.now();
    let misses = 0;
    const m = ui.modal(`<h2>Bjarnes billeder · mandag 30/11</h2>
      <div class="sub">Samme sted, to tidspunkter. Find de <b>8 forskelle</b>: klik på dem i et af billederne.</div>
      <div class="d15-photos">
        <div class="d15-photo"><div class="d15-ph-cap">📷 22:10 · "Runde 2 i gang! 🎄"</div><div class="d15-ph-img" data-p="a">${photoSVG(false)}<div class="d15-rings"></div></div></div>
        <div class="d15-photo"><div class="d15-ph-cap">📷 23:48 · "VINDERNE!! 🏆"</div><div class="d15-ph-img" data-p="b">${photoSVG(true)}<div class="d15-rings"></div></div></div>
      </div>
      <div class="d15-dlist"></div>
      <div class="row"><span class="d15-count"></span><button class="btn ghost hint">💡 Hint</button><button class="btn ghost no">Læg telefonen</button><button class="btn ok hidden">Videre</button></div>`, 'd15 d15-wide d15-photomodal');
    const $ = (s) => m.box.querySelector(s);
    const render = () => {
      m.box.querySelectorAll('.d15-rings').forEach((el) => { el.innerHTML = DIFFS.filter((d) => found.has(d.k)).flatMap((d) => d.rects.map((r) => ring(r, 'found'))).join(''); });
      $('.d15-dlist').innerHTML = DIFFS.filter((d) => found.has(d.k)).map((d) => `<span>✓ ${d.text}</span>`).join('');
      $('.d15-count').textContent = `Forskelle: ${found.size}/8`;
      if (found.size === DIFFS.length) { $('.ok').classList.remove('hidden'); $('.hint').classList.add('hidden'); }
    };
    m.box.querySelectorAll('.d15-ph-img').forEach((img) => {
      img.onclick = (e) => {
        const b = img.querySelector('svg').getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 160, y = (e.clientY - b.top) / b.height * 100;
        const d = DIFFS.find((dd) => !found.has(dd.k) && dd.rects.some((r) => inRect(r, x, y)));
        if (d) { found.add(d.k); sfx('clue'); render(); if (found.size === DIFFS.length) sfx('solved'); return; }
        if (DIFFS.some((dd) => dd.rects.some((r) => inRect(r, x, y)))) return; // already found
        misses++; sfx('wrong');
        const x0 = img.querySelector('.d15-rings');
        x0.insertAdjacentHTML('beforeend', `<div class="d15-miss" style="left:${(x / 160) * 100}%;top:${(y / 100) * 100}%">✗</div>`);
        setTimeout(() => x0.querySelector('.d15-miss')?.remove(), 700);
      };
    });
    $('.hint').onclick = () => {
      const d = DIFFS.find((dd) => !found.has(dd.k)); if (!d) return;
      if (Date.now() - started < 20000 && misses < 3) { ui.toast('Kig efter selv lidt endnu. Sammenlign billederne bid for bid: venstre side, midten, højre side.', 3500); return; }
      m.box.querySelectorAll('.d15-rings').forEach((el) => { el.insertAdjacentHTML('beforeend', ring(d.rects[0], 'hint')); setTimeout(() => el.querySelector('.hint')?.remove(), 1600); });
    };
    $('.no').onclick = () => { m.close(); resolve(false); };
    $('.ok').onclick = () => { set('diff'); m.close(); resolve(true); };
    render();
  });
}
function proveIt() {
  return new Promise((resolve) => {
    let step = 0, misses = 0;
    const m = ui.modal(`<h2>Er billedet ægte?</h2>
      <div class="d15-proof"><div class="d15-pq"></div><div class="d15-ph-img big">${photoSVG(true)}<div class="d15-rings"></div></div><div class="d15-pa"></div></div>
      <div class="row"><span class="d15-count"></span><button class="btn ghost no">Læg telefonen</button><button class="btn ok hidden">Videre</button></div>`, 'd15 d15-wide d15-photomodal');
    const $ = (s) => m.box.querySelector(s);
    const done = [];
    const render = () => {
      $('.d15-rings').innerHTML = done.map((p) => ring(p.rect, 'found')).join('');
      $('.d15-pa').innerHTML = done.map((p) => `<div>✓ ${p.ok}</div>`).join('');
      $('.d15-count').textContent = `Beviser: ${done.length}/4`;
      if (step < PROOF.length) $('.d15-pq').innerHTML = `<b>${step + 1}.</b> ${PROOF[step].q} <span class="muted">(Klik i billedet.)</span>`;
      else { $('.d15-pq').innerHTML = '<b>Billedet er ægte.</b> Det er taget mandag den 30. november kl. 23:48 – og Torben stod dér.'; $('.ok').classList.remove('hidden'); }
    };
    $('.d15-ph-img').onclick = (e) => {
      if (step >= PROOF.length) return;
      const b = $('.d15-ph-img svg').getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 160, y = (e.clientY - b.top) / b.height * 100;
      const P = PROOF[step];
      if (inRect(P.rect, x, y, 3)) { done.push(P); step++; misses = 0; sfx('clue'); render(); return; }
      misses++; sfx('wrong');
      $('.d15-pq').innerHTML = `<b>${step + 1}.</b> ${P.q}<br><span class="d15-think">💭 ${misses >= 2 ? P.no : 'Nej … ikke det.'}</span>`;
    };
    $('.no').onclick = () => { m.close(); resolve(false); };
    $('.ok').onclick = () => { m.close(); resolve(true); };
    render();
  });
}

// ---------- all three proofs: Krogh clears Torben ----------
async function checkCleared() {
  if (!today() || f('cleared') || proofs() < 3) {
    if (today() && !f('cleared') && proofs() > 0) ui.toast(`Beviser for Torbens alibi: ${proofs()}/3`, 3500);
    return;
  }
  sfx('ring');
  await ui.talk([
    [null, '📱 Du ringer til Krogh.'],
    [N(), 'Svararket kl. 23:22. Dartkampen kl. 23:31. Et ægte billede kl. 23:48. Torben Kjær var i Næstved hele aftenen.'],
    [BOSS, 'Og Volvoen kørte fra Nørrebro kl. 23:54. Over 80 km væk. … Godt. Så er Torben Kjær renset.', 'birgitte'],
    [N(), 'Så er der ikke mange tilbage.'],
    [BOSS, 'Nej. Der er én, vi ikke har talt med. Poul Rask. Hans navn står på ordren fra 2006.', 'birgitte'],
    [BOSS, 'Han bor stadig i Næstved. Skovbrynet nr. 7, ti minutter øst for torvet.', 'birgitte'],
    [BOSS, 'Vi har ingen kendelse, så du går ikke ind. Men ingen kan forbyde dig at gå en aftentur.', 'birgitte'],
  ]);
  set('cleared');
  ui.toast('Skovbrynet: gå mod øst fra torvet (højre side).', 5500);
}

// ================= Skovbrynet: Rask's house =================
async function knock() {
  if (!today()) return sayT(null, 'Rasks hoveddør. Der er stadig mørkt bag ruden.');
  sfx('step');
  await ui.say(null, 'Du banker på. Det giver ekko i entréen. Ingen kommer. Der er ingen lyde derinde. Ikke engang et fjernsyn.');
  return true;
}
async function crutches() {
  await ui.say(null, 'Under udhænget ved døren står et par grå albuestokke lænet op ad muren. Der ligger sne på håndtagene. De har stået der et stykke tid.');
  if (today() && !f('crutch')) { set('crutch'); await ui.say(N(), 'Albuestokke. Hos en mand, der aldrig er hjemme.'); }
  return true;
}
function dogTarp(scene) {
  return new Promise((res) => {
    scene.dogGoTo([[18, 5], [19, 4]], () => {
      const d = scene.dog; d.setFrame(9); sfx('sniff');
      scene.tweens.add({ targets: d, x: d.x + 2, duration: 90, yoyo: true, repeat: 5, onComplete: async () => {
        scene.dogParked = false; scene.trail = [];
        await ui.say(null, `${D()} snuser langs kanten af presenningen. Så stivner ${D()}, nakkehårene rejser sig, og der kommer en lav knurren. Det gør ${D()} aldrig.`);
        res();
      } });
    });
  });
}
async function tarp(ctx) {
  if (!today()) return sayT(null, f('tarp') ? 'Presenningen ligger pænt igen. Næsten.' : 'En bil under en grøn presenning.');
  if (f('tarp')) return sayT(null, 'Presenningen. Du har lagt den tilbage. Næsten pænt.');
  await ui.say(null, 'En stor bil under en grøn presenning, bundet fast med elastikker. Sneen er smeltet på motorhjelmen. Den har været kørt for nylig.');
  const c = await ui.choose(null, 'Hvad gør du?', ['Løft et hjørne af presenningen', 'Lad den være']);
  if (c !== 0) return true;
  sfx('paper');
  await ui.talk([
    [null, 'Du løsner en elastik og løfter forsigtigt hjørnet. Sne drysser ned i dit ærme.'],
    [null, 'Et hjul. En kofanger. En stationcar, en gammel model med høje, smalle baglygter.'],
    [null, 'I gadelygtens gule lys ser lakken grå ud. Eller blå. Det er umuligt at sige.'],
    [N(), 'En gammel stationcar … ligesom den på Nørrebro.'],
  ]);
  set('tarp');
  sfx('wuf');
  const sc = ctx.scene;
  sc.npcGoTo('else', 17, 5, 0);
  await ui.say(ELSE, '"HALLO! Hvad laver De ved Rasks bil?!"', 'else');
  await new Promise((r) => sc.time.delayedCall(1600, r));
  await elseTalk(ctx);
  return true;
}
async function elseTalk({ startLevel }) {
  if (!today() || !f('tarp')) {
    if (today()) return sayT(ELSE, 'God aften. Hvis De leder efter Rask, så er han ikke hjemme. Det er han aldrig for tiden.', 'else');
    return sayT(ELSE, 'Nå, er det Dem igen? Rask er stadig ikke hjemme.', 'else');
  }
  if (f('else')) return sayT(ELSE, 'Jeg holder øje med Dem.', 'else');
  await ui.talk([
    [ELSE, 'Er De fra kommunen? Det er ikke en skrotbil. Den har bare stået der.', 'else'],
    [N(), `Politi. ${N()}. Er Poul Rask hjemme?`],
    [ELSE, 'Rask? Nej. Det er han næsten aldrig for tiden. Han kommer og går på de mærkeligste tidspunkter. Og han kører aldrig i den der.', 'else'],
    [ELSE, 'Han har boet her i fyrre år og sagt "godmorgen" til mig to gange.', 'else'],
    [ELSE, 'Og han kan ikke fordrage folk, der snager. Så hvis jeg var Dem, lagde jeg den presenning pænt tilbage.', 'else'],
    [null, 'Du lægger presenningen tilbage og sætter elastikken fast. Else bliver stående med armene over kors, til du er færdig.'],
  ]);
  set('else');
  await ui.talk([
    [null, '📱 Du ringer til Krogh.'],
    [BOSS, 'En tildækket stationcar i carporten. Og en mand, der aldrig er hjemme.', 'birgitte'],
    [BOSS, 'Det er ikke nok til en kendelse. Men det er nok til, at jeg ikke sover i nat.', 'birgitte'],
    [BOSS, `Tag hjem, ${N()}. I morgen kigger vi på Majas kode i kælderen igen. Den skal vi have knækket.`, 'birgitte'],
  ]);
  await startLevel();
  return true;
}

export async function useEvidence(key, target, ctx) {
  if (!MINE.includes(ctx.area)) return d12.useEvidence(key, target, ctx);
  return false;
}
export async function level() { return true; }

export const CLUE = {
  day: 15,
  title: 'Alibiet',
  text: 'Torben var til mandagsquiz på Bodega Kronen i Næstved hele aftenen den 30/11 – han havde lovet Susanne at holde sig væk. Hans svarark blev afleveret kl. 23:22, Dennis tabte til ham i dart kl. 23:31, og Bjarnes billede kl. 23:48 er ægte (spejlet, adventskransen med ét lys). Næstved → Nørrebro tager 1 t 5 min: Torben er renset. Poul Rask er "næsten aldrig hjemme", og i hans carport står en gammel stationcar under en presenning.',
};

export async function afterSolve() {
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    [HB, '"Krogh siger, Torben er renset. Så tog jeg fejl. Det sker for os alle. Rask var min chef i 2006. Han var en hård mand. Men jeg ved ikke … Vær forsigtig. – H."', 'henrik'],
  ]);
}
export async function afterBag() {
  await ui.say(null, `På vej tilbage over torvet sidder Torben ikke længere på bænken. Der er tændt lys i det skæve bindingsværkshus. ${D()} logrer, da I går forbi den grønne dør.`);
}
export function recapHtml() {
  return '<p style="color:var(--muted)">Bodega Kronen ligger til venstre for stationen. Skovbrynet ligger mod øst.</p>';
}
