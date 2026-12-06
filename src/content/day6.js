// DAY 6 · Royal Arena · "Koncerten"
// Tuesday 1 Dec (the evening after Maja vanished) Sofie says she was at a concert here all night.
// That was the evening Maja's laptop disappeared from Mågevej. The player collects five pieces of
// evidence that shows she lied. With all five, Sofie slips into the concert hall (tonight: Blå Time's extra concert).
// First you have to FIND her among 16.000 people (and a handful of look-alikes) – remember her hair and clothes
// from the foyer. Confront her there → her phone rings and she pushes off through the crowd.
// The chase ends at the backstage curtain: Sofie (a well-known producer) slips through, and Jonas the guard blocks you.
// Side quest to get past him: Jonas wants a crew pass. Rune at the sound desk has a spare one – but Asta's in-ear
// monitor just died: follow his cable through the crowd, find the loose plug (it sparks) and plug it back in.
// Backstage, Sofie is stuck at the locked loading dock, on the phone → you overhear her and the day is solved.
// The group in the foyer (Anton, Alberte, Tommy, Ea, Nanni, Pia) and their side quests live in day6friends.js. LEVEL: tail her without being seen
// (hide among the dancers or keep your distance when she looks back; don't lose her), up the stands, along the
// walkway to the backstage curtain – and overhear her call: "Ja, jeg har den. … Ikke før han har betalt."
// Truth (revealed on day 14): Sofie left at 22:48, used her spare key and took the laptop to sell the story.
// Bonus (optional) in the concert hall: the pit guard worked on Tuesday too. Bring him water from the bar and he
// remembers Sofie taking a call during "Nordlys" ("Jeg henter den nu") and pushing her way out. Sets up the journalist (day 14).
import { ui } from '../ui.js';
import { state, flag, setFlag } from '../state.js';
import { TS, PEOPLE, makeFan } from '../art.js';
import { sfx } from '../audio.js';
import * as friends from './day6friends.js';

const N = () => state.name || 'kriminalassistent';
const SOFIE = 'Sofie Dam';
const CAMILLA = 'Camilla (billetkontoret)';
const HASSAN = 'Betjent Hassan';

// Sofie waits in the foyer until you have all five pieces of evidence – then she's in the concert hall
const sofieInHall = () => !state.solved[6] && flag('d6_sofie') && flag('d6_sofie_hall');
export const NPCS = {
  outside: [],
  get inside() {
    const list = [{ id: 'billet', name: CAMILLA, x: 2, y: 3, dir: 'down' }, ...friends.NPCS];
    if (!sofieInHall()) list.push({ id: 'sofie', name: SOFIE, x: 10, y: 5, dir: 'down' });
    return list;
  },
  hall: [], // she's hidden in the crowd instead (hideSofie)
  // after the chase she's backstage, stuck at the locked loading dock, on the phone
  get backstage() { return !state.solved[6] && flag('d6_chased') ? [{ id: 'sofie', name: SOFIE, x: 12, y: 2, dir: 'up' }] : []; },
};

// The five pieces of evidence (key → flag d6_ev_<key>)
export const EVIDENCE = {
  holm: { icon: '🐕', title: 'Fru Holms opkald', text: 'Tirsdag 1. dec kl. 23:35 gøede fru Holms hund: nogen gik op ad trappen til Majas lejlighed på Mågevej. Emil sov hos sin bror. Laptoppen stod der endnu tirsdag eftermiddag.' },
  ticket: { icon: '🎫', title: 'Billetscanning', text: 'Sofie Dam · indgang C · tirsdag 1/12 kl. 19:31.' },
  coat: { icon: '🧥', title: 'Garderobe-log', text: 'Garderobe nr. 418 (Sofie Dam): afleveret kl. 19:36 – hentet kl. 22:48.' },
  setlist: { icon: '🎵', title: 'Sætlisten', text: 'Blå Time, 1/12: … 22:41 "Nordlys" · <s>"Kolde hænder"</s> (aflyst pga. tidsplan) · 22:52 "Vinterbyen" · 23:04 ekstranummer: "Hjem igen". Slut 23:12.' },
  rejsekort: { icon: '💳', title: 'Sofies rejsekort', text: 'Tirsdag 1/12: check ind Ørestad St. kl. 22:53 · check ud Nørrebro St. kl. 23:23 (30 min). Fra Nørrebro St. er der 10 minutters gang til Mågevej.' },
  // bonus: from the pit guard in the concert hall (optional)
  vagt: { icon: '🦺', title: 'Vagten ved scenen', text: 'Jonas, vagt ved hegnet tirsdag: Sofie stod helt fremme. Under "Nordlys" (lige før 22:45) ringede hendes telefon. Hun råbte: "Hvad, i aften? … Okay. Jeg henter den nu." Så masede hun sig ud – længe før ekstranummeret.' },
};
const REQ = ['holm', 'ticket', 'coat', 'setlist', 'rejsekort']; // the five needed before you can confront her
const have = () => REQ.filter((k) => flag('d6_ev_' + k));
const shownEvidence = () => [...REQ, ...(flag('d6_ev_vagt') ? ['vagt'] : [])];
export const ALL_FLAGS = ['d6_sofie', 'd6_billet', 'd6_henrik', 'd6_vagt_ask', 'd6_water', 'd6_sofie_hall', 'd6_chased', 'd6_jonas_block', 'd6_rune_quest', 'd6_cable', 'd6_cable_orange', 'd6_cable_blue', 'd6_cable_white', 'd6_lanyard', ...friends.FLAGS, ...Object.keys(EVIDENCE).map((k) => 'd6_ev_' + k)];

function counter() {
  let el = document.getElementById('d6-counter');
  if (!flag('d6_sofie') || state.solved[6]) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'd6-counter'; el.className = 'search-counter'; document.getElementById('ui').append(el); }
  el.innerHTML = `🗂 Beviser: <b>${have().length} / 5</b>${flag('d6_ev_vagt') ? ' · 🦺 +1 vidne' : ''}`;
}

async function gain(key) {
  if (flag('d6_ev_' + key)) return;
  setFlag('d6_ev_' + key);
  counter();
  const e = EVIDENCE[key];
  await ui.message(`Nyt bevis · ${e.icon} ${e.title}`, e.text, 'Gem');
  // Kasper sends the travel card once the player has started digging
  if (key !== 'rejsekort' && flag('d6_sofie') && have().length >= 3 && !flag('d6_ev_rejsekort')) {
    await ui.talk([
      [null, '📱 En sms fra Kasper:'],
      ['Kasper', '"Jeg fik lov at trække Sofies rejsekort for tirsdag. Det er interessant. Sender det nu."', 'kasper'],
    ]);
    await gain('rejsekort');
  }
  if (key === 'setlist' && flag('d6_sofie')) await ui.say(null, '"Kolde hænder" er streget over: aflyst. Men Sofie sagde, at de sluttede med den – og at hun græd…');
  if (REQ.includes(key) && have().length === 5) ui.toast('Alle fem beviser. Tag en snak med Sofie.', 5000);
}

// The phone call from Hassan when arriving (gives the first piece of evidence)
export function onEnter(area, scene) {
  counter();
  // in the concert hall: Sofie is somewhere in the crowd – find her
  if (area === 'hall' && sofieInHall() && !flag('d6_chased') && scene) {
    hideSofie(scene);
    setTimeout(() => ui.toast('Find Sofie i mængden. Kan du ikke huske, hvordan hun så ud? Tavlen [T] har et billede af hende.', 7000), 900);
  }
  // after the chase: Jonas guards the backstage curtain until you bring him a drumstick
  if (area === 'hall' && scene && flag('d6_chased') && !flag('arena_backstage') && !state.solved[6]) {
    jonasToCurtain(scene);
    if (flag('d6_rune_quest') && !flag('d6_lanyard')) drawCable(scene);
  }
  if (area === 'backstage' && scene && flag('d6_chased') && !state.solved[6]) {
    sceneRef = scene;
    hideAndListen(scene);
  }
  friends.onEnter(area, scene);
  if (area !== 'outside' || state.solved[6] || flag('d6_ev_holm')) return;
  // (waits until no dialogue is open, so the call can't be missed)
  const call = async () => {
    if (flag('d6_ev_holm')) return;
    if (ui.busy || !scene?.player) { setTimeout(call, 800); return; }
    await ui.talk([
      [null, '📱 Din telefon ringer. Betjent Hassan.'],
      [HASSAN, `${N()}? Hassan. Fru Holm fra Mågevej ringede lige. Hun har tænkt over noget.`, 'betjent'],
      [HASSAN, 'Tirsdag aften kl. 23:35 gøede hendes hund. Nogen gik op ad trappen til Majas lejlighed. Hun troede, det var Emil.', 'betjent'],
      [HASSAN, 'Men Emil sov hos sin bror den nat. Og han siger, at laptoppen stod på skrivebordet, da han hentede tøj tirsdag eftermiddag.', 'betjent'],
      [HASSAN, 'Så nogen hentede den tirsdag aften. Og hvem var til koncert tirsdag aften? Sofie Dam.', 'betjent'],
    ]);
    await gain('holm');
  };
  setTimeout(call, 2600);
}

export async function interact(id, api) {
  const solved = !!state.solved[6];
  counter();

  if (id === 'sofie' && api.area !== 'backstage') {
    if (solved) { await ui.say(SOFIE, 'Jeg har ikke mere at sige. Tal med min advokat.', 'sofie'); return true; }
    if (!flag('d6_sofie')) {
      await ui.talk([
        [SOFIE, `${N()}. Jeg tænkte nok, du ville komme. Hassan har fortalt mig om laptoppen.`, 'sofie'],
        [SOFIE, 'Jeg var her til koncert tirsdag. Blå Time. Billetten var købt for flere måneder siden – jeg havde brug for at tænke på noget andet.', 'sofie'],
        [SOFIE, 'Jeg var her hele aftenen. Til allersidste nummer – de sluttede med "Kolde hænder". Jeg græd som et barn.', 'sofie'],
        [SOFIE, 'Det kan alle bekræfte. Spørg bare.', 'sofie'],
      ]);
      setFlag('d6_sofie');
      counter();
      ui.toast('Nyt mål: Find beviser, der kan tjekke Sofies forklaring', 5000);
      if (have().length >= 3 && !flag('d6_ev_rejsekort')) await gain('rejsekort');
      return true;
    }
    if (have().length < 5) {
      await ui.say(SOFIE, 'Er du færdig med at snuse rundt? Billetkontoret er derovre, hvis du ikke tror mig.', 'sofie');
      return true;
    }
    // all five in the foyer: she's had enough and goes into the hall
    if (api.area === 'inside') {
      await ui.talk([
        [SOFIE, 'Er du STADIG her? Jeg har ikke tid til det her.', 'sofie'],
        [SOFIE, 'Jeg går ind og hører koncerten. Det er det eneste, der får mig til at glemme det hele.', 'sofie'],
      ]);
      setFlag('d6_sofie_hall');
      const sc = api.scene, n = sc.npc('sofie');
      if (n) { // she walks (slowly) to the doors at the top of the foyer and disappears into the hall
        sc.interactables.splice(sc.interactables.indexOf(n.it), 1);
        n.mode = null;
        await walk(sc, n, [[10, 3], [9, 3], [9, 2], [9, 1]], 30);
        await new Promise((r) => sc.tweens.add({ targets: n, alpha: 0, duration: 400, onComplete: r }));
        n.setVisible(false); n.body.enable = false;
      }
      await ui.say(null, 'Sofie forsvinder gennem dørene ind til salen. Derinde står 16.000 mennesker. Prøv at huske, hvordan hun ser ud.');
      ui.toast('Følg efter Sofie ind i salen – døren øverst i foyeren.', 5000);
      return true;
    }
    return true;
  }

  // ----- the concert hall: finding Sofie in the crowd -----
  if (id.startsWith('sofie_decoy_')) {
    const d = LOOKALIKES[+id.slice(12)];
    await ui.talk([
      ['Koncertgæst', d.says],
      [null, `Det er ikke Sofie. ${d.wrong}`],
    ]);
    return true;
  }
  if (id === 'sofie_crowd') {
    const scene = api.scene, it = scene.interactables.find((x) => x.id === 'sofie_crowd'), sp = it.sprite;
    // she becomes a person again (not a dancer) for the chase
    const tx = Math.floor(sp.x / TS), ty = Math.floor(sp.y / TS);
    scene.tweens.killTweensOf(sp); sp.destroy();
    scene.interactables.splice(scene.interactables.indexOf(it), 1);
    scene.addNpc('sofie', tx, ty, 'up', 'sofie', SOFIE);
    scene.faceNpc(scene.npc('sofie'));
    sfx('clue');
    await ui.say(null, 'Lyst hår, sort tøj, rødt tørklæde. Der er hun.');
    // lay it all out → her phone rings → she runs
    await ui.talk([
      [null, 'Du stiller dig ved siden af hende. Hun lader, som om hun ikke ser dig.'],
      [null, 'Du siger det lavt: Frakken blev hentet 22:48. Rejsekortet: Nørrebro St. 23:23, ti minutter fra Mågevej. Kl. 23:35 gik nogen op ad Majas trappe. Og "Kolde hænder" blev aflyst – du hørte den aldrig.'],
      [SOFIE, '…Du har gravet.', 'sofie'],
      [null, '📱 Hendes telefon summer. Hun kigger på skærmen og bliver bleg.'],
      [SOFIE, 'Jeg… skal lige tage den. Bliv her.', 'sofie'],
      [null, 'Hun maser sig ind i mængden, før du når at svare.'],
    ]);
    sceneRef = api.scene;
    const ok = await chase(api.scene);
    if (ok) {
      setFlag('d6_chased');
      await ui.talk([
        [null, 'Sofie smutter ind bag det sorte forhæng ved siden af scenen. Vagten ved graven træder et skridt til siden og stiller sig foran det.'],
        [null, 'Hun er en kendt producer. Han kender hende. Dig kender han ikke.'],
      ]);
      jonasToCurtain(api.scene);
      ui.toast('Sofie er backstage. Snak med vagten ved forhænget.', 5000);
    }
    return true;
  }

  // ----- backstage: sneak up and hide behind the boxes (hideAndListen) – talking to her would give you away -----
  if (id === 'sofie' && api.area === 'backstage') {
    await ui.say(null, 'Hvis du går hen til hende nu, lægger hun på. Gem dig bag kasserne tæt på hende og lyt.');
    return true;
  }
  if (id === 'cases' && api.area === 'backstage' && flag('d6_chased') && !solved) {
    if (!api.scene.listenSpot?.()) {
      await ui.say(null, 'Du dukker dig bag kasserne. Herfra kan du ikke høre, hvad hun siger. Du skal tættere på – kasserne lige bag hende.');
      return true;
    }
    api.scene.hideStop?.();
    const sb = api.scene.sofieBack; if (sb) { sb.anims.stop(); sb.setFrame(9); }
    await ui.say(null, 'Du kryber i skjul bag flightcasene, en meter fra hende. Du holder vejret.');
    sceneRef = api.scene;
    await api.startLevel(); // solves the day (afterSolve: what you overhear)
    return true;
  }

  if (await friends.interact(id, api)) return true;

  if (id === 'billet') {
    if (solved) { await ui.say(CAMILLA, 'Held og lykke. Og husk: billetten gælder kun én gang.', 'billet'); return true; }
    if (!flag('d6_billet')) {
      await ui.talk([
        [CAMILLA, 'Camilla, billetkontoret. Politiet? Spændende! Normalt er det mest folk, der har glemt deres hue.', 'billet'],
        [CAMILLA, 'Alle billetter bliver scannet ved indgangen. Og garderoben registrerer, når man afleverer og henter sin frakke. Så kan vi finde glemte ting.', 'billet'],
        [CAMILLA, 'Sofie Dam, tirsdag? Et øjeblik...', 'billet'],
      ]);
      setFlag('d6_billet');
      await gain('ticket');
      await gain('coat');
    } else if (!flag('d6_ev_setlist')) {
      await ui.say(CAMILLA, 'Sætlisten? Den hænger ved merch-boden. Bandet signerede den bagefter.', 'billet');
    } else {
      await ui.say(CAMILLA, 'Mange af vagterne fra tirsdag arbejder også i aften – inde i salen. Hvis nogen så noget, er det dem ved scenen.', 'billet');
    }
    return true;
  }

  const JONAS = 'Jonas (vagt ved graven)';
  // ----- after the chase: Jonas guards the backstage curtain -----
  if ((id === 'pitvagt' || id === 'backstage') && !solved && flag('d6_chased') && !flag('arena_backstage')) {
    if (flag('d6_lanyard')) {
      await ui.talk([
        [null, 'Du holder crew-passet op: "BLÅ TIME · ALL ACCESS".'],
        [JONAS, 'Det er Runes ekstra pas. Han låner det aldrig ud. Til nogen.', 'pitvagt'],
        [JONAS, '…Okay. Hvis Rune stoler på dig, så gør jeg også. Gå bare.', 'pitvagt'],
        [null, 'Han træder til side og holder forhænget for dig.'],
      ]);
      setFlag('arena_backstage');
      const j = api.scene.npc('pitvagt');
      if (j) { api.scene.interactables.splice(api.scene.interactables.indexOf(j.it), 1); j.body.enable = false; api.scene.tweens.add({ targets: j, alpha: 0, duration: 500, onComplete: () => j.setVisible(false) }); }
      ui.toast('Backstage er åben. Gå ind ad forhænget.', 4000);
    } else if (!flag('d6_jonas_block')) {
      await ui.talk([
        [JONAS, 'Hov! Ingen adgang. Backstage er kun for crew.', 'pitvagt'],
        [null, 'Du siger, at Sofie Dam lige gik derind.'],
        [JONAS, 'Sofie Dam er producer. Hun har været med bandet i årevis. Og du er politi uden en kendelse.', 'pitvagt'],
        [JONAS, 'Intet crew-pas, ingen adgang. Sådan er reglerne. Selv Rune ved lydpulten skal vise sit pas.', 'pitvagt'],
      ]);
      setFlag('d6_jonas_block');
      ui.toast('Du skal bruge et crew-pas. Måske kan Rune ved lydpulten hjælpe?', 6000);
    } else {
      await ui.say(JONAS, 'Crew-pas, tak. Ellers ingenting.', 'pitvagt');
    }
    return true;
  }

  // ----- Rune at the sound desk: the loose cable → his spare crew pass -----
  const RUNE = 'Rune (lydmand)';
  if (id === 'lydmand' && !solved && flag('d6_jonas_block') && !flag('d6_lanyard')) {
    if (!flag('d6_rune_quest')) {
      await ui.talk([
        [RUNE, '(råber over musikken) Ikke nu! Astas in-ear er død! Og lyset på højre tribune! Og storskærmen blinker!', 'lydmand'],
        [RUNE, 'Nogen har sparket alle mine kabler løs ude i mængden. Og jeg kan ikke forlade pulten midt i et nummer!', 'lydmand'],
        [null, 'Du spørger, om han har et crew-pas, du kan låne.'],
        [RUNE, 'Et pas? Sæt de tre kabler sammen igen, så kan du få hvad som helst!', 'lydmand'],
        [RUNE, 'Orange er Astas in-ear. Blåt er lyset. Hvidt er storskærmen. De ligger hulter til bulter derude – følg dem fra pulten.', 'lydmand'],
      ]);
      setFlag('d6_rune_quest');
      drawCable(api.scene);
      ui.toast('Sæt alle tre kabler sammen: orange, blå og hvid. Følg dem fra lydpulten (zoom ud med Z) – der, hvor det gnister, er stikket gået løs.', 7000);
    } else if (!flag('d6_cable')) {
      const left = CABLES.filter((c) => !cableFixed(c)).map((c) => ({ orange: 'det orange', blue: 'det blå', white: 'det hvide' })[c.id]);
      await ui.say(RUNE, `Mangler stadig ${left.join(' og ')}! Følg ${left.length > 1 ? 'dem' : 'det'} fra pulten – der, hvor det gnister.`, 'lydmand');
    } else {
      await ui.talk([
        [RUNE, 'Lyd, lys og storskærm – det hele virker igen! Du har lige reddet koncerten!', 'lydmand'],
        [RUNE, 'Her. Mit ekstra pas. Giv det tilbage bagefter, ellers slår min chef mig ihjel.', 'lydmand'],
        [null, '🎫 Du får et crew-pas: "BLÅ TIME · ALL ACCESS".'],
      ]);
      setFlag('d6_lanyard');
      sfx('clue');
      api.scene.cable?.destroy();
      ui.toast('Vis crew-passet til vagten ved forhænget.', 5000);
    }
    return true;
  }
  if (id.startsWith('cable_gap_')) {
    const c = CABLES.find((x) => `cable_gap_${x.id}` === id);
    if (!c || cableFixed(c)) return true;
    await ui.say(null, `To stik ligger en halv meter fra hinanden og gnister – kablet til ${c.name}. Du sætter dem sammen. <i>Klik.</i>`);
    sfx('click');
    setFlag('d6_cable_' + c.id);
    drawCable(api.scene);
    if (cablesLeft() === 0) { setFlag('d6_cable'); ui.toast('Alle tre kabler sidder i igen. Tilbage til Rune ved lydpulten.', 5000); }
    else ui.toast(`🔌 ${3 - cablesLeft()} af 3 kabler. ${cablesLeft() === 1 ? 'Ét' : 'To'} tilbage.`, 3500);
    return true;
  }

  // ----- the concert hall: the pit guard (bonus witness) -----
  if ((id === 'pitvagt' || id === 'gate') && !solved && flag('d6_sofie') && !flag('d6_ev_vagt')) {
    if (!flag('d6_vagt_ask')) {
      await ui.talk([
        [JONAS, 'Ingen adgang til graven. … Politi? Okay. Hvad vil du?', 'pitvagt'],
        [null, 'Du spørger, om han arbejdede tirsdag, da Blå Time spillede.'],
        [JONAS, 'Tirsdag, og nu igen til ekstrakoncerten. Samme band, samme hegn. Fem timer med ryggen til musikken.', 'pitvagt'],
        [JONAS, 'Og jeg har ikke fået vand siden kl. 18. Min hjerne er tør som sand. Skaf mig en vand, så skal jeg prøve at huske.', 'pitvagt'],
      ]);
      setFlag('d6_vagt_ask');
      ui.toast('Skaf en flaske vand til vagten · baren er bagest i salen', 5000);
    } else if (!flag('d6_water')) {
      await ui.say(JONAS, 'Vand. Baren er bagest i salen. Jeg kan ikke forlade min post.', 'pitvagt');
    } else {
      await ui.talk([
        [null, 'Du giver ham vandflasken. Han drikker halvdelen i én slurk.'],
        [JONAS, 'Ahh. Tak. Okay. Tirsdag.', 'pitvagt'],
        [null, 'Du viser ham et billede af Sofie Dam på din telefon.'],
        [JONAS, 'Hende! Ja. Hun stod helt oppe ved hegnet, lige her. Hun så ked ud af det.', 'pitvagt'],
        [JONAS, 'Så under "Nordlys" – lige før kvart i elleve – ringede hendes telefon. Hun holdt en hånd for det andet øre og råbte:', 'pitvagt'],
        [JONAS, '"Hvad, i aften? … Okay. Okay! Jeg henter den nu."', 'pitvagt'],
        [JONAS, 'Så masede hun sig ud bagud. Længe før ekstranummeret. Det lagde jeg mærke til – hun havde jo den bedste plads i hele salen.', 'pitvagt'],
      ]);
      await gain('vagt');
    }
    return true;
  }
  if (id === 'bartender' && !solved && flag('d6_vagt_ask') && !flag('d6_water')) {
    await ui.talk([
      ['Bartender', 'Vand til vagten ved graven? Stakkels Jonas. Han har stået der siden kl. 18.', 'bartender'],
      ['Bartender', 'Den er gratis. Sig til ham, at han skylder mig en dans.', 'bartender'],
    ]);
    setFlag('d6_water');
    ui.toast('🥤 Du har en flaske vand til vagten', 3500);
    return true;
  }

  if (id === 'merch') {
    if (!flag('d6_ev_setlist') && !solved) {
      await ui.say(null, 'Ved siden af T-shirtsene hænger den signerede sætliste fra tirsdagens koncert. En af sangene er streget over.');
      await gain('setlist');
      return true;
    }
    return false;
  }
  return false;
}

// walk an NPC along a list of tiles at a given speed (px/s)
function walk(scene, n, path, speed) {
  return new Promise((resolve) => {
    const pts = path.map(([x, y]) => ({ x: x * TS + 8, y: y * TS + 8 }));
    const end = () => { scene.events.off('update', step); scene.events.off('shutdown', end); resolve(); };
    const step = () => { if (!pts.length || !n.active) { n.anims?.stop(); end(); return; } if (scene.npcStep(n, pts[0], speed)) pts.shift(); };
    scene.events.on('update', step);
    scene.events.once('shutdown', end); // she left the foyer with you (scene change): just stop
  });
}

// ---------- after the chase ----------
// Jonas leaves the pit and guards the backstage curtain
function jonasToCurtain(scene) {
  const j = scene.npc('pitvagt');
  if (j) scene.npcPlace('pitvagt', 36, 12, 'down');
}
// ✏️ Rune's cables: three leave the sound desk and cross each other on the way (tiles), and someone has kicked ALL
// of them loose: ORANGE = Asta's in-ear, BLUE = the lights up in the stand, WHITE = the big screen. Each has one
// sparking gap on one of its `gapSegs` (a new spot each visit). Fix all three. Zooming out (Z) helps.
const CABLES = [
  { id: 'orange', name: 'Astas in-ear', color: 0xe07a2a, gapSegs: [4, 5, 6, 7, 8],
    pts: [[21, 18.7], [21, 16], [14, 16], [14, 21.5], [9, 21.5], [9, 14], [16, 13.6], [24, 13.6], [28, 15.2], [33, 13.4], [33.6, 12.7]] },
  { id: 'blue', name: 'lyset på tribunen', color: 0x4f8fff, gapSegs: [2, 3, 7],
    pts: [[23, 18.7], [23, 15], [31, 15], [31, 22], [36.5, 22], [36.5, 21], [41.5, 21], [42, 21], [42, 16.5]] },
  { id: 'white', name: 'storskærmen', color: 0xe9ecef, gapSegs: [2, 3, 4],
    pts: [[20, 20.4], [17, 22.6], [10.5, 22.6], [10.5, 18], [17.5, 18], [17.5, 13.5], [19.5, 12.8]] },
];
const cableFixed = (c) => flag('d6_cable_' + c.id);
const cablesLeft = () => CABLES.filter((c) => !cableFixed(c)).length;
function drawCable(scene) {
  scene.cable?.destroy();
  if (!scene.cableGaps) scene.cableGaps = Object.fromEntries(CABLES.map((c) => [c.id, c.gapSegs[Math.floor(Math.random() * c.gapSegs.length)]]));
  const objs = [];
  for (let k = scene.interactables.length - 1; k >= 0; k--) if (scene.interactables[k].id.startsWith('cable_gap_')) scene.interactables.splice(k, 1);
  for (const c of CABLES) {
    const P = c.pts.map(([x, y]) => [x * TS, y * TS]);
    const gapSeg = cableFixed(c) ? -1 : scene.cableGaps[c.id];
    const line = scene.add.graphics().setDepth(9);
    line.lineStyle(2, c.color, 1);
    line.beginPath(); line.moveTo(P[0][0], P[0][1]);
    for (let k = 1; k < P.length; k++) {
      const [ax, ay] = P[k - 1], [bx, by] = P[k];
      if (k - 1 === gapSeg) { // break the line in the middle of this segment: a loose plug
        const gx = (ax + bx) / 2, gy = (ay + by) / 2, len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
        line.lineTo(gx - ux * 5, gy - uy * 5); line.strokePath(); line.beginPath(); line.moveTo(gx + ux * 5, gy + uy * 5);
        const spark = scene.addGlow(gx, gy, 0.5, 0.8, 0x9fd8ff).setDepth(22);
        scene.tweens.add({ targets: spark, alpha: 0.1, duration: 90, yoyo: true, repeat: -1, repeatDelay: 300 + Math.random() * 400 });
        objs.push(spark);
        scene.interactables.push({ id: `cable_gap_${c.id}`, x: gx, y: gy, label: 'Løst kabel' });
      }
      line.lineTo(bx, by);
    }
    line.strokePath();
    objs.push(line);
  }
  scene.cable = { destroy: () => objs.forEach((o) => o.destroy()) };
  scene.events.once('shutdown', () => { scene.cable = null; scene.cableGaps = null; });
}

// ---------- backstage: hide behind the boxes and listen ----------
// Sofie stands at the locked loading dock on the phone, with her back to you. Now and then she glances over her
// shoulder (a "?" first). Get to the boxes right behind her (✏️ LISTEN tiles) without being seen and press E to hide
// behind them. Standing right behind any box (the box between you and her) keeps you hidden on the way.
const LISTEN = [[10, 5], [11, 5], [12, 5]];
function hideAndListen(scene) {
  const s = scene.npc('sofie'), p = scene.player;
  if (!s) return;
  scene.interactables.splice(scene.interactables.indexOf(s.it), 1); // no walking up and pressing E
  const box = (tx, ty) => scene.area.rows[ty]?.[tx] === 'B';
  const tile = () => [Math.floor(p.x / TS), Math.floor((p.y + 5) / TS)];
  const hidden = () => { const [tx, ty] = tile(); return box(tx, ty - 1); };
  const q = scene.add.text(0, 0, '?', { fontFamily: 'monospace', fontSize: '12px', color: '#ffd84a', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(30).setVisible(false);
  const eye = scene.add.image(s.x, s.y - 16, 'mark').setDepth(30).setVisible(false);
  let mode = 'phone', until = scene.time.now + 3500, done = false;
  const face = (f) => { s.anims.stop(); s.setFrame(f); };
  face(9);
  const stop = () => { if (done) return; done = true; scene.events.off('update', tick); q.destroy(); eye.destroy(); };
  async function tick(now) {
    if (done || ui.busy) return;
    if (mode === 'phone' && now > until) { mode = 'warn'; until = now + 750; }
    else if (mode === 'warn') { q.setPosition(s.x, s.y - 14).setVisible(true); if (now > until) { mode = 'look'; until = now + 1600; q.setVisible(false); face(0); } }
    else if (mode === 'look') {
      eye.setVisible(true);
      const d = Math.hypot(p.x - s.x, p.y - s.y) / TS;
      if (d < 9 && !hidden()) {
        mode = 'caught'; eye.setVisible(false); sfx('wrong');
        await ui.message('Sofie så dig!', 'Hun kigger over skulderen, får øje på dig og vender sig hurtigt mod porten igen. Du trækker dig tilbage til døren. Prøv igen: flyt dig, mens hun vender ryggen til, og stå bag en kasse, når et <b>?</b> dukker op.', 'Prøv igen');
        p.body.reset(15 * TS + 8, 7 * TS + 8); face(9); mode = 'phone'; until = scene.time.now + 3000;
        return;
      }
      if (now > until) { mode = 'phone'; eye.setVisible(false); face(9); until = now + 2600 + Math.random() * 2400; }
    }
  }
  scene.hideStop = stop; scene.sofieBack = s;
  scene.listenSpot = () => { const [tx, ty] = tile(); return LISTEN.some(([x, y]) => x === tx && y === ty); };
  scene.hideState = () => ({ mode, until, done, hidden: hidden(), tile: tile() }); // (for testing)
  scene.events.on('update', tick);
  scene.events.once('shutdown', stop);
  setTimeout(() => ui.toast('Sofie står ved den låste port og taler i telefon. Snig dig hen til kasserne lige bag hende og tryk E for at gemme dig – uden at hun ser dig.', 7000), 700);
}

// ---------- finding Sofie in the crowd (before the chase) ----------
// ✏️ Sofie: long blond hair, black jacket, red scarf (PEOPLE.sofie in art.js). Each look-alike gets ONE thing wrong.
const LOOKALIKES = [
  { pal: { accent: '#4a7ac9' }, says: '(råber) Hva? Nej, jeg hedder Line!', wrong: 'Tørklædet er blåt.' },
  { pal: { top: '#8c919c', topDark: '#6a6f7a' }, says: '(synger med) …gennem vinterbyen… Hva? Nej!', wrong: 'Hun har en grå jakke på.' },
  { pal: { hair: '#a8462a' }, says: '(griner) Sofie? Jeg hedder Signe. Men fedt navn!', wrong: 'Hendes hår er rødt.' },
  { pal: { long: false }, says: '(råber) Du må have forvekslet mig!', wrong: 'Hun har kort hår.' },
  { pal: { accent: undefined }, says: '(danser videre) Nope, ikke mig!', wrong: 'Hun har ikke noget tørklæde.' },
];
// put Sofie and the look-alikes in the crowd: they take the place of some of the dancers (new spots every visit)
function hideSofie(scene) {
  makeFan(scene, 'sofie_fan', PEOPLE.sofie);
  LOOKALIKES.forEach((l, i) => makeFan(scene, `sofie_like${i}`, { ...PEOPLE.sofie, ...l.pal }));
  const busy = scene.interactables.map((it) => [it.x, it.y]);
  const pool = (scene.dancers || []).filter((d) => {
    const tx = d.x / TS, ty = d.y / TS;
    return d.kind !== 'chat' && tx > 8 && tx < 35 && ty > 13.5 && ty < 23.5 && !busy.some(([x, y]) => Math.hypot(x - d.x, y - d.y) < 24);
  });
  for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
  // ✏️ Sofie herself always stands somewhere in the front right of the crowd
  const front = pool.filter((d) => d.x / TS >= 27 && d.y / TS <= 17.5);
  const picked = [front[0] || pool[0]].filter(Boolean);
  for (const d of pool) { if (picked.length && !picked.includes(d) && picked.every((o) => Math.hypot(o.x - d.x, o.y - d.y) > 56)) picked.push(d); if (picked.length === LOOKALIKES.length + 1) break; }
  picked.forEach((d, k) => {
    const sofie = k === 0;
    d.setTexture(sofie ? 'sofie_fan' : `sofie_like${k - 1}`, d.kind === 'arms' ? 12 : 9);
    scene.interactables.push({ id: sofie ? 'sofie_crowd' : `sofie_decoy_${k - 1}`, x: d.x, y: d.y, label: 'Koncertgæst', sprite: d });
  });
}

// ---------- LEVEL 6: tail Sofie through the concert ----------
// ✏️ her route (tiles in the hall): into the crowd, up the left-hand stairs and along the left walkway, back down,
// across the whole floor, up and along the right-hand stand, back down, and through the backstage curtain by the stage.
// look: she stops and looks back here · cp: a checkpoint (after a mistake you start again from the last one)
// crowd: on the way to the next point she may also look back at random
let sceneRef = null;
const ROUTE = [
  { x: 19, y: 14, cp: true, crowd: true }, // 0
  { x: 14, y: 15, crowd: true },
  { x: 10, y: 16, look: true, crowd: true },
  { x: 8, y: 15 },
  { x: 1, y: 15, cp: true }, // 4: up the left stairs, onto the walkway
  { x: 1, y: 21, look: true },
  { x: 7, y: 21, crowd: true }, // back down to the floor
  { x: 13, y: 22, look: true, crowd: true },
  { x: 16, y: 17, crowd: true }, // across the floor above the sound desk (there's crowd to hide in)
  { x: 25, y: 15, crowd: true },
  { x: 29, y: 19, look: true, crowd: true },
  { x: 33, y: 16, crowd: true },
  { x: 35, y: 19, look: true, crowd: true, cp: true }, // 12
  { x: 35, y: 21 },
  { x: 37, y: 21 },
  { x: 42, y: 21, cp: true }, // 15: up the right stairs
  { x: 42, y: 15, look: true }, // along the walkway
  { x: 36, y: 15 }, // down the other stairs
  { x: 36, y: 12 }, // the backstage curtain, right of the stage
];
const PLAYER_AT_CP = { 0: { x: 15, y: 19 }, 4: { x: 10, y: 18 }, 12: { x: 30, y: 21 }, 15: { x: 42, y: 25 } }; // where you start again after a mistake
const SEE = 7; // she sees you closer than this (tiles) – unless you're hidden in the crowd
const LOSE = 11; // further away than this (tiles) for 2.5 s and you've lost her
const SPEED = 34; // px/s (you walk 75)

// The day's "level" is the chase you already did in the hall: by the time you reach Sofie backstage it's solved.
export async function level() { return true; }

// the chase: resolves true when she reaches the backstage curtain (and you didn't lose her)
function chase(scene) {
  return new Promise((resolve) => {
    const s = scene.sofieSprite = scene.npc('sofie') || scene.sofieSprite, p = scene.player;
    if (!s || !s.active) { resolve(false); return; }
    const DIRS = ['down', 'left', 'right', 'up'];
    const face = (dx, dy) => { const d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); s.anims.stop(); s.setFrame(DIRS.indexOf(d) * 3); };
    const pos = (w) => ({ x: w.x * TS + 8, y: w.y * TS + 8 });
    const dist = () => Math.hypot(p.x - s.x, p.y - s.y) / TS;
    const inCrowd = () => (scene.dancers || []).filter((d) => Math.hypot(d.x - p.x, d.y - (p.y + 2)) < 20).length >= 2; // in among the dancers
    // the seated fans in the stands block her view: is there a seat (Z) on the line between her and you?
    const behindStands = () => {
      for (let k = 2; k <= 10; k++) {
        const t = k / 12, x = s.x + (p.x - s.x) * t, y = s.y + (p.y - s.y) * t;
        if (scene.area.rows[Math.floor(y / TS)]?.[Math.floor(x / TS)] === 'Z') return true;
      }
      return false;
    };
    const hidden = () => inCrowd() || behindStands();
    let i = 0, cp = 0, mode = 'walk', until = 0, lookAt = 0, lostMs = 0, done = false, grace = 0;
    s.it && scene.interactables.includes(s.it) && scene.interactables.splice(scene.interactables.indexOf(s.it), 1); // no talking to her now

    // HUD: distance bar + hidden/visible
    const hud = document.createElement('div'); hud.id = 'd6-tail'; hud.className = 'tail-hud'; document.getElementById('ui').append(hud);
    const q = scene.add.text(0, 0, '?', { fontFamily: 'monospace', fontSize: '12px', color: '#ffd84a', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(30).setVisible(false);
    const eye = scene.add.image(0, 0, 'mark').setDepth(30).setVisible(false);
    const cone = scene.add.graphics().setDepth(22);
    // markers, so you can find her (and yourself) in 16.000 people
    const arrow = scene.add.text(0, 0, '▼', { fontFamily: 'monospace', fontSize: '10px', color: '#f2c76b', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(30);
    const ring = scene.addGlow(s.x, s.y + 6, 0.55, 0.6, 0xf2c76b);
    const me = scene.addGlow(p.x, p.y + 6, 0.5, 0.45, 0x7dd0ff);
    let hudT = 0;
    const drawHud = (now) => {
      if (now - hudT < 120) return; hudT = now;
      const d = dist(), hid = hidden();
      const blocks = Math.max(0, Math.min(12, Math.round(d)));
      let st, cls;
      if (d > LOSE - 2) { cls = 'far'; st = '⚠ Du er ved at miste hende'; }
      else if (d < SEE) { cls = hid ? 'ok' : 'bad'; st = hid ? '🙈 Skjult' : '👀 Synlig – hold afstand, gå ind i mængden eller hold tribunen mellem jer'; }
      else { cls = 'ok'; st = '✓ God afstand'; }
      const bar = [...Array(12)].map((_, k) => `<i class="${k < blocks ? cls : ''}"></i>`).join('');
      st = `<span class="${cls}">${st}</span>`;
      hud.innerHTML = `<b>🕵 Skyg Sofie</b> <span class="tail-bar">${bar}</span> ${st}`;
    };

    const finish = (ok) => {
      if (done) return; done = true;
      scene.events.off('update', tick);
      hud.remove(); q.destroy(); eye.destroy(); cone.destroy(); arrow.destroy(); ring.destroy(); me.destroy();
      resolve(ok);
    };
    const reset = () => {
      const w = ROUTE[cp], at = PLAYER_AT_CP[cp];
      s.body.reset(pos(w).x, pos(w).y); face(0, -1);
      p.body.reset(at.x * TS + 8, at.y * TS + 8);
      i = cp + 1; mode = 'walk'; lostMs = 0; grace = scene.time.now + 1500; lookAt = scene.time.now + 4000 + Math.random() * 3000;
      cone.clear(); q.setVisible(false); eye.setVisible(false);
    };
    const fail = async (title, text) => {
      mode = 'fail'; cone.clear(); q.setVisible(false); eye.setVisible(false); s.anims.stop();
      sfx('wrong');
      await ui.message(title, text, 'Prøv igen');
      reset();
    };
    const startLook = (now) => { mode = 'warn'; until = now + 750; s.anims.stop(); face(0, -1); };

    function tick(now, delta) {
      if (done) return;
      arrow.setPosition(s.x, s.y - 15 + Math.sin(now / 150) * 1.5).setVisible(mode !== 'warn' && mode !== 'look');
      ring.setPosition(s.x, s.y + 6); me.setPosition(p.x, p.y + 6);
      if (mode === 'fail' || ui.busy) return;
      drawHud(now);
      const d = dist();
      // too far for too long: lost her
      if (mode !== 'escape') {
        lostMs = d > LOSE ? lostMs + delta : 0;
        if (lostMs > 2500) { fail('Du mistede hende', 'Sofie forsvandt i mængden. Du skal holde dig tættere på – men ikke for tæt.'); return; }
        if (d < 1.6 && now > grace) { fail('For tæt på!', 'Du gik lige ind i ryggen på hende. Sofie drejer rundt, ser dig – og lader som ingenting. Hold mere afstand.'); return; }
      }
      if (mode === 'walk') {
        const w = ROUTE[i];
        if (scene.npcStep(s, pos(w), SPEED)) {
          s.it && (s.it.x = s.x, s.it.y = s.y);
          if (w.cp) cp = i;
          if (i === ROUTE.length - 1) { mode = 'escape'; return; } // she slips through the curtain
          i++;
          if (w.look) { startLook(now); return; }
        } else if (i > 0 && ROUTE[i - 1].crowd && now > lookAt && now > grace) { startLook(now); return; }
      } else if (mode === 'warn') {
        q.setPosition(s.x, s.y - 14).setVisible(true);
        if (now > until) { mode = 'look'; until = now + 1700; q.setVisible(false); face(p.x - s.x, p.y - s.y); }
      } else if (mode === 'look') {
        eye.setPosition(s.x, s.y - 16).setVisible(true);
        // her line of sight, towards you
        const a = Math.atan2(p.y - s.y, p.x - s.x);
        cone.clear(); cone.fillStyle(0xff4040, 0.16); cone.slice(s.x, s.y, SEE * TS, a - 0.5, a + 0.5, false); cone.fillPath();
        if (d < SEE && !hidden()) { fail('Sofie så dig!', 'Hun vendte sig om og fik øje på dig. Næste gang: stå midt mellem de dansende, eller hold dig langt nok væk, når hun stopper og kigger sig tilbage (<b>?</b>).'); return; }
        if (now > until) { mode = 'walk'; eye.setVisible(false); cone.clear(); lookAt = now + 4500 + Math.random() * 3500; }
      } else if (mode === 'escape') {
        if (scene.npcStep(s, { x: 36 * TS + 8, y: 11 * TS + 4 }, SPEED)) { s.setVisible(false); s.body.enable = false; finish(true); }
      }
    }
    scene.events.on('update', tick);
    scene.events.once('shutdown', () => finish(false)); // she walked out of the hall: try again later

    (async () => {
      await ui.message('Skyg Sofie', `<p>Sofie maser sig gennem mængden med telefonen i hånden. Følg efter hende – men lad hende ikke se dig.</p>
        <ul><li>Når hun stopper og et <b>?</b> dukker op, vender hun sig om. Så skal du stå <b>skjult i mængden</b> (helt inde mellem de dansende), have <b>tribunen med publikum mellem jer</b>, eller være <b>langt væk</b>.</li>
        <li>Går du <b>for tæt på</b>, ser hun dig. Kommer du <b>for langt væk</b>, mister du hende.</li>
        <li>Bjælken øverst viser afstanden.</li></ul>`, 'Følg efter hende');
      sfx('ring'); // she walks off from where you found her
      grace = scene.time.now + 2500; lookAt = scene.time.now + 6000;
    })();
  });
}

export function recapHtml() {
  return `<ul class="recap-list one">${shownEvidence().map((k) => EVIDENCE[k]).map((e) => `<li>${e.icon} <b>${e.title}:</b> ${e.text}</li>`).join('')}</ul>`;
}

export const CLUE = {
  day: 6,
  title: 'Koncerten',
  text: 'Tirsdag 1/12 forlod Sofie Royal Arena kl. 22:48 – ikke til sidst, som hun påstod. Hun tog metroen fra Ørestad (22:53) til Nørrebro St. (23:23), 10 minutters gang fra Mågevej. Kl. 23:35 gik nogen op ad trappen til Majas lejlighed. Sofie har en reservenøgle. Laptoppen er væk. I aften hørte du hende i telefonen bag scenen: "Ja, jeg har den. … Ikke før han har betalt."',
};

export async function afterSolve() {
  counter();
  await ui.talk([
    [null, 'Hun aner ikke, at du er der.'],
    [SOFIE, '(lavt, i telefonen) Ikke her. Der er politi i salen. Og porten er låst.', 'sofie'],
    [SOFIE, '… Ja. Ja, jeg har den. Den ligger et sikkert sted.', 'sofie'],
    [SOFIE, '… Nej. Ikke før han har betalt. Og ikke før vi ved, hvad der er sket med hende.', 'sofie'],
    [SOFIE, '… Jeg ringer i morgen.', 'sofie'],
    [null, 'Hun lægger på. Du rejser dig op bag kasserne.'],
  ]);
  // she turns around and looks straight at you
  const sb = sceneRef?.sofieBack, pl = sceneRef?.player;
  if (sb && pl) {
    const dx = pl.x - sb.x, dy = pl.y - sb.y;
    sb.anims.stop(); sb.setFrame((Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0)) * 3);
    const m = sceneRef.add.image(sb.x, sb.y - 16, 'mark').setDepth(30);
    sceneRef.tweens.add({ targets: m, y: m.y - 4, duration: 300, yoyo: true, repeat: 2, onComplete: () => m.destroy() });
    sfx('hear');
    await new Promise((r) => setTimeout(r, 900));
  }
  await ui.talk([
    [null, 'Hun vender sig om – og ser dig.'],
    [SOFIE, '…Hvor længe har du stået der?', 'sofie'],
    [null, 'Længe nok.'],
    [SOFIE, 'Okay. Okay! Jeg gik tidligt tirsdag. Jeg var ikke til "Kolde hænder". Den blev aldrig spillet.', 'sofie'],
    [SOFIE, 'Jeg har en reservenøgle. Maja gav mig den for to år siden, da jeg passede hendes kat.', 'sofie'],
    [SOFIE, 'Men det betyder ikke, at jeg har gjort hende noget! Jeg var på taget, da hun forsvandt. Det ved du godt.', 'sofie'],
    [SOFIE, 'Jeg siger ikke mere uden en advokat.', 'sofie'],
    [null, 'Hun skubber sig forbi dig og går mod døren ud til salen. Hun kigger ikke tilbage.'],
  ]);
  // she walks out of backstage (around the boxes to the door), then she's gone
  const gone = sceneRef?.sofieBack || sceneRef?.npc('sofie') || sceneRef?.sofieSprite;
  if (gone && sceneRef?.sys.isActive()) {
    gone.mode = null;
    await walk(sceneRef, gone, [[14, 2], [14, 7], [15, 7], [15, 8]], 42);
    await new Promise((r) => sceneRef.tweens.add({ targets: gone, alpha: 0, duration: 400, onComplete: r }));
  }
  if (gone) { gone.setVisible(false); if (gone.body) gone.body.enable = false; }
  if (flag('d6_ev_vagt')) await ui.say(null, 'Tirsdag ringede nogen til hende midt i koncerten: "Jeg henter den nu." I aften igen: "Ikke før han har betalt." Hvem er "han"?');
  else await ui.say(null, '"Ja, jeg har den. … Ikke før han har betalt." Hvem er "han"?');
}

export async function afterBag() {
  setFlag('d6_henrik');
  await ui.talk([
    [null, '📱 En sms fra Henrik Bach:'],
    ['Henrik Bach', '"Producer med reservenøgle, og hun lyver om en koncert? True crime er store penge. Spørg, hvem der tjener, hvis afsnit 48 alligevel udkommer. – H."', 'henrik'],
    [null, 'Seks dage. Emil løj om sin nattevagt. Sofie løj om koncerten. Men ingen af dem kører en grå Volvo.'],
    [null, '📱 En sms fra Hassan: "Låsesmeden har kigget på nøglen fra Majas jakke. Den passer til en gammel hængelås – typisk til et kælderrum. Viceværten på Lærkevej siger, Maja lejede noget dér."'],
    [null, 'I morgen tager du til Lærkevej.'],
  ]);
}
