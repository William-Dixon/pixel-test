// ✏️ THE PROLOGUE · the player's flat, the morning of 1 December.
// She wakes up, her phone rings: Krogh from Rigspolitiet needs her help with the case.
// When the call is over the scene changes to Polititorvet (main.js listens for 'prolog-done').
// The flat itself (map, furniture, default texts) is `hjem` in content/places.js.
import Phaser from 'phaser';
import { ui } from '../ui.js';
import { state, save } from '../state.js';
import { TS } from '../art.js';
import { sfx } from '../audio.js';

const N = () => state.name || 'kriminalassistent';
const D = () => state.dog?.name || 'hunden';
const Ds = () => { const n = D(); return /[sxz]$/i.test(n) ? `${n}'` : `${n}s`; }; // Danish genitive: Bonnies / Max'
const BOSS = 'Birgitte Krogh';

let ringing = false, answered = false, fx = [];

export function hudText() {
  return '<span class="tag">Prolog</span> · Tirsdag d. 1. december · kl. 06:45';
}

export function onEnter(_area, scene) {
  ringing = false; answered = false; fx = [];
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
  const x = 14 * TS + 8, y = 4 * TS + 6;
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
  ui.toast('📞 Din telefon ringer! Den ligger på køkkenbordet.', 5000);
}

function stopRinging() {
  ringing = false;
  for (const f of fx) f();
  fx = [];
}

export async function interact(id, { scene }) {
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

    case 'basket':
      await ui.say(null, `${Ds()} kurv. Fuld af hundehår og en halvt tygget tennisbold.`);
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
