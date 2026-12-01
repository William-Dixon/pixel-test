import { TS, TILE } from '../art.js';
import { WorldScene } from './WorldScene.js';
import { ui } from '../ui.js';
import { state, save } from '../state.js';
import { DAYS } from '../content/days.js';
import { PRESENTS } from '../content/presents.js';
import { nextUnlock, formatCountdown } from '../time.js';
import * as day1 from '../content/day1.js';

// Content per day: { map, interact, level, CLUE, afterSolve, afterBag }
const CONTENT = { 1: { map: day1.RIGSPOLITIET, ...day1 } };

const LEGEND = {
  '#': 'IWALL_TOP', W: 'IWALL', w: 'IWINDOW', B: 'BOARD', '.': 'FLOOR', ',': 'WOOD', c: 'CARPET',
  D: 'DESK', P: 'DESK_PC', K: 'CABINET', p: 'PLANT', M: 'COFFEE', E: 'EXIT',
};

export class Interior extends WorldScene {
  constructor() { super('Interior'); }

  create({ day }) {
    this.day = day;
    this.content = CONTENT[day];
    const def = this.content.map;
    const data = def.rows.map((r) => [...r].map((ch) => TILE[LEGEND[ch] || 'FLOOR']));
    this.setupMap(data);
    this.exitRow = def.rows.length - 1;

    for (const o of def.objects) for (const [x, y] of o.tiles) this.addObject(o.id, x, y, o.label);
    for (const n of def.npcs) this.addNpc(n.id, n.x, n.y, n.dir, n.id, n.name);
    this.addPlayer(def.spawn.x, def.spawn.y, def.spawn.dir);

    this.addNightOverlay(0.18, 0x10142a);
    // ceiling lights
    for (let x = 3; x < this.mapW; x += 5) for (let y = 3; y < this.mapH - 1; y += 5) this.addGlow(x * TS, y * TS, 1.4, 0.18, 0xfff0d0);

    // keep the camera centred if the room is smaller than the view
    const cam = this.cameras.main;
    const vw = cam.width / cam.zoom, vh = cam.height / cam.zoom;
    const W = this.mapW * TS, H = this.mapH * TS;
    cam.setBounds(Math.min(0, (W - vw) / 2), Math.min(0, (H - vh) / 2), Math.max(W, vw), Math.max(H, vh));
    cam.fadeIn(300, 0, 0, 0);

    ui.toast(def.name);
  }

  onUpdate() {
    if (this.player.y > this.exitRow * TS + 4 && !this.leaving) {
      this.leaving = true; this.playing = false; ui.showPrompt(null);
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('City', { from: DAYS[this.day].loc }));
    }
  }

  async use(it) {
    if (it.npc) this.faceNpc(it.npc);
    await this.content.interact(it.id, { startLevel: () => this.runLevel() });
    if (it.npc) it.npc.setFrame(['down', 'left', 'right', 'up'].indexOf(it.npc.baseDir) * 3);
  }

  async runLevel() {
    const c = this.content;
    const ok = await c.level();
    if (!ok) return;
    state.solved[this.day] = true;
    if (!state.clues.some((x) => x.day === this.day)) state.clues.push(c.CLUE);
    save();
    await c.afterSolve?.();
    await ui.message('Nyt spor', `Et nyt spor er hængt op på efterforskningstavlen:<br><br><b>${c.CLUE.title}</b><br>${c.CLUE.text}<br><br><span style="color:var(--muted)">Tryk T for at se tavlen.</span>`);
    await ui.evidenceBag(this.day, PRESENTS[this.day]);
    await c.afterBag?.();
    const nx = nextUnlock();
    await ui.message(`Dag ${this.day} er løst`, nx
      ? `Næste kapitel åbner <b>${new Date(nx.at).toLocaleString('da-DK', { timeZone: 'Europe/Copenhagen', weekday: 'long', day: 'numeric', month: 'long' })} kl. 19:00</b>.<br><br>Om ${formatCountdown(nx.at - Date.now())}.`
      : 'Godt arbejde, kriminalassistent.');
  }
}
