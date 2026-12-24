// One area of a place (e.g. Rigspolitiet outside, a metro platform, Hovedbanegården).
// Walk around, go through doors (also into other places: metro stairs, walking routes),
// talk to people, and use the metro map / departure board to travel.
import { TS, signTexture } from '../art.js';
import { WorldScene } from './WorldScene.js';
import { ui } from '../ui.js';
import { state, save, currentDay } from '../state.js';
import { DAYS, BUILT, LOC_NAMES } from '../content/days.js';
import { PRESENTS } from '../content/presents.js';
import { PLACES, tileFor, tilesOf } from '../content/places.js';
import { STOPS, LOC_STOP, ROUTE } from '../content/transit.js';
import { unlockedDays, nextUnlock, formatCountdown } from '../time.js';
import { openTravel, ride } from '../travelmap.js';
import { music, ambience, sfx } from '../audio.js';
import * as hq from '../content/hq.js';
import * as day1 from '../content/day1.js';
import * as day2 from '../content/day2.js';
import * as day3 from '../content/day3.js';
import * as day4 from '../content/day4.js';
import * as day5 from '../content/day5.js';
import * as day6 from '../content/day6.js';
import * as day7 from '../content/day7.js';
import * as day8 from '../content/day8.js';
import * as day9 from '../content/day9.js';
import * as day10 from '../content/day10.js';
import * as day11 from '../content/day11.js';
import * as day12 from '../content/day12.js';
import * as day13 from '../content/day13.js';
import * as day14 from '../content/day14.js';
import * as day15 from '../content/day15.js';
import * as day16 from '../content/day16.js';
import * as day17 from '../content/day17.js';
import * as day18 from '../content/day18.js';
import * as day19 from '../content/day19.js';
import * as day20 from '../content/day20.js';
import * as day21 from '../content/day21.js';
import * as day22 from '../content/day22.js';
import * as day23 from '../content/day23.js';
import * as day24 from '../content/day24.js';
import * as intro from '../content/intro.js';
import { addWeather, addLights, snowing, addSnowCover } from '../weather.js';
import * as extras from '../content/homeextras.js';
import { dogMenu, announceTrick } from '../dog.js';
import * as concert from '../concert.js';

// Scripts for places that aren't a day's place (the prologue in the player's flat)
const SCRIPTS = { hjem: intro };

// Script per day: { NPCS: { outside: [], inside: [] }, interact, level, CLUE, afterSolve, afterBag }
export const CONTENT = { 1: day1, 2: day2, 3: day3, 4: day4, 5: day5, 6: day6, 7: day7, 8: day8, 9: day9, 10: day10, 11: day11, 12: day12, 13: day13, 14: day14, 15: day15, 16: day16, 17: day17, 18: day18, 19: day19, 20: day20, 21: day21, 22: day22, 23: day23, 24: day24 };

// Today's chapter if it happens here, otherwise the latest solved chapter here (for revisits)
export function dayAt(place) {
  const d = currentDay(), n = unlockedDays();
  // (a day can also happen somewhere else tonight: day 18 drives on to Næstved – its script lists ALSO)
  if (d <= n && d <= 24 && (DAYS[d].loc === place || CONTENT[d]?.ALSO?.includes(place)) && BUILT.has(d) && CONTENT[d]) return d;
  const solved = Object.keys(state.solved).map(Number).filter((x) => DAYS[x].loc === place && CONTENT[x]);
  return solved.length ? Math.max(...solved) : null;
}
// Tonight's open chapter (or null)
export function tonight() {
  const d = currentDay(), n = unlockedDays();
  return d <= n && d <= 24 ? d : null;
}

export class Place extends WorldScene {
  constructor() { super('Place'); }

  create(data = {}) {
    this.placeId = data.place || 'rigspolitiet';
    this.areaId = data.area || Object.keys(PLACES[this.placeId].areas)[0];
    this.leaving = false;
    this.marker = null;
    this.stopId = PLACES[this.placeId].stop || null;
    const area = this.area = PLACES[this.placeId].areas[this.areaId];
    this.day = this.stopId ? null : dayAt(this.placeId);
    this.content = this.day ? CONTENT[this.day] : (SCRIPTS[this.placeId] || null);
    document.querySelectorAll('.search-counter').forEach((e) => e.remove()); // per-day HUD bits from another place

    this.setupMap(area.rows.map((r, y) => [...r].map((ch, x) => tileFor(area.legend, ch, x, y))));
    for (const o of area.objects) for (const [x, y] of tilesOf(area, o)) this.addObject(o.id, x, y, o.label);
    this.content?.onPlace?.(this.placeId); // (day 18: the same script runs at two places)
    for (const n of this.content?.NPCS?.[this.areaId] || []) this.addNpc(n.key || n.id, n.x, n.y, n.dir, n.id, n.name);
    area.decorate?.(this, this.areaId); // big pictures laid over the map (day 17: Søndre Campus)
    extras.setup(this); // little things to do outside the levels: coffee, the toy box, the snowman, Christmas Eve
    const sp = area.spawn[data.at || 'start'] || Object.values(area.spawn)[0];
    this.addPlayer(sp.x, sp.y, sp.dir);
    this.lastSafe = { x: this.player.x, y: this.player.y };
    // someone tagging along (day 4: Kasper, from Rigspolitiet to Nørrebro St.)
    this.companion = null;
    for (const c of Object.values(CONTENT)) c.companion?.(this);

    // station name plates on the walls
    for (const s of area.signs || []) this.add.image(s.x * TS, s.y * TS, signTexture(this, s.text, s.kind)).setDepth(2);

    if (area.outdoor) {
      this.addNightOverlay(area.night ?? 0.42, area.nightColor); // (day 24: darker before dawn, lighter after)
      for (const ch of area.glows || []) for (const [x, y] of tilesOf(area, { char: ch })) this.addGlow(x * TS + 8, y * TS + 2, 1.1, 0.55);
      for (const d of area.doors) if (d.to) this.addGlow((d.x + d.w / 2) * TS, d.y * TS + 10, 0.6, 0.4);
      if (area.weather !== 'none') addWeather(this, area.weather); // rain → sleet → snow as December goes on (weather.js)
      if (!area.noSnowCover) addSnowCover(this); // snow lying on the ground
      if (this.placeId === 'laerkevej') addLights(this, 1); // Christmas lights on her street, more every evening
    } else if (area.underground) {
      this.addNightOverlay(0.16, 0x0a1426);
      for (let x = 2; x < this.mapW; x += 4) this.addGlow(x * TS, 2.2 * TS, 1.3, 0.22, 0xe8f0ff);
    } else if (area.dark) {
      // a dark room (backstage): almost black, a soft glow around you and a few small lights (area.lights)
      this.addNightOverlay(area.dark, 0x020308);
      const torch = this.addGlow(0, 0, 1.6, 0.5, 0xcfd8ff);
      this.time.addEvent({ delay: 16, loop: true, callback: () => { if (this.player) torch.setPosition(this.player.x, this.player.y); } });
      for (const [x, y, tint, sc] of area.lights || []) this.addGlow(x * TS, y * TS, sc || 0.6, 0.45, tint);
    } else if (area.concert) {
      this.addNightOverlay(0.5, 0x08051a); // a dark concert hall: concert.js adds the stage lights
    } else {
      this.addNightOverlay(0.18, 0x10142a);
      for (let x = 3; x < this.mapW; x += 5) for (let y = 3; y < this.mapH - 1; y += 5) this.addGlow(x * TS, y * TS, 1.4, 0.18, 0xfff0d0);
    }
    if (area.train) this.runTrains(area.train, data.at === 'train');
    concert.setup(this); // Royal Arena: the queue outside, the crowd and the band in the hall

    // "!" above the entrance when today's chapter is waiting inside
    if (area.marker) {
      this.marker = this.add.image(area.marker.x * TS, area.marker.y * TS - 6, 'mark').setDepth(25).setVisible(false);
      this.tweens.add({ targets: this.marker, y: this.marker.y - 3, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.inOut' });
    }
    this.refreshMarkers();

    // keep the camera centred if the area is smaller than the view
    const cam = this.cameras.main;
    const z = area.zoom || cam.zoom; // an area can zoom the camera out (the concert hall)
    const vw = cam.width / z, vh = cam.height / z;
    const W = this.mapW * TS, H = this.mapH * TS;
    cam.setBounds(Math.min(0, (W - vw) / 2), Math.min(0, (H - vh) / 2), Math.max(W, vw), Math.max(H, vh));

    // ✏️ music + background sound for this area (a day script can set its own `music`)
    if (data.title) { music('theme'); ambience('city'); }
    else {
      const underground = area.underground;
      music(area.music || this.content?.music || (this.placeId === 'hjem' ? 'home' : underground ? 'metro' : area.outdoor ? 'city' : this.placeId === 'rigspolitiet' ? 'office' : this.stopId ? 'metro' : 'inside'));
      const amb = area.amb || (this.placeId === 'hjem' ? 'home' : underground ? 'under' : area.outdoor ? 'city' : 'inside');
      ambience(amb !== 'under' && amb !== 'arena' && (snowing() || area.weather === 'snow') && !amb.endsWith('Snow') ? `${amb}Snow` : amb);
    }

    ui.canHold = !data.title; // "Tag frem" on the investigation board
    this.addHeld();

    if (data.title) { // backdrop behind the main menu
      this.playing = false; cam.stopFollow(); cam.centerOn(W / 2, 8 * TS);
      return;
    }
    cam.fadeIn(300, 0, 0, 0);
    ui.toast(this.content?.areaName?.(this.areaId) || area.name);
    this.content?.onEnter?.(this.areaId, this);
    this.time.delayedCall(1600, () => this.hint(data.at));
    if (state.flags.prolog) announceTrick(this); // "Fluffy has learned a new trick!" (once per evening)

    // coming back to a solved chapter: a short recap of what was found here
    if ((data.at || 'start') === 'start' && this.placeId !== 'rigspolitiet' && this.day && state.solved[this.day] && this.day !== tonight()) {
      const c = this.content, d = this.day;
      if (!state.recapSeen?.[`${d}:${this.areaId}`]) {
        state.recapSeen = { ...(state.recapSeen || {}), [`${d}:${this.areaId}`]: true }; save();
        this.time.delayedCall(area.marker ? 2100 : 400, () => ui.message(
          `Dag ${d} · ${DAYS[d].title} · løst ✓`,
          `<p>Du har allerede løst sagen her. Alt, hvad du fandt, er gemt.</p><p><b>${c.CLUE.title}</b><br>${c.CLUE.text}</p>${c.recapHtml ? c.recapHtml() : ''}<p style="color:var(--muted)">Du kan gå rundt og tale med folk igen. Tavlen [T] har alle detaljer.</p>`,
          'Gå rundt'));
      }
    }
    // arriving at a place: show the entrance first, then pan to the player
    if (area.marker && (data.at || 'start') === 'start') {
      this.playing = false; cam.stopFollow(); cam.centerOn(area.marker.x * TS, area.marker.y * TS + 3 * TS);
      this.time.delayedCall(700, () => cam.pan(this.player.x, this.player.y, 1200, 'Sine.easeInOut', false, (_c, prog) => {
        if (prog === 1) { cam.startFollow(this.player, true, 0.15, 0.15); this.playing = true; }
      }));
    }
  }

  // A small nudge towards tonight's place (on platforms and street corners)
  hint(at) {
    const d = tonight(); if (!d || state.solved[d]) return;
    const loc = DAYS[d].loc, stop = LOC_STOP[loc];
    if (this.stopId && this.stopId === stop) ui.toast(`Dagens sted, ${LOC_NAMES[loc]}, er heroppe. Gå op ad trappen.`, 4500);
    else if (this.stopId && STOPS[this.stopId].kind === 'metro') ui.toast(`Gå hen til metrokortet på væggen. Dagens rute: ${ROUTE[loc]}`, 5000);
    else if (this.stopId === 't_kbh') ui.toast(`Afgangstavlen hænger på væggen. Dagens rute: ${ROUTE[loc]}`, 5000);
    else if (this.placeId === 'norrebro' && this.areaId === 'outside' && (loc === 'maagevej' || loc === 'laerkevej'))
      ui.toast(loc === 'maagevej' ? '← Mågevej: gå til venstre ad det øverste fortov.' : '← Lærkevej: gå til venstre ad det nederste fortov.', 5000);
    else if (this.placeId === 'rigspolitiet' && loc !== 'rigspolitiet' && at === 'hq') ui.toast(`I aften: ${LOC_NAMES[loc]} – ${ROUTE[loc]} Metroen er på Polititorvet.`, 5500);
  }

  hudText() {
    const own = extras.hudText(this) || this.content?.hudText?.(); // a day script can show its own line (day 4: the next step)
    if (own) return own;
    const d = tonight();
    if (d && !state.solved[d]) {
      const loc = DAYS[d].loc;
      const here = loc === this.placeId;
      return `<span class="tag">Dag ${d}</span> · ${DAYS[d].title} &nbsp;<span class="hud-where">➜ ${LOC_NAMES[loc]}${here ? ' · du er her' : ''}</span>`;
    }
    return super.hudText();
  }

  // trains rolling in and out behind the glass / on the tracks
  runTrains(t, arriving) {
    const W = this.mapW * TS, tw = this.textures.get(t.tex).getSourceImage().width;
    const spr = this.add.image(-tw, t.y, t.tex).setOrigin(0, 0.5).setDepth(5);
    const stopX = Math.round((W - tw) / 2);
    const leave = (delay) => this.tweens.add({ targets: spr, x: W + 8, delay, duration: 2600, ease: 'Sine.easeIn', onStart: () => sfx('train'), onComplete: () => this.time.delayedCall(6000 + Math.random() * 6000, come) });
    const come = () => { spr.x = -tw - 8; sfx('train'); this.tweens.add({ targets: spr, x: stopX, duration: 2600, ease: 'Sine.easeOut', onComplete: () => leave(3500) }); };
    if (arriving) { spr.x = stopX; leave(1400); } else this.time.delayedCall(2500 + Math.random() * 3000, come);
  }

  refreshMarkers() {
    if (!this.marker) return;
    const d = currentDay(), n = unlockedDays();
    const active = d <= n && d <= 24 && DAYS[d].loc === this.placeId && !state.solved[d];
    const solvedHere = Object.keys(state.solved).some((x) => DAYS[x].loc === this.placeId);
    if (active) this.marker.setTexture('mark').setVisible(true);
    else if (solvedHere) this.marker.setTexture('done').setVisible(true);
    else this.marker.setVisible(false);
  }

  // walking onto a door tile moves you to the other area (or another place)
  onUpdate() {
    if (this.leaving) return;
    const p = this.player;
    const tx = Math.floor(p.x / TS), ty = Math.floor((p.y + 5) / TS);
    // beforeProlog / afterProlog: doors that only count before / after the prologue (her flat)
    const active = (d) => (d.beforeProlog ? !state.flags.prolog : d.afterProlog ? !!state.flags.prolog : true);
    const door = this.area.doors.find((d) => active(d) && tx >= d.x && tx < d.x + d.w && ty >= d.y && ty < d.y + d.h);
    if (!door) { this.lastSafe = { x: p.x, y: p.y }; return; }
    if (this.dogActive) { p.body.reset(this.lastSafe.x, this.lastSafe.y); ui.toast(this.gaveHunt ? `${state.dog.name} går ikke ud uden dig. Det, I leder efter, er herinde.` : `${state.dog.name} går ikke uden dig. Skift med Q.`); return; } // day 9 (and the bonus case at home)
    if (door.block) return this.blocked(door.block); // a shut door: just a message
    let target = door.to ? { place: this.placeId, area: door.to, at: door.at } : door.place ? { place: door.place, area: door.area, at: door.at } : null;
    if (door.exitOf) {
      const s = STOPS[door.exitOf];
      target = s.exit ? { ...s.exit } : null;
      if (!target) return this.blocked(s.msg || 'Der er ikke noget for dig heroppe.');
      // a station whose place opens on a later day (Glostrup before day 21)
      if (s.day && !state.solved[s.day] && !(currentDay() >= s.day && unlockedDays() >= s.day)) return this.blocked(s.locked || 'Der er ikke noget for dig heroppe endnu.');
    }
    // a door that opens on a later day (e.g. Maja's basement on Lærkevej before day 7)
    if (door.day && !state.solved[door.day] && !(currentDay() >= door.day && unlockedDays() >= door.day)) {
      return this.blocked(door.locked || 'Døren er låst.');
    }
    if (!PLACES[target.place]) {
      const name = LOC_NAMES[target.place] || 'Stedet';
      return this.blocked(`<b>${name}</b><br><br>Du går op ad trappen og kigger dig omkring. Der er ikke noget for dig her endnu – sagen fører dig hertil på en senere dag.`);
    }
    // a day script can guard a door (day 7: the padlock on Maja's basement)
    if (this.content?.gated?.(door)) return this.throughGate(target);
    this.go(target);
  }

  async throughGate(target) {
    this.leaving = true; this.playing = false; ui.showPrompt(null);
    this.player.setVelocity(0);
    if (await this.content.gate(this, target)) return this.go(target);
    this.player.setPosition(this.lastSafe.x, this.lastSafe.y + 4);
    this.leaving = false; this.playing = true;
  }

  async blocked(html) {
    this.leaving = true; this.playing = false; ui.showPrompt(null);
    this.player.setVelocity(0);
    await ui.message('Ikke endnu', html, 'Tilbage');
    this.player.setPosition(this.lastSafe.x, this.lastSafe.y + 4);
    this.leaving = false; this.playing = true;
  }

  go(target) {
    this.leaving = true; this.playing = false; ui.showPrompt(null);
    this.player.setVelocity(0);
    sfx('door');
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart(target));
  }

  async use(it) {
    if (it.dog) { await dogMenu(this); return; } // pet, trick or treat (dog.js)
    if (it.npc) this.faceNpc(it.npc);
    const obj = this.area.objects.find((o) => o.id === it.id);
    if (obj?.travel) { await this.travel(); return; }
    let handled = false;
    if (this.companion && it.id === this.companion.id) { await this.companion.talk(); handled = true; }
    // ✏️ E while holding a find: a day script can react with useEvidence(key, targetId, api) → true if it did something
    if (!handled && ui.held) handled = !!(await this.content?.useEvidence?.(ui.held.key, it.id, { startLevel: () => this.runLevel(), area: this.areaId, scene: this }));
    if (!handled) handled = await extras.interact(it.id, this);
    if (!handled && this.placeId === 'rigspolitiet') handled = await hq.interact(it.id, { day: this.day, area: this.areaId });
    if (!handled && this.content) handled = (await this.content.interact(it.id, { startLevel: () => this.runLevel(), area: this.areaId, scene: this })) !== false;
    if (!handled) handled = await concert.interact(it.id, this);
    if (!handled) {
      const o = this.area.objects.find((x) => x.id === it.id && x.say);
      if (o) await ui.say(null, o.say);
    }
    if (it.npc) it.npc.setFrame(['down', 'left', 'right', 'up'].indexOf(it.npc.baseDir) * 3);
  }

  // the find in her hand: a tiny picture that follows her
  addHeld() {
    const draw = (key, fn) => {
      if (this.textures.exists(key)) return;
      const t = this.textures.createCanvas(key, 9, 9), g = t.getContext();
      fn((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }); t.refresh();
    };
    draw('held_key', (r) => { r(0, 2, 5, 5, '#3a2a10'); r(1, 2, 3, 5, '#f2c94e'); r(0, 3, 5, 3, '#f2c94e'); r(2, 4, 1, 1, '#3a2a10'); r(5, 4, 4, 1, '#f2c94e'); r(6, 5, 1, 2, '#f2c94e'); r(8, 5, 1, 2, '#f2c94e'); });
    draw('held_tape', (r) => { r(0, 1, 9, 7, '#0b0d12'); r(1, 2, 7, 2, '#f1ead2'); r(2, 5, 2, 2, '#c9cdd3'); r(5, 5, 2, 2, '#c9cdd3'); });
    draw('held_paper', (r) => { r(1, 0, 7, 9, '#3a3527'); r(2, 1, 5, 7, '#f7f1de'); r(3, 2, 3, 1, '#8a7a5a'); r(3, 4, 3, 1, '#8a7a5a'); r(3, 6, 2, 1, '#c0302a'); });
    const spr = this.add.image(0, 0, 'held_paper').setVisible(false);
    const SIDE = { down: [5, 4], up: [5, 2], left: [-6, 4], right: [6, 4] };
    const tick = () => {
      const p = this.player, h = ui.held;
      spr.setVisible(!!h && !!p && ui.canHold); if (!h || !p) return;
      const [dx, dy] = SIDE[p.dir] || SIDE.down;
      spr.setTexture({ coats: 'held_key', tape: 'held_tape' }[h.key] || 'held_paper');
      spr.setPosition(Math.round(p.x) + dx, Math.round(p.y) + dy).setDepth(p.depth + (p.dir === 'up' ? -0.00005 : 0.00005));
    };
    this.events.on('postupdate', tick);
    this.events.once('shutdown', () => this.events.off('postupdate', tick));
  }

  // the metro map / departure board
  async travel() {
    ui.busy = true; ui.showPrompt(null);
    const dest = await openTravel(this.stopId);
    if (!dest || dest === this.stopId) { ui.busy = false; return; }
    await ride(this.stopId, dest);
    ui.busy = false;
    const area = Object.keys(PLACES[dest].areas)[0];
    this.leaving = true; this.playing = false;
    this.scene.restart({ place: dest, area, at: 'train' });
  }

  async runLevel() {
    const c = this.content;
    const ok = await c.level();
    if (!ok) return;
    state.solved[this.day] = true;
    if (!state.clues.some((x) => x.day === this.day)) state.clues.push(c.CLUE);
    save();
    this.refreshMarkers();
    sfx('solved');
    await c.afterSolve?.();
    sfx('clue');
    await ui.message('Nyt spor', `Et nyt spor er hængt op på efterforskningstavlen:<br><br><b>${c.CLUE.title}</b><br>${c.CLUE.text}<br><br><span style="color:var(--muted)">Tryk T for at se tavlen.</span>`);
    await ui.evidenceBag(this.day, PRESENTS[this.day]);
    if (await c.afterBag?.(this) === 'home') return; // day 24: straight home to the Christmas tree
    const nx = nextUnlock();
    await ui.message(`Dag ${this.day} er løst`, nx
      ? `Næste kapitel åbner <b>${new Date(nx.at).toLocaleString('da-DK', { timeZone: 'Europe/Copenhagen', weekday: 'long', day: 'numeric', month: 'long' })} kl. 19:00</b>.<br><br>Om ${formatCountdown(nx.at - Date.now())}.`
      : 'Godt arbejde, kriminalassistent.<br><br>Næste kapitel åbner, når du har dagens kode: ring til Krogh fra telefonen derhjemme <span style="color:var(--muted)">(🏠 Gå hjem i menuen)</span>.');
  }
}
