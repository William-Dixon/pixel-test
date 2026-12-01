import { TS } from '../art.js';
import { WorldScene } from './WorldScene.js';
import { buildCity, BUILDINGS, SPAWN } from '../content/city.js';
import { ui } from '../ui.js';
import { state, currentDay } from '../state.js';
import { DAYS, FARAWAY, LOC_NAMES, BUILT } from '../content/days.js';
import { unlockedDays, nextUnlock, formatCountdown } from '../time.js';

// Map a day's location to the building you enter for it (faraway places → the station)
const doorFor = (loc) => (FARAWAY.includes(loc) ? 'station' : loc);

export class City extends WorldScene {
  constructor() { super('City'); }

  create(data = {}) {
    const { data: map, lamps } = buildCity();
    this.setupMap(map);

    for (const b of BUILDINGS) this.addObject(b.id, b.doorX, b.doorY, LOC_NAMES[b.id]);

    // spawn: in front of the door we came out of, or the default spot
    let sx = SPAWN.x, sy = SPAWN.y, dir = 'down';
    if (data.from) { const b = BUILDINGS.find((x) => x.id === doorFor(data.from)); if (b) { sx = b.doorX; sy = b.doorY + 1; } }
    this.addPlayer(sx, sy, dir);

    // pedestrians
    this.addNpc('walker1', 17, 9, 'down', 'walker1', 'Fodgænger');
    this.addNpc('walker2', 33, 20, 'left', 'walker2', 'Fodgænger');

    this.addNightOverlay(0.42);
    for (const l of lamps) this.addGlow(l.x * TS + 8, l.y * TS + 2, 1.1, 0.55);
    for (const b of BUILDINGS) this.addGlow(b.doorX * TS + 8, b.doorY * TS + 10, 0.5, 0.35);
    this.addRain();

    // markers above doors
    this.markers = BUILDINGS.map((b) => {
      const m = this.add.image(b.doorX * TS + 8, b.doorY * TS - 8, 'mark').setDepth(25).setVisible(false);
      this.tweens.add({ targets: m, y: m.y - 3, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.inOut' });
      return { b, m };
    });
    this.refreshMarkers();

    if (data.title) { this.playing = false; this.cameras.main.stopFollow(); this.cameras.main.centerOn(this.mapW * TS / 2, 14 * TS); }
    this.events.on('wake', () => this.refreshMarkers());
  }

  refreshMarkers() {
    const d = currentDay(), n = unlockedDays();
    const target = d <= n && d <= 24 ? doorFor(DAYS[d].loc) : null;
    for (const { b, m } of this.markers) {
      const solvedHere = Object.keys(state.solved).some((x) => doorFor(DAYS[x].loc) === b.id);
      if (b.id === target) m.setTexture('mark').setVisible(true);
      else if (solvedHere) m.setTexture('done').setVisible(true);
      else m.setVisible(false);
    }
  }

  promptFor(it) {
    if (it.id.startsWith('walker')) return 'Tal med fodgængeren';
    return `${it.label}`;
  }

  async use(it) {
    if (it.npc) {
      this.faceNpc(it.npc);
      const lines = it.id === 'walker1'
        ? ['Fodgænger', 'Har du hørt det? Hende fra podcasten er forsvundet. Det står på alle forsider.']
        : ['Fodgænger', 'Det har regnet i tre dage nu. Jeg tror, jeg er ved at få svømmehud.'];
      await ui.say(lines[0], lines[1], it.id);
      it.npc.setFrame(['down', 'left', 'right', 'up'].indexOf(it.npc.baseDir) * 3);
      return;
    }
    const d = currentDay(), n = unlockedDays();
    const activeLoc = d <= n && d <= 24 ? DAYS[d].loc : null;

    if (activeLoc && doorFor(activeLoc) === it.id) {
      if (it.id === 'station') {
        const go = await ui.choose('Hovedbanegården', `Næste tog mod ${LOC_NAMES[activeLoc]} afgår om få minutter.`, [`Tag toget til ${LOC_NAMES[activeLoc]}`, 'Bliv i byen'], null);
        if (go !== 0) return;
      }
      if (BUILT.has(d)) return this.enter(d);
      return ui.message(`Dag ${d}`, `Kapitlet "${DAYS[d].title}" er ikke bygget endnu.`);
    }
    // revisit a place she has already solved (if it has content)
    const solvedDays = Object.keys(state.solved).map(Number).filter((x) => doorFor(DAYS[x].loc) === it.id && BUILT.has(x));
    if (solvedDays.length) return this.enter(Math.max(...solvedDays));

    if (d > n && d <= 24) {
      const nx = nextUnlock();
      return ui.say(null, `Dagens kapitel er løst. ${nx ? `Næste kapitel åbner om ${formatCountdown(nx.at - Date.now())}.` : ''}`);
    }
    return ui.say(null, `${it.label}. Der er ingen grund til at tage herhen. Endnu.`);
  }

  enter(day) {
    this.playing = false; ui.showPrompt(null);
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Interior', { day }));
  }
}
