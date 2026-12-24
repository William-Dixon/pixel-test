import Phaser from 'phaser';
import { buildTextures, trainTextures, applyPlayerLook, refreshPlayer, DEFAULT_LOOK, applyDog, refreshDog, DEFAULT_DOG } from './art.js';
import { characterCreator } from './creator.js';
import { interstitial } from './prolog.js';
import { coldOpen } from './coldopen.js';
import { ui } from './ui.js';
import { music } from './audio.js';
import { Place, CONTENT } from './scenes/Place.js';
import { openBoard } from './boardscreen.js';
import { openMenu } from './menu.js';
import { PLACES } from './content/places.js';
import { state, save, saveLocal, currentDay } from './state.js';
import { cloudInit } from './cloud.js';
import { DAYS, ACTS, BUILT } from './content/days.js';
import { unlockedDays, nextUnlock, formatCountdown, PREVIEW, PRESET } from './time.js';

// ✏️ Test versions (test sites + running locally) show which version this is in the bottom-right corner.
// Never shown on her real site.
function showBuildInfo() {
  if (!PREVIEW && !import.meta.env.DEV) return;
  const b = __BUILD__;
  const when = new Date(b.time).toLocaleString('da-DK', { timeZone: 'Europe/Copenhagen', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const kind = import.meta.env.DEV ? 'LOKAL' : 'TEST';
  const preset = PRESET === 'solved' ? ' · alt løst' : PRESET === 'code' ? ' · koder' : PRESET === 'ny' ? ' · ny spiller, koder' : PREVIEW ? ' · alle dage åbne' : '';
  const el = document.createElement('div');
  el.className = 'build-info';
  el.title = b.subject;
  el.innerHTML = `${kind}${preset} · ${b.branch}@${b.commit}${b.dirty ? ' + ændringer' : ''}<br>"${b.subject.slice(0, 48)}" · ${when}`;
  document.body.append(el);
}

// fetch + merge the cloud save before anything reads the progress
await cloudInit(state, saveLocal);

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    buildTextures(this);
    trainTextures(this);
    this.scene.start('Place', { place: 'rigspolitiet', area: 'outside', title: true }); // backdrop behind the menu
    document.fonts.ready.then(() => startSite());
  }
}

// ✏️ ØEN ON A PHONE: the QR code on the coffee-table game opens <site>?oeen=<room>. That shows only the board game
// (content/oeen.js), and nothing else of the site: no story, no save, no cloud. The rest of this file never runs.
const OEEN_ROOM = new URLSearchParams(location.search).get('oeen');
if (OEEN_ROOM && /^oeen-[a-z0-9]{4,20}$/.test(OEEN_ROOM)) {
  document.getElementById('wrap').style.display = 'none';
  (await import('./content/oeen.js')).startPhone(OEEN_ROOM);
  await new Promise(() => {});
}

// 'All solved' test build: every time it's opened, every built day is solved (finds, talks and clues included)
if (PREVIEW && PRESET === 'solved') {
  if (!state.name) state.name = 'Tester';
  if (!state.look) state.look = { ...DEFAULT_LOOK }; // the original character
  if (!state.dog) state.dog = { ...DEFAULT_DOG };
  state.flags.prolog = true;
  solveAllBuilt();
}

// 'Newest day' test build (one file to test a new chapter): every built day before the newest is solved, the newest is open
if (PREVIEW && PRESET === 'next' && !state.solved[1]) {
  if (!state.name) state.name = 'Tester';
  if (!state.look) state.look = { ...DEFAULT_LOOK };
  if (!state.dog) state.dog = { ...DEFAULT_DOG };
  state.flags.prolog = true;
  solveAllBuilt(Math.max(...BUILT));
}

// marks every built day solved (finds, talks and clues included) – except `skip`
function solveAllBuilt(skip = null) {
  delete state.testDay;
  for (const d of [...BUILT].sort((a, b) => a - b)) {
    if (d === skip) continue;
    const c = CONTENT[d]; if (!c) continue;
    state.solved[d] = true; state.seenIntro[d] = true;
    (c.ALL_FLAGS || []).forEach((k) => { state.flags[k] = true; });
    if (c.CLUE && !state.clues.some((x) => x.day === d)) state.clues.push(c.CLUE);
  }
  save();
}

// 'New player' test build (/test-ny/): exactly like her site for a brand-new player – story, title,
// creator, prologue, day 1 – and every later day opens only with its code (call Krogh from home).
// No test shortcuts in the menu; "nulstil fremskridt" starts over from the creator.

// 'Codes' test build (/test-kode/): starts where she is – day 1 solved, day 2 waiting for its code.
// Days only open by calling Krogh with a code, exactly like her site. "nulstil fremskridt" in the menu starts over.
if (PREVIEW && PRESET === 'code' && !state.solved[1]) {
  if (!state.name) state.name = 'Tester';
  if (!state.look) state.look = { ...DEFAULT_LOOK };
  if (!state.dog) state.dog = { ...DEFAULT_DOG };
  state.flags.prolog = true;
  (CONTENT[1].ALL_FLAGS || []).forEach((k) => { state.flags[k] = true; });
  state.solved[1] = true; state.seenIntro[1] = true;
  if (CONTENT[1].CLUE && !state.clues.some((x) => x.day === 1)) state.clues.push(CONTENT[1].CLUE);
  save();
}

// the player's chosen look (or the original character until one is chosen) and her dog
applyPlayerLook(state.look);
applyDog(state.dog);

ui.init();
showBuildInfo();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#05070b',
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 960, height: 540 },
  physics: { default: 'arcade', arcade: { debug: false } },
  audio: { noAudio: true }, // all sound is our own (audio.js)
  scene: [Boot, Place],
});
const placeScene = () => game.scene.getScene('Place');
const onLook = () => { refreshPlayer(placeScene()); refreshDog(placeScene()); };

// ---------- opening the site ----------
// Every visit: the intro screen. Only a new save gets the cold open (the story text) before the title;
// returning players go straight to the title. The very first time it goes on to the creator
// and the prologue in her flat; after that, to the main menu. Same in the test builds (where every
// built day is open, so there's never a countdown – on the real site, ?dag=1 skips it too).
async function startSite() {
  await coldOpen({ story: !state.name });
  if ((!state.name || !state.look || !state.dog || !state.flags.prolog) && unlockedDays() > 0) return beginPlay();
  showMenu();
}

// ---------- the main menu (front page) ----------
async function showMenu() {
  ui.setHudVisible(false);
  music('theme');
  const r = await openMenu({ onLook });
  if (r.action === 'reload') return location.reload();
  if (r.action === 'home') return goHome();
  beginPlay(r.action === 'test' ? r.day : null);
}

// Esc in the game opens the menu on top
async function menuInGame() {
  if (ui.busy || document.querySelector('.menu')) return;
  ui.busy = true; ui.showPrompt(null); ui.setHudVisible(false);
  const r = await openMenu({ inGame: true, onLook });
  ui.busy = false;
  if (r.action === 'reload') return location.reload();
  if (r.action === 'test') return beginPlay(r.day);
  if (r.action === 'home') return goHome();
  if (r.action === 'play') return state.flags.prolog ? startAt({ place: 'rigspolitiet', area: 'inside', at: 'hq' }) : beginPlay();
  ui.setHudVisible(true);
}
window.addEventListener('open-menu', menuInGame);

// "🏠 Gå hjem" in the menu: straight into her flat (Lærkevej 10), as if coming in the front door
function goHome() {
  ui.boardBtn.onclick = () => { if (!ui.busy) openBoard(); };
  ui.menuBtn.onclick = menuInGame;
  startAt({ place: 'hjem', area: 'inside', at: 'door' });
}

function startAt(data) {
  ui.setHudVisible(true);
  const scene = placeScene();
  if (!scene.scene.isActive()) game.scene.start('Place', data); else scene.scene.restart(data);
}

// Start an evening: always at Rigspolitiet (your desk) – or, on day 1, coming up from the metro.
// The very first time: create your investigator (name, looks, dog), then the prologue in your flat.
// The test build can jump straight to a day's place.
async function beginPlay(testDay = null) {
  ui.boardBtn.onclick = () => { if (!ui.busy) openBoard(); };
  ui.menuBtn.onclick = menuInGame;
  if (!state.name || !state.look || !state.dog) { await characterCreator(); onLook(); }
  if (!state.flags.prolog && !testDay) {
    startAt({ place: 'hjem', area: 'inside', at: 'start' }); // content/intro.js takes it from here
    return;
  }
  await enterEvening(testDay);
}

// the phone call in the flat is over → the scene changes to Polititorvet
window.addEventListener('prolog-done', async () => {
  ui.setHudVisible(false);
  await interstitial('Kl. 07:20 · Polititorvet');
  await enterEvening(null);
});

async function enterEvening(testDay, dest = null) {
  const d = currentDay(), n = unlockedDays();
  if (d <= n && d <= 24 && BUILT.has(d) && !state.seenIntro[d]) {
    await ui.dayCard(d, ACTS[DAYS[d].act], DAYS[d].title, DAYS[d].sub);
    state.seenIntro[d] = true; save();
  }

  if (dest) startAt(dest);
  // day 14: once Maja's laptop is out of the oven, a reload puts her back in Sofie's kitchen (not at Rigspolitiet)
  else if (!testDay && d === 14 && !state.solved[14] && state.flags.d14_oven) startAt({ place: 'taget', area: 'sofie', at: 'kitchen' });
  // day 21: inside Henrik's house but the receipt not found yet → a reload puts her straight in the garage
  else if (!testDay && d === 21 && !state.solved[21] && state.flags.d21_inde && !state.flags.d21_kvit) startAt({ place: 'glostrup', area: 'garage', at: 'hus' });
  // day 24: carry on where she left off (chapters 1–7)
  else if (!testDay && d === 24 && !state.solved[24] && CONTENT[24].resume()) startAt(CONTENT[24].resume());
  // the case is closed: she starts at home, where Christmas Eve and the bonus case are waiting (content/gaven.js)
  else if (!testDay && state.solved[24] && !state.flags.gave_done) startAt({ place: 'hjem', area: 'inside', at: 'door' });
  else if (testDay && PLACES[DAYS[testDay].loc]) startAt({ place: DAYS[testDay].loc, area: 'outside', at: 'start' });
  else if (!state.solved[1]) startAt({ place: 'rigspolitiet', area: 'outside', at: 'start' });
  else startAt({ place: 'rigspolitiet', area: 'inside', at: 'hq' });

  if (d === 1 && !state.flags.d1_dorte) setTimeout(() => ui.toast(`Velkommen, ${state.name}. Gå ind på Rigspolitiet – følg det gule udråbstegn.`, 6000), 600);
  else if (d > n && d <= 24) setTimeout(() => ui.toast('Har du næste kode? Ring til Krogh fra telefonen derhjemme (🏠 Gå hjem i menuen).', 6000), 600);
}

// a code was accepted on the phone at home: straight to the new chapter (day card → Rigspolitiet)
window.addEventListener('code-opened', async (e) => { ui.setHudVisible(false); await enterEvening(null, e.detail); });

// Re-check every minute (markers above doors)
setInterval(() => {
  const s = placeScene();
  if (s && s.scene.isActive() && s.refreshMarkers) s.refreshMarkers();
}, 60000);
window.__game = game; window.__ui = ui; // used by automated tests
