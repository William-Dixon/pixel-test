// ✏️ THE PROLOGUE · the player's flat, the morning of 1 December.
// She wakes up, her phone rings: Krogh from Rigspolitiet needs her help with the case.
// When the call is over the scene changes to Polititorvet (main.js listens for 'prolog-done').
// The flat itself (map, furniture, default texts) is `hjem` in content/places.js.
//
// ✏️ COMING HOME LATER: after the prologue (flags.prolog) the flat is just her home on Lærkevej 10.
// No phone call; evening texts (HOME_SAY below); the front door takes her out to Lærkevej.
import Phaser from 'phaser';
import { ui } from '../ui.js';
import { state, save, currentDay, openDay } from '../state.js';
import { photoDue, photosSeen, showNewPhotos, showAlbum } from './photos.js';
import { unlockedDays } from '../time.js';
import { DAYS, BUILT } from './days.js';
import { ORDERS } from './hq.js';
import { hasCode, checkCode } from '../codes.js';
import { TS } from '../art.js';
import { sfx } from '../audio.js';
import { weather } from '../weather.js';
import { takeTreat, giveTreat, today } from '../dog.js';
import { homeDarts } from './homedarts.js';

const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'hunden';
const Ds = () => { const n = D(); return /[sxz]$/i.test(n) ? `${n}'` : `${n}s`; }; // Danish genitive: Bonnies / Max'
const BOSS = 'Birgitte Krogh';

let ringing = false, answered = false, fx = [], sleepyPet = -1;

const home = () => !!state.flags.prolog; // the prologue is over: she's just coming home
const solvedCount = () => Object.values(state.solved || {}).filter(Boolean).length;
const ME = 'William';

// ✏️ WILLIAM AT HOME: one line per December evening (1–24). Write your own – they're shown in this order.
const HOME_LINES = [
  () => `Velkommen hjem, betjent! Første arbejdsdag – og allerede en forsvundet podcaster? Fortæl mig ALT.`,
  () => `Jeg har sat tevand over. Du ligner en, der har talt med mange mistænkelige naboer i dag.`,
  () => `Du ved godt, at du er den klogeste person, jeg kender, ikke? Det er bare et faktum.`,
  () => `Jeg prøvede at løse din sag i hovedet i dag. Jeg kom frem til, at det var butleren. Der er ingen butler.`,
  () => `Kom her og få et kram. Det er en officiel ordre fra Lærkevej 10.`,
  () => `${D()} og jeg har savnet dig. Mest mig. Men ${D()} har også.`,
  () => `Jeg har varmet tæppet på sofaen. Det er det mindste, jeg kan gøre for Rigspolitiet.`,
  () => `Uanset hvor kold en sag er, så er der altid varmt herhjemme.`,
  () => `Jeg har købt de gode småkager. Dem, du altid siger, vi ikke skal købe.`,
  () => `Du er ret sej, når du har din efterforsker-mine på. Bare så du ved det.`,
  () => `Jeg har skrevet "verdens bedste efterforsker" på en post-it og hængt den på køleskabet.`,
  () => `Halvvejs til jul. Og halvvejs gennem sagen. Jeg er så stolt af dig.`,
  () => `Hvis du bliver træt af at fange skurke, kan du altid fange mig. Jeg er let at finde. Jeg er her.`,
  () => `Jeg har lavet aftensmad. Den er ... spiselig. Det er det vigtigste.`,
  () => `Sæt dig. Jeg tager opvasken i aften. Og i morgen. Måske.`,
  () => `Ved du, hvad det bedste ved december er? At du kommer hjem hver aften.`,
  () => `Jeg har fundet julefilmen frem. Den med det dårlige skuespil, som vi elsker.`,
  () => `Krogh smiler måske ikke før frokost. Men jeg gør, når du kommer hjem.`,
  () => `Der er færre dage tilbage, end der er fingre på to hænder. Og så lidt.`,
  () => `Jeg har pakket noget ind. Nej, du må ikke ryste det. Okay, én gang.`,
  () => `Tre dage til jul. Jeg tror, du snart knækker sagen. Jeg har aldrig været i tvivl.`,
  () => `Du har været fantastisk hele december. Det ved du godt, ikke?`,
  () => `I morgen er det juleaften. Uanset hvordan sagen ender, er du min yndlingsdetektiv.`,
  () => `Glædelig jul, ${N()}. Velkommen hjem. Jeg elsker dig.`,
];
// ✏️ what William says when you talk to him again the same evening
const HOME_EXTRA = [
  () => `Skal vi se et afsnit af noget og falde i søvn efter ti minutter?`,
  () => `Der er te i kanden, hvis du vil have.`,
  () => `${D()} har spist en sok. Igen.`,
  () => `Jeg er her, hvis du vil snakke om sagen. Eller om noget helt andet.`,
  () => `Husk at spise noget, der ikke er en kanelsnegl.`,
];
let talkedTonight = false, extraI = -1;

// William is home in the evenings (not in the prologue: that's the morning he'd already left)
export const NPCS = {
  get inside() {
    if (!home()) return [];
    settleArrivals(); // called earlier, and she went out before the doorbell rang: William let them in
    return [
      { id: 'william_home', name: ME, x: SOFA.x, y: SOFA.y, dir: 'up' },
      // friends who were invited over this evening are still here if she pops out and comes back
      ...[...FRIENDS, ...FAMILY].filter((f) => guests.has(f.id)).map((f) => ({ id: f.id, name: f.name, x: f.spot[0], y: f.spot[1], dir: f.dir })),
    ];
  },
};

// ---------- FRIENDS FROM THE ROOF (after day 3) ----------
// ✏️ The guests from Sofie's rooftop become her friends when day 3 is solved. From the phone at home
// she can call them (one at a time, or the whole group chat) and invite them over. They ring the
// doorbell, walk in and hang out in the flat for the rest of the evening (until the page is reloaded).
// Nothing is saved: "is a friend" is simply "day 3 is solved".
// spot = where they hang out in the flat (they stroll a little around it). Looks: art.js → PEOPLE.
const FRIENDS = [
  {
    id: 'lea', name: 'Lea', spot: [18, 5], via: [[14, 5], [17, 5]], dir: 'left', // by the window radiator
    call: ['Lea! … Hvad? Hjem til dig? I aften?', 'Ja! Jeg tager tre trøjer på. Og uldsokker. Er der varme på radiatorerne?', 'Jeg er der om et kvarter!'],
    lines: [
      'Fem måneder i Australien, og nu sidder jeg tættest på radiatoren. Det er min plads nu.',
      'I Sydney gik jeg i shorts til jul. Her går jeg i dyne.',
      'Er det et juletræ? Med pynt for hver opklaret sag? Det er det mest nørdede, jeg har set. Jeg elsker det.',
      'Hvis du nogensinde skal til Australien, så tag mig med. Jeg ved, hvor de bedste strande er.',
    ],
  },
  {
    id: 'laura', name: 'Laura', spot: [12, 5], via: [], dir: 'right',
    call: ['Laura her! … Over til dig? Selvfølgelig!', 'Og denne gang har jeg begge AirPods med. Tjekket. To gange.'],
    lines: [
      'Jeg har tjekket det tre gange: begge AirPods ligger i etuiet. Det er en ny æra.',
      'Du var helt vild på taget. Hvordan fandt du den i vandpytten?',
      'Din lejlighed er så hyggelig! Jeg har lyst til at flytte ind. Jeg siger det bare.',
      `${D()} har lige stjålet min sok. Det er okay. Den må gerne få den.`,
    ],
  },
  {
    id: 'aksel', name: 'Aksel', spot: [13, 2], via: [[13, 4], [13, 3]], dir: 'down', // by the TV (and its speakers)
    call: ['Aksel. … Fest hos dig? Skal jeg tage højtaleren med?', '… Jeg tager højtaleren med.'],
    lines: [
      'Jeg har lavet en playliste til i aften. Den hedder "Kolde Spor, varme beats".',
      'Jeg har skiftet min kode. Den er ikke 4848 længere. … Den er 4849.',
      'Jeres fjernsyn har bluetooth, ikke? Ellers spiller jeg bare fra telefonen. Højt.',
      'Næste gang der er fest på taget, er du officiel gæst. Ikke politi. Gæst.',
    ],
  },
  {
    id: 'ida', name: 'Ida', spot: [17, 3], via: [[14, 4], [14, 3]], dir: 'right', // by the Christmas tree
    call: ['Ida! … Ja, jeg kan godt komme!', 'Har du en oplader? Min telefon er på 4 %. Igen.'],
    lines: [
      'Har du en oplader, jeg må låne? … Jeg lover, det er sidste gang. Det er det ikke.',
      'Mads har skrevet igen. Nej, vi er ikke kærester. Det er … en fling. Det er kompliceret.',
      'Det er rart at være et sted, hvor ingen spørger til Maja hele tiden. Tak, fordi du inviterede.',
      'Jeg tager kage med næste gang. Jeg lover ikke, at den er hjemmebagt.',
    ],
  },
  {
    id: 'jasmina', name: 'Jasmina', spot: [13, 4], via: [], dir: 'left',
    call: ['Jasmina. … Hjem til dig? Ja tak!', 'Jeg kommer! Find Catan frem 🎲'], // the last line is her answer in the group chat
    // ✏️ when you call Jasmina on her own, she asks you a question first
    ask: {
      q: 'Hey – skal vi spille Catan?',
      opts: ['Ja! Jeg finder det frem 🎲', 'Måske en anden gang'],
      replies: [
        ['Yes! Find det frem. Og jeg er rød. Det er ikke til forhandling.', 'Og ingen bytter får med mig. Jeg kender dine tricks.'],
        ['Okay … men jeg spørger igen, når jeg står i døren.'],
      ],
    },
    lines: [
      'Fra psykologi: folk husker meget mere, når de føler sig trygge. Så du er nødt til at have det hyggeligt. For sagens skyld.',
      'Du stiller rigtig gode spørgsmål. Har du overvejet at læse psykologi? Nej? Okay. Politi er også fint.',
      'Jeg prøvede det kognitive interview på min mor. Hun huskede, hvor hun havde lagt bilnøglerne i 2009.',
      'Hvordan har DU det egentlig? Det er en ægte samtale nu. Ikke et interview.',
      'Jeg har fundet dit Catan frem og sat det op på sofabordet. Jeg har taget de røde brikker. Ingen spørgsmål.',
      'Har du noget træ? Jeg bytter med får. … Okay, to får. Sidste bud.',
    ],
  },
];
// ---------- HER FAMILY (after day 6) ----------
// ✏️ Her family from the concert (day 6): when day 6 is solved they're in her phone too (group chat "Familien ❤️").
// Same as the friends: call one, or the whole family, and they ring the doorbell and hang out in the flat.
for (const f of FRIENDS) f.group = 'friends';
const FAMILY = [
  { id: 'ea', name: 'Ea', spot: [14, 4], via: [[14, 5]], dir: 'down',
    call: ['Hej skat! … Hjem til dig? Nu?', 'Jeg tager lidt mad med. Du får ikke spist ordentligt, det ved jeg godt.'],
    lines: [
      'Du har gjort det så hyggeligt her. Og du har ryddet op! … Næsten.',
      'Jeg er så stolt af dig. Det skal du bare vide.',
      () => `Har du husket at give ${D()} mad i dag?`,
      'Skal vi ikke snart have en mor-datter-dag? Bare os to.',
    ] },
  { id: 'tommy', name: 'Tommy', spot: [10, 4], via: [], dir: 'down',
    call: ['Tommy her. … En aften hos dig? Det siger jeg ikke nej til.', 'Jeg har en ny quiz klar. Den er svær.'],
    lines: [
      'Jeg har en ny musikquiz klar til næste gang. Den er umulig. Du kommer til at elske den.',
      'Din mor sagde, du var god til at quizze. Hun undervurderede dig.',
      'Har du kaffe? Bare sort. Ingen fis.',
      'Det til koncerten – det var ret sejt at se dig på arbejde.',
    ] },
  { id: 'anton', name: 'Anton', spot: [17, 2], via: [[14, 5], [14, 2]], dir: 'down', kid: true,
    call: ['Hallo? … Må jeg komme hjem til dig? JA! Jeg tager min LEGO med!'],
    lines: [
      'Jeg har taget LEGO med! Vi kan bygge politistationen sammen nu!',
      'Er det rigtigt, at du har et rigtigt politiskilt? Må jeg holde det? Bare lidt?',
      'Har du læst Harry Potter? Du skal læse dem. Allesammen. I aften.',
      'Du er stadig verdens sejeste storesøster. Bare så du ved det.',
    ] },
  { id: 'pia', name: 'Pia', spot: [12, 6], via: [[12, 5]], dir: 'right',
    call: ['Det er mormor. … Selvfølgelig kommer jeg. Jeg bager boller.'],
    lines: [
      'Jeg har bagt boller. Spis nu en, du er alt for tynd. … Spis to.',
      'Sikke en flot lejlighed. Og sikke et juletræ!',
      'Da jeg var ung, var der ingen podcasts. Vi havde radioen. Og vi var glade.',
      'Husk nu at ringe til din mormor. Ikke kun når der er koncert.',
    ] },
  { id: 'nanni', name: 'Nanni', spot: [11, 6], via: [], dir: 'right',
    call: ['Nanni her! … Hjem til dig? Jeg tager Alberte med, hvis det er okay.', 'Vi er der om lidt!'],
    lines: [
      'Nej, hvor er her dejligt! Kom og giv din moster et kram. Igen.',
      'Alberte har fortalt hele klassen, at hun har en kusine i politiet.',
      'Hvordan går det med sagen? … Nej, du må ikke sige noget. Det forstår jeg godt.',
      'Vi må snart have en familiemiddag. Hos mig. Jeg laver lasagne.',
    ] },
  { id: 'alberte', name: 'Alberte', spot: [18, 4], via: [[14, 5], [17, 5]], dir: 'left', kid: true,
    call: ['Hej! Det er Alberte! … Må jeg? Mor siger ja! Jeg tager mine tegninger med!'],
    lines: [
      'Jeg har tegnet dig! Du har politihat på. Og hunden er med.',
      () => `Må jeg lege med ${D()}? Den er så sød!`,
      'Når jeg bliver stor, vil jeg også være politi. Eller dyrlæge. Eller begge dele.',
      'Lærer du mig at lave fingerhjerter? Asta fra Blå Time kan.',
    ] },
];
for (const f of FAMILY) f.group = 'family';
const GROUPS = {
  friends: { list: FRIENDS, chat: 'Taget 🌃', who: 'Vennerne fra taget', all: 'alle fem', bye: 'Sig godnat til vennerne', msg: 'Hvem kommer hjem til mig i aften? 🎄' },
  family: { list: FAMILY, chat: 'Familien ❤️', who: 'Familien', all: 'hele familien', bye: 'Sig godnat til familien', msg: 'Kommer I ikke forbi i aften? Jeg har savnet jer ❤️' },
};
const familyUnlocked = () => !!state.solved?.[6];
const FRIEND = Object.fromEntries([...FRIENDS, ...FAMILY].map((f) => [f.id, f]));
const guests = new Set(); // who's over this evening (not saved)
const arriving = new Set(); // called, but not here yet
const chatI = {};
const friendsUnlocked = () => !!state.solved?.[3];

// walk an NPC along a list of tiles, then hang around the last one
function walkPath(scene, id, pts, radius, done) {
  const go = (i) => {
    const [tx, ty] = pts[i], last = i === pts.length - 1;
    scene.npcGoTo(id, tx, ty, last ? radius : 0, last ? done : () => go(i + 1));
  };
  go(0);
}
// the way in: from the stairwell through the front door, up the hall and into the living room
const WAY_IN = [[13, 10], [8, 10], [8, 5], [11, 5]];

function arrive(scene, ids) {
  ids.forEach((id) => arriving.add(id));
  scene.time.delayedCall(7000 + Math.random() * 3000, () => {
    if (!scene.sys.isActive()) return; // she left – they'll be here when she comes back
    sfx('door');
    ui.toast(ids.length > 1 ? `🔔 Det ringer på døren! ${GROUPS[FRIEND[ids[0]].group].who} er her.` : `🔔 Det ringer på døren! Det er ${FRIEND[ids[0]].name}.`, 4500);
    ids.forEach((id, k) => scene.time.delayedCall(k * 900, () => {
      if (!scene.sys.isActive() || guests.has(id)) return;
      const f = FRIEND[id];
      const nn = scene.addNpc(id, 14, 10, 'left', id, f.name);
      if (f.kid) nn?.setScale(0.82); // the kids are a bit smaller
      arriving.delete(id); guests.add(id);
      walkPath(scene, id, [...WAY_IN, ...f.via, f.spot], 1, () => { const n = scene.npc(id); if (n) { n.dir = f.dir; scene.npcStand(n); } });
    }));
  });
}

// she left the flat before the doorbell rang: they let themselves in (William opened)
function settleArrivals() { for (const id of arriving) guests.add(id); arriving.clear(); }

function goodnight(scene, group) {
  const ids = [...guests].filter((id) => FRIEND[id].group === group);
  ids.forEach((id) => guests.delete(id));
  ids.forEach((id, k) => scene.time.delayedCall(k * 600, () => {
    const n = scene.npc(id); if (!n) return;
    walkPath(scene, id, [...[...FRIEND[id].via].reverse(), ...[...WAY_IN].reverse(), [14, 10]], 0, () => {
      scene.interactables = scene.interactables.filter((it) => it.npc !== n);
      n.destroy();
    });
  }));
}

async function callFriends(scene, group = 'friends') {
  const G = GROUPS[group];
  const here = G.list.filter((f) => guests.has(f.id) || arriving.has(f.id));
  const free = G.list.filter((f) => !guests.has(f.id) && !arriving.has(f.id));
  const opts = [], acts = [];
  if (free.length > 1) { opts.push(`💬 Skriv i gruppechatten "${G.chat}" (inviter ${free.length === G.list.length ? G.all : 'resten'})`); acts.push('all'); }
  for (const f of free) { opts.push(`📞 Ring til ${f.name}`); acts.push(f.id); }
  if (G.list.some((f) => guests.has(f.id))) { opts.push(`🌙 ${G.bye}`); acts.push('bye'); }
  opts.push('Tilbage'); acts.push(null);
  const intro = free.length
    ? `📱 Kontakter · <b>${G.chat}</b>` + (here.length ? `<br><span style="color:var(--muted)">${here.map((f) => f.name).join(', ')} er her allerede (eller på vej).</span>` : '')
    : `📱 Hele "${G.chat}" er her allerede.`;
  const a = acts[await ui.choose(null, intro, opts)];
  if (!a) return;
  if (a === 'bye') {
    await ui.say(null, 'Klokken er mange. Du siger godnat, og der bliver krammet i entréen.');
    goodnight(scene, group);
    return;
  }
  if (a === 'all') {
    sfx('ring');
    await ui.talk([
      [N(), `💬 "${G.msg}"`],
      [null, 'Telefonen summer. Og summer. Og summer.'],
      ...free.map((f) => [f.name, `💬 "${f.call[f.call.length - 1]}"`, f.id]),
    ]);
    arrive(scene, free.map((f) => f.id));
  } else {
    const f = FRIEND[a];
    sfx('ring');
    if (f.ask) { // a question for her on the phone (Jasmina: Catan?)
      await ui.say(f.name, f.call[0], f.id);
      const c = await ui.choose(f.name, f.ask.q, f.ask.opts, f.id);
      await ui.talk(f.ask.replies[c].map((t) => [f.name, t, f.id]));
    } else await ui.talk(f.call.map((t) => [f.name, t, f.id]));
    sfx('hangup');
    arrive(scene, [f.id]);
  }
  ui.toast(a === 'all' ? `${G.who} er på vej. Det ringer snart på døren.` : `${FRIEND[a].name} er på vej. Det ringer snart på døren.`, 4000);
}

async function talkFriend(id) {
  const f = FRIEND[id];
  chatI[id] = ((chatI[id] ?? -1) + 1) % f.lines.length;
  const line = f.lines[chatI[id]];
  await ui.say(f.name, typeof line === 'function' ? line() : line, id);
}

// ✏️ WILLIAM'S EVENING: mostly on the sofa (watching TV), now and then a short walk somewhere and back.
// Each walk is a list of [x, y] tiles from the sofa; at the last one he stands for a bit, facing `face`.
const SOFA = { x: 15, y: 6 };
const SOFA_STAY = [18000, 34000]; // ms on the sofa between walks (random in this range)
const WALKS = [
  { to: [[14, 6], [14, 5], [8, 5], [8, 6], [6, 6], [2, 6]], face: 'up', say: 'Bare lige en espresso.' },            // espresso machine
  { to: [[14, 6], [14, 5], [8, 5], [8, 6], [6, 6], [5, 6]], face: 'up', say: 'Er der mere af den gode ost?' },      // fridge
  { to: [[14, 6], [14, 5], [14, 4], [14, 3], [17, 3]], face: 'right', say: 'Den er blevet flot, ikke?' },            // Christmas tree
  { to: [[14, 6], [14, 5], [17, 5], [18, 5]], face: 'right', say: 'Det sner snart. Det kan jeg mærke.' },            // window
  { to: [[14, 6], [14, 5], [8, 5], [7, 5], [7, 3]], face: 'up', say: 'Hvor er mine sokker?' },                      // bedroom closet
  { to: [[14, 6], [14, 5], [13, 4], [13, 3]], face: 'left', say: 'Hvem har sat en jakke på stolen igen?' },          // dining table
];
function startWilliam(scene) {
  const n = scene.npcs?.getChildren().find((c) => c.key === 'william_home'); if (!n) return;
  const it = scene.interactables.find((i) => i.npc === n);
  const P = ([x, y]) => ({ x: x * TS + 8, y: y * TS + 8 });
  const sit = () => { n.baseDir = 'up'; n.anims.stop(); n.setFrame(9); place(P([SOFA.x, SOFA.y]), -3); };
  const place = (p, dy = 0) => { n.setPosition(p.x, p.y + dy); n.body.reset(p.x, p.y + dy); n.setDepth(10 + n.y / 1000); if (it) { it.x = p.x; it.y = p.y; } };
  let route = [], waitUntil = scene.time.now + 4000 + Math.random() * 6000, plan = null, back = false;
  sit();
  const next = () => {
    if (!back) { // pick a walk
      plan = WALKS[Math.floor(Math.random() * WALKS.length)];
      route = plan.to.map(P);
    } else route = [...plan.to].reverse().slice(1).map(P).concat([P([SOFA.x, SOFA.y])]);
  };
  const tick = () => {
    if (!n.active) return;
    if (ui.busy) return; // stands still while anyone is talking
    if (!route.length) {
      if (scene.time.now < waitUntil) return;
      next(); return;
    }
    const q = route[0], dx = q.x - n.x, dy = q.y - n.y, dist = Math.hypot(dx, dy);
    const step = 42 * Math.min(50, scene.game.loop.delta) / 1000;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    n.baseDir = dir; n.anims.play(`william_home-${dir}`, true);
    if (dist <= step) {
      place(q); route.shift();
      if (!route.length) { // arrived
        n.anims.stop();
        if (!back) {
          n.baseDir = plan.face; n.setFrame(['down', 'left', 'right', 'up'].indexOf(plan.face) * 3); back = true; waitUntil = scene.time.now + 5000 + Math.random() * 4000;
          // a little line over his head
          const t = scene.add.text(n.x, n.y - 14, plan.say, { fontFamily: 'VT323', fontSize: '9px', color: '#ffffff', backgroundColor: '#0a0c14cc', padding: { x: 2, y: 1 } }).setOrigin(0.5, 1).setDepth(45).setResolution(4);
          scene.tweens.add({ targets: t, alpha: 0, delay: 2600, duration: 500, onComplete: () => t.destroy() });
        }
        else { sit(); back = false; waitUntil = scene.time.now + SOFA_STAY[0] + Math.random() * (SOFA_STAY[1] - SOFA_STAY[0]); }
      }
    } else place({ x: n.x + (dx / dist) * step, y: n.y + (dy / dist) * step });
  };
  scene.events.on('update', tick);
  scene.events.once('shutdown', () => scene.events.off('update', tick));
}

// ✏️ THE CHRISTMAS TREE: one ornament per solved day, the star on top when all 24 are solved
const TREE = { x: 18, y: 2 }; // top tile (the tree is 2 tiles tall) – same as F_XTREE_T in places.js
const SLOTS = [ // [x, y] inside the tree, in the order they're hung up (spread out over the tree)
  [7, 9], [4, 21], [11, 17], [6, 13], [9, 25], [3, 25], [10, 13], [7, 19], [12, 22], [5, 17], [8, 15], [1, 25],
  [10, 9], [6, 23], [12, 25], [3, 21], [8, 21], [5, 9], [11, 21], [7, 5], [9, 17], [5, 25], [7, 25], [10, 24],
];
const BALL = [0xc0453f, 0xf2c76b, 0x5fa3c9, 0xe9e3d0];
function decorateTree(scene) {
  const n = Math.min(24, solvedCount()), x0 = TREE.x * TS, y0 = TREE.y * TS;
  for (let i = 0; i < n; i++) {
    const [x, y] = SLOTS[i];
    scene.add.rectangle(x0 + x + 1, y0 + y + 1, 2, 2, BALL[i % BALL.length]).setDepth(3);
    scene.add.rectangle(x0 + x + 0.5, y0 + y + 0.5, 1, 1, 0xffffff, 0.55).setDepth(3); // a little shine
  }
  if (n > 0) scene.addGlow(x0 + 8, y0 + 16, 0.7, Math.min(0.32, 0.06 + n * 0.012), 0xffd27a); // warmer with every ornament
  if (n >= 24) { // the star
    scene.add.rectangle(x0 + 8, y0 + 1.5, 2, 3, 0xffd84a).setDepth(3);
    scene.add.rectangle(x0 + 8, y0 + 1.5, 4, 1, 0xffd84a).setDepth(3);
    const g = scene.addGlow(x0 + 8, y0 + 2, 0.5, 0.6, 0xffe9a0);
    scene.tweens.add({ targets: g, alpha: 0.3, yoyo: true, repeat: -1, duration: 900 });
  }
}
function treeText() {
  const n = Math.min(24, solvedCount());
  if (!home() || n === 0) return 'Et helt nøgent juletræ. Planen er at pynte det lidt efter lidt i løbet af december.';
  if (n >= 24) return 'Juletræet er færdigpyntet: 24 stykker pynt – én for hver opklaret sag. Og stjernen lyser i toppen.';
  return `Juletræet. ${n} ${n === 1 ? 'stykke' : 'stykker'} pynt – én for hver sag, du har opklaret. ${24 - n} tilbage, så kommer stjernen på.`;
}

// ✏️ Evening texts when she comes home (they replace the morning texts in places.js)
const HOME_SAY = {
  bed: () => 'Din seng. Den har ventet på dig hele dagen.',
  night: () => 'Vækkeuret er stillet til 06:45. For en sikkerheds skyld.',
  tv: () => `Fjernsynet er slukket. På nyhederne handler det sikkert om Maja Lund – du ved mere end dem.`,
  window: () => ({
    rain: 'Gadelygterne på Lærkevej spejler sig i de våde brosten. Det regner stadig.',
    sleet: 'Slud. Halvt regn, halvt sne, helt dansk. Julelyset på Lærkevej blinker trodsigt.',
    snow: 'Sneen falder stille ned over Lærkevej. Julelyset på husene får det hele til at glitre.',
    heavy: 'Det sner tæt. Lærkevej er helt hvid, og nogen har bygget en lille snemand ved hækken.',
  })[weather()],
  stove: () => 'Komfuret. Aftensmaden blev – igen – en kanelsnegl fra 7-Eleven.',
  wardrobe: () => 'Klædeskabet. Dit arbejdstøj lugter svagt af regn og metro.',
  table: () => 'Spisebordet. Den halvspiste rugbrødsmad fra i går er her stadig. Den er blevet til et spor i sig selv.',
  sofa: () => `Sofaen. ${D()} har allerede taget den bedste plads.`,
  calendar: () => {
    const n = solvedCount();
    return `Din decemberkalender. "1. ARBEJDSDAG!!!" er streget over med rødt.${n > 1 ? ` I alt ${n} dage er krydset af.` : ''}`;
  },
};

export function areaName() {
  return home() ? 'Din lejlighed · Lærkevej 10' : null; // null = the prologue's own name in places.js
}

export function hudText() {
  if (home()) return `<span class="tag">Hjemme</span> · Lærkevej 10 · gadedøren i opgangen (eller bagtrappen) fører ud på Lærkevej`;
  return '<span class="tag">Prolog</span> · Tirsdag d. 1. december · kl. 06:45';
}

export function onEnter(_area, scene) {
  ringing = false; answered = false; fx = []; talkedTonight = false;
  decorateTree(scene);
  if (home()) {
    startWilliam(scene);
    for (const id of guests) { scene.npcWander(id, 1); if (FRIEND[id].kid) scene.npc(id)?.setScale(0.82); } // friends/family still over from earlier this evening
    scene.time.delayedCall(500, () => { sfx('wuf'); ui.toast(`Hjemme igen. ${D()} logrer og løber hen til sin kurv.`, 4000); });
    // ✏️ pictures from friends and family (content/photos.js): the phone buzzes when there are new ones
    if (photoDue().length) scene.time.delayedCall(4800, () => {
      const n = photoDue().length;
      if (!n) return;
      const x = 15 * TS + 8, y = 4 * TS + 6;
      const glow = scene.addGlow(x, y, 0.55, 0.0, 0xe08ac0);
      scene.tweens.add({ targets: glow, alpha: 0.7, yoyo: true, repeat: 5, duration: 400, onComplete: () => glow.destroy() });
      sfx('ring'); scene.cameras.main.shake(100, 0.001);
      const who = photoDue()[n - 1].chat;
      ui.toast(n === 1 ? `📱 Bip! En ny besked fra ${who} med et billede. Din telefon ligger på sofabordet.` : `📱 Bip bip! ${n} nye beskeder med billeder. Din telefon ligger på sofabordet.`, 5500);
    });
    // ✏️ the dog trots in through the front door, up the hall, into the living room and curls up in its basket by the sofa
    scene.time.delayedCall(700, () => scene.dogGoTo([[14, 10], [8, 10], [8, 5], [13, 5], [13, 6]], () => {
      const z = () => {
        if (!scene.dogParked || !scene.dog) return;
        const t = scene.add.text(scene.dog.x + 4, scene.dog.y - 8, 'z', { fontFamily: 'VT323', fontSize: '10px', color: '#cfe3ff' }).setOrigin(0.5).setDepth(40).setResolution(3);
        scene.tweens.add({ targets: t, y: t.y - 12, x: t.x + 5, alpha: 0, duration: 1600, onComplete: () => t.destroy() });
      };
      scene.time.addEvent({ delay: 2200, loop: true, startAt: 1600, callback: z });
    }));
    return;
  }
  scene.time.delayedCall(900, async () => {
    await ui.say(null, `Tirsdag d. 1. december. Regnen trommer på ruden. I dag er din første dag som kriminalassistent i Rigspolitiet.`);
    await ui.say(null, `${D()} strækker sig og gaber. Mødetid kl. 08:30 – der er god tid til kaffe.`);
    scene.time.delayedCall(1800, () => startRinging(scene));
  });
}

// the phone on the kitchen table rings: a pulsing glow, little notes and a buzz
function startRinging(scene) {
  if (ringing || answered) return;
  ringing = true;
  const x = 15 * TS + 8, y = 4 * TS + 6; // the phone on the white coffee table
  const glow = scene.addGlow(x, y, 0.55, 0.0, 0x9fd0ff);
  const pulse = scene.tweens.add({ targets: glow, alpha: 0.75, yoyo: true, repeat: -1, duration: 350 });
  const note = (dx) => {
    if (!ringing) return;
    const t = scene.add.text(x + dx, y - 8, '♪', { fontFamily: 'VT323', fontSize: '12px', color: '#ffd84a' }).setOrigin(0.5).setDepth(40).setResolution(3);
    scene.tweens.add({ targets: t, y: y - 22, x: x + dx * 2, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  };
  const buzz = scene.time.addEvent({ delay: 1400, loop: true, callback: () => { sfx('ring'); note(-4); scene.time.delayedCall(250, () => note(5)); scene.cameras.main.shake(120, 0.0015); } });
  fx = [() => pulse.stop(), () => buzz.remove(), () => glow.destroy()];
  sfx('ring');
  ui.toast('📞 Din telefon ringer! Den ligger på sofabordet i stuen.', 5000);
}

function stopRinging() {
  ringing = false;
  for (const f of fx) f();
  fx = [];
}

export async function interact(id, { scene }) {
  if (home()) return interactHome(id, scene);
  return interactMorning(id, scene);
}

async function interactMorning(id, scene) {
  switch (id) {
    case 'dartboard':
      await ui.say(null, 'Dartskiven, som William hængte op i weekenden. Den kan vente. I dag er det første arbejdsdag.');
      return true;

    case 'phone':
      if (answered) { await ui.say(null, 'Opkaldet er slut. Polititorvet. Om en halv time.'); return true; }
      if (!ringing) { await ui.say(null, 'Din telefon. 9 % strøm og ingen nye beskeder.'); return true; }
      await phoneCall(scene);
      return true;

    case 'frontdoor':
      if (answered) return true;
      await ui.say(null, ringing ? 'Du kan da ikke gå nu – telefonen ringer!' : 'Du er stadig i nattøj. Og du skal først møde kl. 08:30.');
      return true;

    case 'letter':
      await ui.message('Et brev på køkkenbordet', `<p>Brevet kom i fredags. Det er lidt krøllet efter at være læst tyve gange:</p>
        <div class="pl-letter"><b>RIGSPOLITIET</b><br>Kære ${N()}<br><br>Vi har fornøjelsen at tilbyde dig en stilling som <b>kriminalassistent</b> i Rigspolitiets enhed for savnede personer. Du møder ind tirsdag d. 1. december kl. 08:30 på Politigården, Polititorvet 14.<br><br>Din nærmeste leder bliver vicepolitiinspektør Birgitte Krogh.</div>
        <p>Krogh. Hende med flest opklarede sager i landet. Rygtet siger, at hun aldrig smiler før frokost.</p>`, 'Læg brevet');
      return true;

    case 'xtree':
      await ui.say(null, treeText());
      return true;

    case 'basket':
      if (home() && scene?.dogParked) { // the dog is asleep in it: a sleepy pet
        sfx('heart');
        const h = scene.add.image(scene.dog.x, scene.dog.y - 10, 'heart').setDepth(40);
        scene.tweens.add({ targets: h, y: h.y - 10, alpha: 0, duration: 1100, ease: 'Sine.out', onComplete: () => h.destroy() });
        const lines = [
          `${D()} ligger rullet sammen i kurven med tennisbolden mellem poterne. Du klapper forsigtigt. Halen dunker to gange.`,
          `${D()} åbner ét øje, ser at det er dig, og lukker det igen. Snorker lidt.`,
          `Du kradser ${D()} bag øret. ${D()} sukker dybt og strækker alle fire ben ud.`,
        ];
        sleepyPet = (sleepyPet + 1) % lines.length;
        await ui.say(null, lines[sleepyPet]);
      } else await ui.say(null, `${Ds()} kurv. Fuld af hundehår og en halvt tygget tennisbold.`);
      return true;

    case 'fridge':
      await ui.say(null, `Køleskabet: mælk, leverpostej og en pose godbidder til ${D()}. ${D()} har allerede hørt lågen.`);
      return true;

    case 'coats':
      await ui.say(null, `Knagerækken: din bedste jakke og ${Ds()} snor.`);
      return true;
  }
  return false;
}

// ---------- THE PHONE AT HOME: call Krogh with the day's code to open the next chapter ----------
// ✏️ What Krogh says when she calls with the right code. Days without an entry get a general call
// built from ORDERS in content/hq.js.
const CALLS = {
  2: [
    () => `Krogh. ... ${N()}? Godt. Jeg skulle lige til at ringe til dig.`,
    () => 'Som aftalt i går: Majas lejlighed på Mågevej. Patruljen fra Station Nørrebro holder vagt derude.',
    () => 'Folk efterlader altid spor derhjemme. Find dem, før nogen andre gør.',
  ],
  7: [
    () => `Krogh. ... ${N()}? Sid ned, hvis du ikke allerede gør det.`,
    () => 'Nøglen fra Majas jakke, den med "K" på. Hassan har fundet låsen. Et kælderrum, lejet af en "M. Sander". Maja Sander Lund.',
    () => 'Adressen er Lærkevej 9.',
    () => '... Ja. Jeg har slået det op to gange. Det er skråt over for din egen hoveddør.',
  ],
  8: [
    () => `Krogh. ... ${N()}? Godt. Find dine varme strømper frem.`,
    () => 'Jeg har ringet til arkivet i Næstved om sag 0718/2006. Der var en dame, der råbte: "ER DER NOGEN, DER RINGER?" Så lagde hun på.',
    () => 'Bach tror ikke, du finder noget dernede. Jeg vil vide, hvem der stoppede den eftersøgning. Tag toget.',
  ],
  9: [
    () => `Krogh. ... ${N()}? Jeg har stirret på den ordre hele natten. "Området nord for landevejen skal IKKE gennemsøges."`,
    () => 'Så jeg har kigget på et kort. Nord for landevejen i Sandby er der marker, en gås og én gammel lade.',
    () => `Ingen har ledt dér i tyve år. Nu gør vi. Og tag ${D()} med. Jeg har på fornemmelsen, at du får brug for en god næse.`,
  ],
  10: [
    () => `Krogh. ${N()}, teknikerne er stadig ude ved laden. Men jeg tænker på P-pladsen ved Sandby Strand.`,
    () => 'Det var der, Maja mødtes med Torben fredag den 27. Tre dage før hun forsvandt. Hvad gav han hende? Hvem så dem?',
    () => 'Tag toget til Sandby og gå vest ad landevejen ned til stranden. Der ligger en kiosk. Kiosker ved alt.',
  ],
  12: [
    () => `Krogh. Vi hentede Torben Kjær i morges. Han sidder på Næstved Politistation, 1. sal, og han er ikke glad.`,
    () => `Det er dig, der tager forhøret, ${N()}. Henrik Bach har bedt om at måtte sidde med bag spejlet. Han kender sagen bedre end nogen.`,
    () => 'Tag toget til Næstved. Jeg venter på dig i observationsrummet.',
  ],
  13: [
    () => `Krogh. Torben Kjær blev løsladt i morges. En Toyota og en anden håndskrift. Men stadig intet alibi.`,
    () => `Og så er der Emil. Han kørte fra Rigshospitalet kl. 22:18 mandag aften og vil stadig ikke sige hvorhen. Kasper har fundet hans bil, DK 33 019. Den holder på Frederiksberg, foran hans brors opgang ved Frederiksberg Centret.`,
    () => `Find ud af, hvor han kørte hen, ${N()}. Metro til Frederiksberg.`,
  ],
  14: [
    () => `Krogh. ${N()}? Sofie Dam har meldt sig syg i fire dage. Hendes advokat siger, at hun "samarbejder fuldt ud". Hun har bare ikke sagt noget.`,
    () => 'Så jeg har fået en ransagningskendelse på hendes lejlighed. 5. sal på H.C. Andersens Boulevard, lige under taget, hvor festen var.',
    () => '"Ikke før han har betalt." Jeg vil vide, hvem han er. Og hvor Majas laptop er. Metro til Rådhuspladsen.',
  ],
  15: [
    () => `Krogh. ${N()}? Torben Kjær ringede i morges. Han vil endelig sige, hvor han var mandag aften. Men kun til dig.`,
    () => 'Han sidder på bænken ved torvet i Næstved. Den med messingpladen til Lotte. Ifølge betjenten derude har han siddet der siden klokken syv.',
    () => 'Tjek det, han siger. Jeg vil ikke have et alibi. Jeg vil have et bevis. Toget går fra Hovedbanegården.',
  ],
  16: [
    () => `Krogh. ${N()}? Torben er renset, og Rask er ikke hjemme. Så vi går tilbage til det eneste, Maja selv efterlod os: sedlen i kælderen.`,
    () => 'Tolv par tal. Kasper har kigget på den i en uge og sagt "volapyk" fire gange. Men nu har vi listen over alle hendes afsnit fra laptoppen. Den ligger på din tavle.',
    () => `Kælderen er på din egen gade. Jørn, viceværten, har nøglen. Tag ${D()} med. Og knæk den kode.`,
  ],
  17: [
    () => `Krogh. ${N()}? Jeg har talt med universitetet. Studiebiblioteket i bygning 22 holder åbent for dig i aften. Kun for dig.`,
    () => 'Vagten hedder Mo, og bibliotekaren hedder Niels Ploug. Han har været der siden 1989, og han lød ikke begejstret.',
    () => `Kom ikke forbi stationen. Tag metroen fra Nørrebro til Islands Brygge, og sig ikke til nogen, hvor du skal hen. Tag ${D()} med. Hvis Maja har gemt noget dér, er det gemt godt.`,
  ],
  18: [
    () => `Krogh. ${N()}? Har du stikket? Godt. Lad være med at sige mere i telefonen.`,
    () => 'Kasper har været i kælderen siden fire i morges. Han venter på dig. Tag på Rigspolitiet, men gå ikke ind ad hovedindgangen: brug porten til Rundgården, lige til højre. Kælderdøren er i søjlegangen.',
    () => `Ikke forbi mit kontor, ${N()}. Og dommeren har stadig ikke svaret på carporten. Jeg ringer, når han gør. Tag ${D()} med.`,
  ],
  19: [
    () => `Krogh. ${N()}? Kasper har siddet med Majas rejsekort hele natten. Lørdag den 14. november: København H 07:34, Herning 10:41. Det vidste vi.`,
    () => 'Men så: lokaltoget fra Herning kl. 11:52 – ud i Snejbjerg kl. 12:03. Og hjem igen fra Snejbjerg kl. 15:12. Hun fulgte Lotte hjem.',
    () => 'Snejbjerg. 2.500 mennesker, en kirke, en brugs og en rideskole. Lotte bor der. Under et andet navn.',
    () => `Ingen uniform, ingen blink, ingen kollegaer. Hun er bange for politiet, og hun har ret til at være det. Tag ${D()} med. Toget til Herning går fra Hovedbanegården.`,
  ],
  20: [
    () => `Krogh. ${N()}? Nåede du at sove lidt, efter det sidste tog? Godt. Hassan har siddet i bilen for enden af Engvej hele natten. Ingen biler, ingen mennesker. Bare sne.`,
    () => 'Lotte ringede til ham kl. syv i morges. Hun vil fortælle det hele. Men kun til dig – i sit eget køkken.',
    () => 'Kasper har lagt et program på din computer: en fantomtegning. Hvis hun kan huske hans ansigt, vil jeg se det.',
    () => `Samme vej som i går: toget til Herning, lokaltoget til Snejbjerg. Tag ${D()} med. Hun bad specifikt om hunden.`,
  ],
  21: [
    () => `Krogh. ${N()}? Kasper har fået svar fra teleselskabet. Det skjulte nummer, der ringede til Maja kl. 23:40: et taletidskort. Købt kontant, ikke registreret. Men det var tændt hele natten – og masterne har set det.`,
    () => 'Og Henrik Bach har et alibi. Han gav mig det selv, den første dag: "Jeg var hjemme i Glostrup hele natten. Spørg bare naboen."',
    () => 'Så det gør vi. Dommeren har givet os en kendelse på hans hus: Fasanvænget 9, Glostrup. Han er der ikke – "ved fjorden", siger han. Kasper og Hassan venter i en civil bil.',
    () => `Stille og roligt, ${N()}. Ingen må vide, vi er der. Heller ikke ham. Og svar på hans sms'er, som du plejer – ellers bliver han mistænksom. Tag ${D()} med. S-toget går fra Hovedbanegården.`,
  ],
  22: [
    () => `Krogh. ${N()}? Hassan kom tilbage fra Glostrup kl. fire i nat. Bevisposerne står på dit skrivebord: en fyldepen, et par grå uldhandsker og en hårbørste fra hans badeværelse.`,
    () => 'Anklageren vil have fire ting, før hun skriver under på en anholdelse: bilen, ordren fra 2006, brevet og håret. Fire beviser, der står fast, når en forsvarer begynder at pille i dem.',
    () => 'Kom ind ad hoveddøren i aften. Du må gerne gå forbi mit kontor nu. Faktisk skal du.',
    () => 'Og Henrik har ringet til mig fire gange siden i går. Jeg har ikke taget den. Hvis han skriver til dig: svar, som du plejer.',
  ],
  23: [
    () => `Krogh. ${N()}? Anklageren har skrevet under. Henrik Bach er sigtet for frihedsberøvelse. Men vi ved ikke, hvor han er. Og vi ved ikke, hvor Maja er.`,
    () => 'Hassan venter i Stabsrummet på 3. sal. Jeg har bedt ham komme, fordi der er noget, der har plaget mig hele natten: Hvordan vidste Henrik altid, hvor du var?',
    () => 'Kasper sidder med tingbogen og matrikelkortet. Et rødt hus ved fjorden, "Birthe Holst". Find det.',
    () => `Det er den 23. I morgen er det juleaften, ${N()}. Jeg vil have hende hjem til jul.`,
  ],
  24: [
    () => `Krogh. … ${N()}? Klokken er ti minutter over fem. Sov du?`,
    () => 'Det gjorde jeg heller ikke.',
    () => 'Kasper så ham logge af kl. 22:33. Siden har der været helt stille. Lys i vinduet hele natten, siger dronen. Så gik batteriet dødt i kulden.',
    () => 'Hassan holder nede på Lærkevej om tyve minutter. Vi mødes ved Kirke Hyllinge Kirke kl. 06:15. Tag varmt tøj på. Og tag hunden med. Den er den vigtigste af os i dag.',
    () => `Og ${N()}? Uanset hvad vi finder … det er dig, der fandt hende.`,
  ],
  11: [
    () => `Krogh. ${N()}, Kasper har siddet med Lottes dagbog hele natten. Han siger, det er "en slags tegneserie". Han har givet op.`,
    () => 'Lottes mor, Susanne Kjær, bor stadig i Næstved. Det skæve bindingsværkshus ved torvet, med den grønne dør. Hun har ikke rørt Lottes værelse siden 2006.',
    () => 'Hvis nogen kan læse den dagbog, så er det hende. Eller værelset. Tag dagbogen med. Og hunden.',
  ],
};

async function phoneHome(scene) {
  if (photoDue().length) await showNewPhotos();
  const n = unlockedDays(), d = currentDay();
  let info = null;
  if (d > 24) info = 'Din telefon. Sagen er opklaret. Krogh har sendt en enkelt sms: "Tak." Det er det længste, hun nogensinde har skrevet.';
  else if (d <= n) info = `Din telefon. Krogh har allerede givet dig aftenens sag: <b>${DAYS[d].title}</b>. ${d === 7 || d === 16 ? 'Det er lige udenfor: Lærkevej 9.' : d === 17 ? 'Søndre Campus – metroen fra Nørrebro St. til Islands Brygge. Ikke forbi stationen.' : d === 18 ? 'Rigspolitiet – porten til Rundgården, ned i kælderen til Kasper. Metroen går fra Nørrebro St.' : d === 19 ? 'Snejbjerg – toget fra Hovedbanegården til Herning, og lokaltoget videre. Ingen uniform.' : d === 20 ? 'Snejbjerg igen – Lotte venter på Engvej 3. Toget fra Hovedbanegården til Herning, og lokaltoget videre.' : d === 21 ? 'Glostrup – S-toget fra Hovedbanegården. Fasanvænget 9. Ingen må vide, I er der.' : d === 22 ? 'Rigspolitiet – hoveddøren i aften. Bevisposerne fra Glostrup står på dit skrivebord. Metroen går fra Nørrebro St.' : d === 24 ? 'Kirke Hyllinge Kirke kl. 06:15. Toget fra Hovedbanegården kører til Kirke Hyllinge – eller tryk Fortsæt i menuen.' : d === 23 ? 'Rigspolitiet – Hassan venter i Stabsrummet, Kasper i kælderen. Metroen går fra Nørrebro St.' : 'Tag på Rigspolitiet – metroen går fra Nørrebro St.'}`;
  else if (!BUILT.has(d) || !hasCode(d)) info = `Din telefon. Ingen nye opkald. Kapitel ${d} er ikke klar endnu.`;
  if (!friendsUnlocked()) { // before day 3: only Krogh in the phone
    if (info) { await ui.say(null, info); return; }
    const c = await ui.choose(null, '📱 Din telefon. Under "Favoritter" står der kun ét nummer: <b>Krogh · Rigspolitiet</b>.', ['📞 Ring til Krogh med dagens kode', 'Læg telefonen']);
    if (c !== 0) return;
  } else { // after day 3: Krogh + the friends from the roof
    const opts = [], acts = [];
    if (!info) { opts.push('📞 Ring til Krogh med dagens kode'); acts.push('krogh'); }
    opts.push(FRIENDS.some((f) => guests.has(f.id)) ? '👥 Vennerne fra taget' : '👥 Ring til vennerne fra taget'); acts.push('friends');
    if (familyUnlocked()) { opts.push(FAMILY.some((f) => guests.has(f.id)) ? '❤️ Familien' : '❤️ Ring til familien'); acts.push('family'); }
    if (photosSeen().length) { opts.push(`🖼️ Billeder (${photosSeen().length})`); acts.push('photo'); }
    opts.push('Læg telefonen'); acts.push(null);
    const a = acts[await ui.choose(null, info || `📱 Din telefon. Under "Favoritter": <b>Krogh · Rigspolitiet</b> – og gruppen <b>"Taget 🌃"</b>${familyUnlocked() ? ' og <b>"Familien ❤️"</b>' : ''}.`, opts)];
    if (a === 'friends' || a === 'family') { await callFriends(scene, a); return; }
    if (a === 'photo') { await showAlbum(); return; }
    if (a !== 'krogh') return;
  }
  for (;;) {
    const code = await askCode(d);
    if (code == null) return;
    if (checkCode(d, code)) break;
    sfx('hangup');
    const again = await ui.choose(null, '📞 <i>"Du har ringet til et nummer, der ikke eksisterer."</i><br>Det var vist ikke den rigtige kode.', ['Prøv igen', 'Læg på']);
    if (again !== 0) return;
  }
  openDay(d); // saved (flag open_N) – also on her other devices
  sfx('ring');
  await kroghCall(scene, d);
}

// the little phone screen where she types the code
function askCode(d) {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>📞 Ring til Krogh</h2>
      <div class="msg"><p>Indtast koden til <b>kapitel ${d}</b>.</p>
        <input class="code-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="kode …"
          style="width:100%;box-sizing:border-box;font:24px VT323,monospace;letter-spacing:2px;padding:6px 10px;background:#0a0c14;color:#ffd84a;border:1px solid #ffd84a66;border-radius:4px;outline:none;text-transform:uppercase"></div>
      <div class="row"><button class="btn ghost no">Læg på</button><button class="btn yes">Ring op</button></div>`);
    const inp = m.box.querySelector('.code-in');
    m.box.addEventListener('keydown', (e) => e.stopPropagation()); // typing doesn't move her around
    const done = (v) => { m.close(); resolve(v); };
    m.box.querySelector('.no').onclick = () => done(null);
    m.box.querySelector('.yes').onclick = () => done(inp.value);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(inp.value); if (e.key === 'Escape') done(null); });
    setTimeout(() => inp.focus(), 50);
  });
}

async function kroghCall(scene, d) {
  const loc = DAYS[d].loc;
  const lines = CALLS[d] ? CALLS[d].map((f) => f())
    : [`Krogh. ... ${N()}? Godt, du ringer.`, ORDERS[loc] || `Næste kapitel: ${DAYS[d].title}. ${DAYS[d].sub}.`];
  await ui.talk(lines.map((t) => [BOSS, t, 'birgitte']));
  const next = d === 7 || d === 16 || d === 17; // days 7 and 16 are on her own street, and on day 17 she mustn't tell anyone at the station: straight out the door
  const c = await ui.choose(BOSS, d === 24 ? 'Er du klar?' : next ? 'Du behøver ikke komme forbi Rigspolitiet. Bare gå ud ad døren.' : d === 19 || d === 20 || d === 21 ? 'Kom ikke forbi Rigspolitiet. Tag direkte på Hovedbanegården.' : 'Kom forbi Rigspolitiet først, så får du detaljerne.', [next ? 'Jeg går derover nu.' : 'Jeg er på vej.', 'Lige om lidt.'], 'birgitte');
  if (c === 0) {
    await ui.say(BOSS, d === 24 ? 'Godt. … Vi henter hende hjem til jul.' : next ? (d === 16 ? 'Godt. Jørn venter ved kældertrappen.' : d === 17 ? 'Godt. Metroen fra Nørrebro. Og ikke et ord til nogen.' : 'Godt. Hassan holder på gaden. Og tag en lommelygte med.') : d === 18 ? 'Godt. Porten. Kælderen. Kasper.' : d === 19 ? 'Godt. Afgangstavlen i hallen: Herning, og så lokaltoget. Ring, når du har fundet hende.' : d === 20 ? 'Godt. Herning, lokaltoget, Engvej 3. Og lyt mere, end du taler.' : d === 21 ? 'Godt. Afgangstavlen i hallen: S-tog til Glostrup. Og læg ikke din telefon fra dig.' : d === 22 ? 'Godt. Hoveddøren. Mit kontor. Og tag hunden med – Kasper savner den.' : d === 23 ? 'Godt. Stabsrummet, 3. sal. Trappen er i hjørnet ved mit kontor.' : 'Godt. Jeg venter.', 'birgitte');
    sfx('hangup');
    scene.leaving = true; scene.playing = false; ui.showPrompt(null); scene.player.setVelocity(0);
    sfx('door');
    scene.cameras.main.fadeOut(600, 0, 0, 0);
    // day 18: up the metro stairs on Polititorvet (the gate to Rundgården is outside, not past Krogh's office)
    const dest = next ? { place: 'laerkevej', area: 'outside', at: 'home' } : d === 18 ? { place: 'rigspolitiet', area: 'outside', at: 'start' } : d === 19 || d === 20 || d === 21 ? { place: 't_kbh', area: 'hall', at: 'train' } : d === 24 ? { place: 'kirkehyllinge', area: 'outside', at: 'bil' } : null;
    scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => window.dispatchEvent(new CustomEvent('code-opened', { detail: dest })));
  } else {
    await ui.say(BOSS, 'Fint. Men ikke for længe – sagen bliver ikke varmere af at vente.', 'birgitte');
    sfx('hangup');
    ui.toast(`🔓 Kapitel ${d} · ${DAYS[d].title} er åbent. ${next ? 'Gå ud på Lærkevej' : d === 19 || d === 20 || d === 21 ? 'Tag toget fra Hovedbanegården' : 'Tag på Rigspolitiet'}, når du er klar.`, 6000);
  }
}

// ✏️ SITTING ON THE SOFA: E on the sofa → sit down (next to William, if he's there). Any arrow key = stand up.
const SEATS = [14, 15, 16]; // the sofa's three seats (row 6); William's is the middle one
async function sofa(scene) {
  const p = scene.player;
  const william = scene.npcs?.getChildren().find((c) => c.key === 'william_home');
  const taken = (tx) => william && Math.abs(william.x - (tx * TS + 8)) < 6 && Math.abs(william.y - (6 * TS + 5)) < 6;
  const free = SEATS.filter((tx) => !taken(tx));
  const tx = free.sort((a, b) => Math.abs(a * TS + 8 - p.x) - Math.abs(b * TS + 8 - p.x))[0];
  const next = taken(15);
  const c = await ui.choose(null, HOME_SAY.sofa() + (next ? ` ${ME} sidder i midten.` : ''), [next ? `Sæt dig ved siden af ${ME}` : 'Sæt dig i sofaen', 'Bliv stående']);
  if (c !== 0) return;
  p.setVelocity(0); p.body.enable = false;
  p.setPosition(tx * TS + 8, 6 * TS + 5); p.dir = 'up'; p.anims.stop(); p.setFrame(9); p.setDepth(10 + p.y / 1000);
  sfx('heart');
  if (next) {
    const lines = [`${ME} løfter armen, så du kan læne dig ind. "Hej, du."`, `${ME} lægger tæppet over dine ben uden at sige noget.`, `${ME}: "Skal vi bare sidde her lidt?"`];
    ui.toast(lines[Math.floor(Math.random() * lines.length)], 4000);
  } else ui.toast('Du sætter dig i sofaen. Tryk på en piletast for at rejse dig.', 3500);
  const k = scene.keys;
  const stand = () => {
    if (!p.active) return;
    if (![k.left, k.right, k.up, k.down, k.a, k.d, k.w, k.s].some((kk) => kk.isDown)) return;
    scene.events.off('update', stand);
    p.body.enable = true; p.body.reset(tx * TS + 8, 5 * TS + 8); p.dir = 'down';
  };
  scene.time.delayedCall(250, () => scene.events.on('update', stand));
  scene.events.once('shutdown', () => scene.events.off('update', stand));
}

// ✏️ KISS / HUG WILLIAM: E on William → a little choice. They turn to each other, hearts float up.
const KISS_LINES = [
  () => `Et kys. Det smager lidt af te og de gode småkager.`,
  () => `${ME} kysser dig på panden. Så på munden. Så på næsen, for en sikkerheds skyld.`,
  () => `Et langt kys. ${D()} kigger diskret væk.`,
  () => `"Det var dagens bedste del," siger ${ME}. "Og jeg har spist småkager i dag."`,
  () => `Et kys. ${ME} smiler som en, der lige har vundet i lotto.`,
  () => `${ME}: "Mere af det, tak." Så får han et til.`,
];
const HUG_LINES = [
  () => `Et langt kram. ${ME} dufter af uldtrøje og hjem.`,
  () => `${ME} løfter dig lidt op fra gulvet. Bare lidt. Han er stærk i aften.`,
  () => `I står og krammer længe. ${D()} vil også være med og presser sig ind imellem jer.`,
  () => `"Du er god til det her," siger ${ME}. "Til alt det her."`,
];
let cuddleI = { kiss: -1, hug: -1 };
async function cuddle(scene, kind) {
  const p = scene.player, w = scene.npcs?.getChildren().find((c) => c.key === 'william_home');
  if (!p || !w) return;
  ui.busy = true;
  const F = { down: 0, left: 3, right: 6, up: 9 };
  const toW = Math.abs(w.x - p.x) > Math.abs(w.y - p.y) ? (w.x < p.x ? 'left' : 'right') : (w.y < p.y ? 'up' : 'down');
  const back = { left: 'right', right: 'left', up: 'down', down: 'up' }[toW];
  const wasFrame = w.frame.name, wasDir = w.baseDir;
  p.anims.stop(); p.setFrame(F[toW]); p.dir = toW;
  w.anims.stop(); w.setFrame(F[back]);
  // lean in, a little hop, and back
  const dx = Math.sign(w.x - p.x) * 3, dy = Math.sign(w.y - p.y) * 3;
  await new Promise((res) => scene.tweens.add({ targets: p, x: p.x + dx, y: p.y + dy, duration: 260, yoyo: true, hold: kind === 'kiss' ? 900 : 1300, ease: 'Sine.easeInOut', onYoyo: () => {}, onComplete: res,
    onStart: () => scene.time.delayedCall(240, () => {
      sfx(kind === 'kiss' ? 'kiss' : 'heart');
      scene.cameras.main.flash(260, 255, 190, 210, false);
      const mx = (p.x + w.x) / 2, my = Math.min(p.y, w.y) - 10;
      for (let i = 0; i < (kind === 'kiss' ? 6 : 4); i++) {
        const h = scene.add.image(mx + (Math.random() * 14 - 7), my, 'heart').setDepth(45).setScale(0.6 + Math.random() * 0.5);
        scene.tweens.add({ targets: h, y: my - 22 - Math.random() * 16, x: h.x + (Math.random() * 12 - 6), alpha: 0, delay: i * 140, duration: 1300, onComplete: () => h.destroy() });
      }
      if (kind === 'hug' && scene.dog) scene.tweens.add({ targets: scene.dog, y: scene.dog.y - 5, duration: 140, yoyo: true, repeat: 1 });
    }) }));
  w.setFrame(wasFrame); w.baseDir = wasDir;
  ui.busy = false;
  const L = kind === 'kiss' ? KISS_LINES : HUG_LINES;
  cuddleI[kind] = (cuddleI[kind] + 1) % L.length;
  ui.toast(`${kind === 'kiss' ? '💋' : '🤗'} ${L[cuddleI[kind]]()}`, 4500);
}

// ---------- coming home later ----------
async function interactHome(id, scene) {
  if (id === 'william_home') {
    // ✏️ day 7: Maja's secret basement is on their own street
    if (currentDay() === 7 && unlockedDays() >= 7 && !state.flags.d7_william) {
      state.flags.d7_william = true; save();
      await ui.talk([
        [ME, 'Vent … HER på vejen? Maja Lund har siddet i en kælder HER PÅ VEJEN?', 'william_home'],
        [ME, 'Jeg har sagt "godmorgen" til en kvinde med høretelefoner hver dag i et halvt år. Jeg troede, hun var DJ.', 'william_home'],
        [ME, 'Pas på dig selv dernede, ikke? Jeg kan se kældertrappen fra vinduet. Jeg holder vagt. Med en kop te.', 'william_home'],
      ]);
      return true;
    }
    const line = talkedTonight ? HOME_EXTRA[(extraI = (extraI + 1) % HOME_EXTRA.length)] : HOME_LINES[today() - 1];
    talkedTonight = true;
    const c = await ui.choose(ME, line(), ['💋 Kys William', '🤗 Giv ham et kram', 'Fortsæt'], 'william_home');
    if (c < 2) await cuddle(scene, c === 0 ? 'kiss' : 'hug');
    return true;
  }
  if (id === 'xtree') { await ui.say(null, treeText()); return true; }
  if (id === 'dartboard') { await homeDarts(); return true; } // ✏️ darts for two (content/homedarts.js)
  if (id === 'fridge') { await takeTreat(scene); return true; } // a treat for the dog (dog.js)
  if (id === 'basket' && scene.dogParked && scene.registry.get('treat')) { await giveTreat(scene); return true; } // wakes it up
  if (id === 'phone') { await phoneHome(scene); return true; } // call Krogh with the day's code – or the friends
  if (FRIEND[id]) { await talkFriend(id); return true; } // a friend from the roof, over for the evening
  if (id === 'sofa') { await sofa(scene); return true; } // sit down next to William
  if (HOME_SAY[id]) { await ui.say(null, HOME_SAY[id]()); return true; }
  return interactShared(id, scene); // letter, basket, fridge, coats: same texts as in the morning
}

async function interactShared(id, scene) {
  switch (id) {
    case 'letter':
    case 'basket':
    case 'fridge':
    case 'coats':
      return interactMorning(id, scene);
  }
  return false; // the default text from places.js (poster, shelf, plant, chair, …)
}

async function phoneCall(scene) {
  const c0 = await ui.choose(null, '📞 Skærmen viser: <b>UKENDT NUMMER</b>. Klokken er 06:47.', ['Tag den', 'Lad den ringe']);
  if (c0 === 1) {
    await ui.say(null, `Telefonen bliver ved med at ringe. ${D()} kigger bebrejdende på dig.`);
    return;
  }
  stopRinging();
  answered = true;
  await ui.talk([
    [N(), 'Hallo?'],
    [BOSS, `Er det ${N()}? Det er Birgitte Krogh, Rigspolitiet. Undskyld det tidlige opkald.`, 'birgitte'],
    [BOSS, 'Jeg ved godt, at du først møder kl. 08:30. Men planerne er ændret.', 'birgitte'],
    [BOSS, 'I nat forsvandt en kvinde her i København. Hun hedder Maja Lund.', 'birgitte'],
  ]);
  const c1 = await ui.choose(BOSS, '...', ['Maja Lund? Fra "Kolde Spor"?', 'Hvorfor ringer du til mig?'], 'birgitte');
  if (c1 === 0) await ui.say(BOSS, 'Netop. Så du kender hende. Godt – så har du allerede et forspring.', 'birgitte');
  else await ui.say(BOSS, 'Fordi resten af afdelingen har stirret sig blind på den slags sager i årevis. Jeg har brug for et par friske øjne. Dine.', 'birgitte');
  await ui.talk([
    [BOSS, `Jeg har brug for din hjælp til at opklare sagen, ${N()}. De første døgn er de vigtigste, og uret tikker allerede.`, 'birgitte'],
    [BOSS, 'Kan du være på Polititorvet om en halv time?', 'birgitte'],
  ]);
  const c2 = await ui.choose(BOSS, 'Polititorvet. Om en halv time.', ['Jeg er på vej.', `Må ${D()} komme med?`], 'birgitte');
  if (c2 === 1) {
    await ui.talk([
      [BOSS, `...${D()}? Hunden?`, 'birgitte'],
      [BOSS, 'Fint. Rigspolitiet har haft værre makkere. Men den sidder ikke på mit skrivebord.', 'birgitte'],
    ]);
  } else {
    await ui.say(BOSS, `Godt. Og tag bare ${D()} med. Det står i din personalemappe – en god næse kan vi altid bruge.`, 'birgitte');
  }
  await ui.say(BOSS, 'Vi ses.', 'birgitte');
  sfx('hangup');
  await ui.say(null, '*klik*');
  await ui.say(null, `Du hopper i tøjet og griber jakken. ${D()} står allerede logrende ved døren.`);
  sfx('wuf');

  // the scene changes: out of the flat, to Polititorvet
  state.flags.prolog = true; save();
  scene.leaving = true; scene.playing = false; ui.showPrompt(null);
  scene.player.setVelocity(0);
  sfx('door');
  scene.cameras.main.fadeOut(700, 0, 0, 0);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => window.dispatchEvent(new Event('prolog-done')));
}
