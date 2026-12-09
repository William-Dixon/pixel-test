// ✏️ FLUFFY'S EXTRAS: a new trick every evening, and a treat from the fridge at home.
// Press E on the dog: pet it, ask for a trick, or (with a treat in your pocket) give the treat.
// Saved: state.trickSeen (which trick was last announced) and state.treatDay (the evening it got a treat).
import { ui } from './ui.js';
import { state, save, currentDay } from './state.js';
import { unlockedDays } from './time.js';
import { sfx } from './audio.js';

const D = () => state.dog?.name || 'hunden';
export const today = () => Math.max(1, Math.min(24, unlockedDays())); // the December evening it is

// ✏️ One new trick per evening (1 Dec = the first). Change names and lines freely – keep 24 of them.
// kind = the little animation: sit, down, paw, spin, roll, dead, jump, speak, beg, shake, chase, bow, star
export const TRICKS = [
  { name: 'Sit', kind: 'sit', line: () => `"Sit!" ${D()} sætter sig straks. Perfekt. Du har aldrig været mere stolt.` },
  { name: 'Giv pote', kind: 'paw', line: () => `"Giv pote!" ${D()} lægger en pote i din hånd. Den er lidt våd. Den er perfekt.` },
  { name: 'Dæk', kind: 'down', line: () => `"Dæk!" ${D()} lægger sig fladt ned og kigger op på dig med store øjne.` },
  { name: 'Drej rundt', kind: 'spin', line: () => `"Drej rundt!" ${D()} snurrer en hel omgang og ser meget tilfreds ud.` },
  { name: 'Rul om', kind: 'roll', line: () => `"Rul om!" ${D()} ruller rundt og ender med benene i vejret. Maven skal klappes. Det er reglerne.` },
  { name: 'Pang!', kind: 'dead', line: () => `Du peger med fingeren: "Pang!" ${D()} falder dramatisk om. Oscar-værdigt.` },
  { name: 'Hop', kind: 'jump', line: () => `"Hop!" ${D()} hopper højt. Næsten op til politiskiltet.` },
  { name: 'Sig vuf', kind: 'speak', line: () => `"Sig vuf!" ${D()}: "VUF!" Naboerne ved nu, at der er efterforskning i gang.` },
  { name: 'Sid pænt', kind: 'beg', line: () => `"Sid pænt!" ${D()} sætter sig på bagbenene med forpoterne i vejret. Umuligt at sige nej til.` },
  { name: 'Ryst dig', kind: 'shake', line: () => `"Ryst dig!" ${D()} ryster sig fra snude til hale. Du er nu også våd.` },
  { name: 'Fang halen', kind: 'chase', line: () => `${D()} jagter sin egen hale. Rundt og rundt. Halen undslipper. Igen.` },
  { name: 'Buk', kind: 'bow', line: () => `"Buk!" ${D()} bukker dybt. Publikum (dig) jubler.` },
  { name: 'High five', kind: 'paw', line: () => `"High five!" ${D()} slår poten mod din hånd. Makkerskab bekræftet.` },
  { name: 'Skam dig', kind: 'down', line: () => `"Skam dig!" ${D()} lægger poten over snuden. Ingen ved, hvad ${D()} har gjort. Det er måske bedst sådan.` },
  { name: 'Snus efter spor', kind: 'sit', line: () => `"Find sporet!" ${D()} snuser intenst til jorden ... og finder en gammel pommes frites. Godt arbejde.` },
  { name: 'Vink', kind: 'paw', line: () => `"Vink!" ${D()} løfter poten og vinker. Til hvem, ved ingen.` },
  { name: 'Bak', kind: 'shake', line: () => `"Bak!" ${D()} går baglæns tre skridt. Det ligner en meget lille lastbil.` },
  { name: 'Hop over armen', kind: 'jump', line: () => `Du holder armen ud. ${D()} hopper over den med elegance. Og så en gang til, bare fordi.` },
  { name: 'Kys', kind: 'beg', line: () => `"Giv et kys!" ${D()} slikker dig midt i ansigtet. Mission fuldført.` },
  { name: 'Gem dig', kind: 'down', line: () => `"Gem dig!" ${D()} lægger hovedet mellem poterne og tror, ingen kan se ${D()}. Alle kan se ${D()}.` },
  { name: 'Dobbelt snurretop', kind: 'chase', line: () => `"Snurr!" ${D()} drejer to gange rundt og vakler lidt bagefter.` },
  { name: 'Syng', kind: 'speak', line: () => `Du nynner en julesang. ${D()} hyler med: "Aaauuuu!" Det er næsten rent.` },
  { name: 'Juletræs-pose', kind: 'beg', line: () => `${D()} sætter sig ved siden af dig og poserer som til et julekort. Ret flot, faktisk.` },
  { name: 'Glædelig jul!', kind: 'star', line: () => `${D()} rejser sig på bagbenene, snurrer rundt og gør en glad lille "vuf". Glædelig jul fra ${D()}!` },
];

export const tricksKnown = () => Math.max(1, Math.min(today(), currentDay())); // one per day: the day she is on (test builds open more chapters)
export const happy = () => state.treatDay === today(); // got a treat this evening → wags all evening

// once per evening: "Fluffy has learned a new trick!"
export function announceTrick(scene) {
  const n = tricksKnown();
  if (!state.dog || (state.trickSeen || 0) >= n) return;
  state.trickSeen = n; save();
  scene.time.delayedCall(7000, () => ui.toast(`🐾 ${D()} har lært et nyt trick: <b>${TRICKS[n - 1].name}</b>! Gå hen til ${D()} og tryk E.`, 6500));
}

// E on the dog
export async function dogMenu(scene) {
  const hasTreat = !!scene.registry.get('treat');
  const opts = [`Klap ${D()}`, 'Lav et trick 🐾'];
  if (hasTreat) opts.push('Giv en godbid 🦴');
  const extra = scene.content?.dogAction?.(scene); // a day script can add a job for the dog (day 4: sniff out a lighter)
  if (extra) opts.push(extra.label);
  opts.push('Ikke nu');
  const c = await ui.choose(null, `${D()} kigger forventningsfuldt op på dig.`, opts);
  if (extra && c === opts.length - 2) return extra.run();
  if (c === 0) return scene.petDog();
  if (c === 1) return trickMenu(scene);
  if (hasTreat && c === 2) return giveTreat(scene);
}

async function trickMenu(scene) {
  const n = tricksKnown();
  const known = TRICKS.slice(0, n).map((t, i) => ({ ...t, i }));
  const shown = known.slice().reverse(); // every trick learned so far (one new per evening), newest first
  const opts = shown.map((t) => (t.i === n - 1 ? `${t.name} <span style="color:#ffd84a">(ny!)</span>` : t.name));
  if (n > 1) opts.push('Overrask mig 🎲');
  const dance = state.flags.d9_dance ? opts.push('Sejrsdans 💃 <span style="color:#ffd84a">(fra laden)</span>') - 1 : -1; // day 9: the paw meter
  const c = await ui.choose(null, `Hvilket trick? ${D()} kan ${n} ${n === 1 ? 'trick' : 'tricks'}.`, opts);
  if (c === dance) return sejrsdans(scene);
  const t = c < shown.length ? shown[c] : known[Math.floor(Math.random() * known.length)];
  await doTrick(scene, t);
}

const DANCE = { kind: 'star', line: () => `I danser jeres sejrsdans. To poter op, én omgang rundt, og et fælles "VUF!". I er nok det bedste makkerpar i dansk politi.` };
export async function sejrsdans(scene) {
  const p = scene.player, y = p.y;
  scene.tweens.add({ targets: p, y: y - 5, duration: 140, yoyo: true, repeat: 3, onComplete: () => p.setPosition(p.x, y) });
  await doTrick(scene, DANCE);
}

export async function doTrick(scene, t) {
  const d = scene.dog; if (!d) return;
  scene.dogBusy = true;
  d.anims.stop(); d.angle = 0; d.setScale(1); d.dir = 'down'; d.setFrame(0);
  const tw = (cfg) => new Promise((res) => scene.tweens.add({ targets: d, ...cfg, onComplete: res }));
  const heart = () => { const h = scene.add.image(d.x, d.y - 10, 'heart').setDepth(40); scene.tweens.add({ targets: h, y: h.y - 10, alpha: 0, duration: 1100, onComplete: () => h.destroy() }); };
  const pop = (txt, col = '#ffd84a') => { const s = scene.add.text(d.x + 5, d.y - 10, txt, { fontFamily: 'VT323', fontSize: '12px', color: col }).setOrigin(0.5).setDepth(40).setResolution(3); scene.tweens.add({ targets: s, y: s.y - 12, alpha: 0, duration: 1000, onComplete: () => s.destroy() }); };
  const y0 = d.y, x0 = d.x;
  const anim = {
    sit: () => tw({ scaleY: 0.85, duration: 180, yoyo: true, hold: 500 }),
    down: () => tw({ scaleY: 0.7, duration: 220, yoyo: true, hold: 800 }),
    paw: async () => { heart(); await tw({ angle: -18, duration: 160, yoyo: true, hold: 400 }); },
    // turns around on the spot: faces down → right → up → left, twice (roll is the one that rotates)
    spin: async () => {
      const hop = tw({ y: y0 - 2, duration: 180, yoyo: true, repeat: 3 });
      for (const f of [0, 6, 9, 3, 0, 6, 9, 3, 0]) { d.setFrame(f); await new Promise((r) => scene.time.delayedCall(85, r)); }
      await hop;
    },
    roll: async () => { await Promise.all([tw({ angle: 360, duration: 700 }), tw({ y: y0 - 4, duration: 350, yoyo: true })]); heart(); },
    dead: () => tw({ angle: 90, duration: 180, yoyo: true, hold: 1300 }),
    jump: () => tw({ y: y0 - 11, duration: 190, yoyo: true, repeat: 1, ease: 'Sine.out' }),
    speak: async () => { sfx('wuf'); pop('!'); await tw({ scaleY: 1.1, duration: 120, yoyo: true }); sfx('wuf'); },
    beg: async () => { heart(); await tw({ scaleY: 1.18, duration: 200, yoyo: true, hold: 700 }); },
    shake: () => tw({ x: x0 + 2, duration: 50, yoyo: true, repeat: 6 }),
    chase: () => tw({ angle: 720, duration: 1000 }),
    bow: () => tw({ angle: 12, scaleY: 0.85, duration: 200, yoyo: true, hold: 600 }),
    star: async () => { pop('★'); await Promise.all([tw({ angle: 360, duration: 700 }), tw({ y: y0 - 8, duration: 350, yoyo: true })]); heart(); pop('★', '#e9e3d0'); },
  };
  sfx('wuf');
  await (anim[t.kind] || anim.sit)();
  d.setPosition(x0, y0); d.angle = 0; d.setScale(1);
  scene.dogBusy = false;
  await ui.say(null, t.line());
}

// the treat: from the fridge at home → to the dog (once per evening)
export async function takeTreat(scene) {
  if (happy()) { await ui.say(null, `${D()} har allerede fået sin godbid i aften. ${D()} kigger alligevel håbefuldt på køleskabslågen.`); return; }
  if (scene.registry.get('treat')) { await ui.say(null, `Du har allerede en godbid i lommen. ${D()} har bestemt også opdaget det.`); return; }
  const c = await ui.choose(null, `Køleskabet: mælk, leverpostej og en pose godbidder til ${D()}. ${D()} har allerede hørt lågen.`, ['Tag en godbid 🦴', 'Luk køleskabet']);
  if (c !== 0) return;
  scene.registry.set('treat', true);
  sfx('click');
  ui.toast(`🦴 Du har en godbid i lommen. Gå hen til ${D()} og tryk E.`, 4500);
}

export async function giveTreat(scene) {
  const d = scene.dog;
  scene.registry.set('treat', false);
  state.treatDay = today(); save();
  if (scene.dogParked) { scene.dogParked = false; scene.dogRoute = null; scene.trail = [{ x: scene.player.x, y: scene.player.y }]; } // jumps out of the basket
  sfx('wuf'); sfx('heart');
  if (d) for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 250, () => { const h = scene.add.image(d.x + (i - 1) * 5, d.y - 10, 'heart').setDepth(40); scene.tweens.add({ targets: h, y: h.y - 12, alpha: 0, duration: 1100, onComplete: () => h.destroy() }); });
  await ui.say(null, `${D()} snupper godbidden så hurtigt, at du næsten ikke ser det. Halen går som en propel – resten af aftenen.`);
}
