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
import { unlockedDays } from '../time.js';
import { DAYS, BUILT } from './days.js';
import { ORDERS } from './hq.js';
import { hasCode, checkCode } from '../codes.js';
import { TS } from '../art.js';
import { sfx } from '../audio.js';
import { weather } from '../weather.js';
import { takeTreat, giveTreat, today } from '../dog.js';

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
  get inside() { return home() ? [{ id: 'william_home', name: ME, x: SOFA.x, y: SOFA.y, dir: 'up' }] : []; },
};

// ✏️ WILLIAM'S EVENING: mostly on the sofa (watching TV), now and then a short walk somewhere and back.
// Each walk is a list of [x, y] tiles from the sofa; at the last one he stands for a bit, facing `face`.
const SOFA = { x: 15, y: 6 };
const SOFA_STAY = [18000, 34000]; // ms on the sofa between walks (random in this range)
const WALKS = [
  { to: [[14, 6], [14, 5], [8, 5], [8, 6], [6, 6], [2, 6]], face: 'up', say: 'Bare lige en espresso.' },            // espresso machine
  { to: [[14, 6], [14, 5], [8, 5], [8, 6], [6, 6], [5, 6]], face: 'up', say: 'Er der mere af den gode ost?' },      // fridge
  { to: [[14, 6], [14, 5], [14, 4], [17, 4], [17, 3]], face: 'right', say: 'Den er blevet flot, ikke?' },            // Christmas tree
  { to: [[14, 6], [14, 5], [14, 4], [18, 4]], face: 'right', say: 'Det sner snart. Det kan jeg mærke.' },            // window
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
    scene.time.delayedCall(500, () => { sfx('wuf'); ui.toast(`Hjemme igen. ${D()} logrer og løber hen til sin kurv.`, 4000); });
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
  const x = 15 * TS + 8, y = 5 * TS + 6; // the phone on the white coffee table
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
};

async function phoneHome(scene) {
  const n = unlockedDays(), d = currentDay();
  if (d > 24) { await ui.say(null, 'Din telefon. Sagen er opklaret. Krogh har sendt en enkelt sms: "Tak." Det er det længste, hun nogensinde har skrevet.'); return; }
  if (d <= n) { await ui.say(null, `Din telefon. Krogh har allerede givet dig aftenens sag: <b>${DAYS[d].title}</b>. Tag på Rigspolitiet – metroen går fra Nørrebro St.`); return; }
  if (!BUILT.has(d) || !hasCode(d)) { await ui.say(null, `Din telefon. Ingen nye opkald. Kapitel ${d} er ikke klar endnu.`); return; }
  const c = await ui.choose(null, '📱 Din telefon. Under "Favoritter" står der kun ét nummer: <b>Krogh · Rigspolitiet</b>.', ['📞 Ring til Krogh med dagens kode', 'Læg telefonen']);
  if (c !== 0) return;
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
  const c = await ui.choose(BOSS, 'Kom forbi Rigspolitiet først, så får du detaljerne.', ['Jeg er på vej.', 'Lige om lidt.'], 'birgitte');
  if (c === 0) {
    await ui.say(BOSS, 'Godt. Jeg venter.', 'birgitte');
    sfx('hangup');
    scene.leaving = true; scene.playing = false; ui.showPrompt(null); scene.player.setVelocity(0);
    sfx('door');
    scene.cameras.main.fadeOut(600, 0, 0, 0);
    scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => window.dispatchEvent(new Event('code-opened')));
  } else {
    await ui.say(BOSS, 'Fint. Men ikke for længe – sagen bliver ikke varmere af at vente.', 'birgitte');
    sfx('hangup');
    ui.toast(`🔓 Kapitel ${d} · ${DAYS[d].title} er åbent. Tag på Rigspolitiet, når du er klar.`, 6000);
  }
}

// ---------- coming home later ----------
async function interactHome(id, scene) {
  if (id === 'william_home') {
    const line = talkedTonight ? HOME_EXTRA[(extraI = (extraI + 1) % HOME_EXTRA.length)] : HOME_LINES[today() - 1];
    talkedTonight = true;
    await ui.say(ME, line(), 'william_home');
    return true;
  }
  if (id === 'xtree') { await ui.say(null, treeText()); return true; }
  if (id === 'fridge') { await takeTreat(scene); return true; } // a treat for the dog (dog.js)
  if (id === 'basket' && scene.dogParked && scene.registry.get('treat')) { await giveTreat(scene); return true; } // wakes it up
  if (id === 'phone') { await phoneHome(scene); return true; } // call Krogh with the day's code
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
