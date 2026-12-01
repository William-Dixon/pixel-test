// Shared logic for walkable scenes: player, movement, interaction, lighting, HUD.
import Phaser from 'phaser';
import { TS, SOLID } from '../art.js';
import { ui } from '../ui.js';
import { sfx } from '../audio.js';
import { openBoard } from '../boardscreen.js';
import { state, currentDay } from '../state.js';
import { DAYS } from '../content/days.js';
import { unlockedDays, nextUnlock, formatCountdown } from '../time.js';
import { happy } from '../dog.js';

const DIRV = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

export class WorldScene extends Phaser.Scene {
  setupMap(data) {
    this.mapW = data[0].length; this.mapH = data.length;
    const map = this.make.tilemap({ data, tileWidth: TS, tileHeight: TS });
    const ts = map.addTilesetImage('tiles', 'tiles', TS, TS, 0, 0);
    this.layer = map.createLayer(0, ts, 0, 0);
    this.layer.setCollision(SOLID);
    this.physics.world.setBounds(0, 0, this.mapW * TS, this.mapH * TS);
    this.cameras.main.setBounds(0, 0, this.mapW * TS, this.mapH * TS);
    this.cameras.main.setZoom(3);
    this.cameras.main.setRoundPixels(true);
    this.interactables = [];
    this.npcs = this.physics.add.group({ immovable: true, allowGravity: false });
  }

  addPlayer(tx, ty, dir = 'down') {
    const p = this.physics.add.sprite(tx * TS + 8, ty * TS + 8, 'player', 0);
    p.setSize(8, 6).setOffset(4, 10).setCollideWorldBounds(true).setDepth(10);
    p.dir = dir; p.setFrame(['down', 'left', 'right', 'up'].indexOf(dir) * 3);
    this.physics.add.collider(p, this.layer);
    this.physics.add.collider(p, this.npcs);
    this.player = p;
    this.cameras.main.startFollow(p, true, 0.15, 0.15);
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard.addKeys({
      up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT, w: K.W, a: K.A, s: K.S, d: K.D,
      e: K.E, space: K.SPACE, enter: K.ENTER, t: K.T, esc: K.ESC,
    }, false);
    this.cool = 0;
    this.playing = true;
    this.addDog();
  }

  // ---------- the player's dog: walks a few steps behind, along the path the player walked ----------
  addDog() {
    this.dog = null;
    // the scene object is reused for every place: forget any basket/route/trick from the last place
    this.dogRoute = null; this.dogParked = false; this.dogArrive = null; this.dogBusy = false;
    if (!state.dog || !this.textures.exists('dog')) return;
    const p = this.player;
    // start just behind the player (or beside her, if there's a wall behind)
    const [fx, fy] = DIRV[p.dir];
    const free = (x, y) => { const t = this.layer.getTileAtWorldXY(x, y); return t && !t.collides; };
    let sx = p.x, sy = p.y;
    for (const [dx, dy] of [[-fx, -fy], [-fy, fx], [fy, -fx]]) {
      if (free(p.x + dx * 14, p.y + 4 + dy * 14)) { sx = p.x + dx * 14; sy = p.y + dy * 14; break; }
    }
    const d = this.add.sprite(sx, sy, 'dog', ['down', 'left', 'right', 'up'].indexOf(p.dir) * 3);
    d.dir = p.dir; d.setDepth(10 + d.y / 1000 - 0.0001);
    this.dog = d;
    this.trail = [];
    this.dogIt = { id: '__dog', x: d.x, y: d.y, label: `Klap ${state.dog.name}`, dog: d };
    this.interactables.push(this.dogIt);
  }

  // send the dog somewhere on its own (e.g. its basket at home): a list of [tileX, tileY] waypoints.
  // When it arrives it stays there (still pettable) until the scene changes.
  dogGoTo(tiles, onArrive) {
    if (!this.dog) return;
    this.dogRoute = tiles.map(([x, y]) => ({ x: x * TS + 8, y: y * TS + 8 }));
    this.dogArrive = onArrive;
    this.dogParked = false;
  }

  updateDog() {
    const d = this.dog; if (!d) return;
    if (this.dogRoute || this.dogParked) return this.updateDogOwn(d);
    const p = this.player, tr = this.trail;
    const last = tr[tr.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 2) tr.push({ x: p.x, y: p.y });
    const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
    let moved = false;
    if (Math.hypot(p.x - d.x, p.y - d.y) < 15) {
      // close to her: sit still (so she can turn around and pet it) and forget the old path
      tr.length = 0; tr.push({ x: p.x, y: p.y });
    } else {
      // walk along her path; a little faster when it has fallen behind
      const gap = Math.hypot(p.x - d.x, p.y - d.y);
      let budget = (gap > 26 ? 130 : 76) * Math.min(50, this.game.loop.delta) / 1000;
      while (budget > 0 && tr.length) {
        const q = tr[0], dx = q.x - d.x, dy = q.y - d.y, dist = Math.hypot(dx, dy);
        if (dist > 0.01) d.dir = dirOf(dx, dy);
        if (dist <= budget) { d.setPosition(q.x, q.y); budget -= dist; tr.shift(); }
        else { d.setPosition(d.x + (dx / dist) * budget, d.y + (dy / dist) * budget); budget = 0; }
        moved = true;
        if (Math.hypot(p.x - d.x, p.y - d.y) < 14) break;
      }
    }
    if (moved) d.anims.play(`dog-${d.dir}`, true);
    else if (d.anims.isPlaying) { d.anims.stop(); d.setFrame(['down', 'left', 'right', 'up'].indexOf(d.dir) * 3); }
    // got a treat this evening: wiggles with joy, and a little heart now and then (dog.js)
    if (!this.dogBusy) {
      if (happy()) {
        const t = this.time.now;
        d.angle = moved ? Math.sin(t / 55) * 9 : Math.sin(t / 110) * 5;
        if (!this._heartT || t - this._heartT > 5000) {
          this._heartT = t;
          const h = this.add.image(d.x, d.y - 10, 'heart').setDepth(40);
          this.tweens.add({ targets: h, y: h.y - 10, alpha: 0, duration: 1100, onComplete: () => h.destroy() });
        }
      } else if (d.angle) d.angle = 0;
    }
    d.setDepth(10 + d.y / 1000 - 0.0001);
    this.dogIt.x = d.x; this.dogIt.y = d.y;
  }

  updateDogOwn(d) {
    const frame = () => d.setFrame(['down', 'left', 'right', 'up'].indexOf(d.dir) * 3);
    if (this.dogRoute?.length) {
      let budget = 70 * Math.min(50, this.game.loop.delta) / 1000;
      while (budget > 0 && this.dogRoute.length) {
        const q = this.dogRoute[0], dx = q.x - d.x, dy = q.y - d.y, dist = Math.hypot(dx, dy);
        if (dist > 0.01) d.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        if (dist <= budget) { d.setPosition(q.x, q.y); budget -= dist; this.dogRoute.shift(); }
        else { d.setPosition(d.x + (dx / dist) * budget, d.y + (dy / dist) * budget); budget = 0; }
      }
      d.anims.play(`dog-${d.dir}`, true);
      if (!this.dogRoute.length) {
        this.dogRoute = null; this.dogParked = true;
        d.anims.stop(); d.dir = 'down'; frame();
        const cb = this.dogArrive; this.dogArrive = null; cb?.();
      }
    } else if (d.anims.isPlaying) { d.anims.stop(); frame(); }
    d.setDepth(10 + d.y / 1000 - 0.0001);
    this.dogIt.x = d.x; this.dogIt.y = d.y;
  }

  // pet the dog: it turns to you, a heart pops up
  async petDog() {
    const d = this.dog, p = this.player, name = state.dog.name;
    const dx = p.x - d.x, dy = p.y - d.y;
    d.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    d.anims.stop(); d.setFrame(['down', 'left', 'right', 'up'].indexOf(d.dir) * 3);
    sfx('wuf'); sfx('heart');
    const h = this.add.image(d.x, d.y - 10, 'heart').setDepth(40);
    this.tweens.add({ targets: h, y: h.y - 10, alpha: 0, duration: 1100, ease: 'Sine.out', onComplete: () => h.destroy() });
    const lines = [
      `Du klapper ${name}. Halen går som en propel.`,
      `${name} snuser grundigt til dine sko. Ingen spor. Endnu.`,
      `${name} kigger op på dig, som om ${name} også vil have en politiskilt.`,
      `Du kradser ${name} bag øret. ${name} lukker øjnene af lykke.`,
      `${name} sætter sig pænt og venter på en godbid. Du har ingen. ${name} tilgiver dig.`,
      `Du hvisker: "Godt makkerskab." ${name} logrer.`,
    ];
    this._pet = ((this._pet ?? Math.floor(Math.random() * lines.length)) + 1) % lines.length;
    await ui.say(null, lines[this._pet]);
  }

  addNpc(key, tx, ty, dir, id, label) {
    const n = this.npcs.create(tx * TS + 8, ty * TS + 8, key, ['down', 'left', 'right', 'up'].indexOf(dir) * 3);
    n.body.setSize(10, 8).setOffset(3, 8); n.setDepth(10 + n.y / 1000); n.baseDir = dir; n.key = key;
    this.interactables.push({ id, x: n.x, y: n.y, label, npc: n });
    return n;
  }

  addObject(id, tx, ty, label) {
    this.interactables.push({ id, x: tx * TS + 8, y: ty * TS + 8, label });
  }

  addNightOverlay(alpha = 0.38, color = 0x0a1030) {
    this.add.rectangle(0, 0, this.mapW * TS, this.mapH * TS, color, alpha).setOrigin(0).setDepth(20);
  }

  addGlow(x, y, scale = 1, alpha = 0.5, tint = 0xffd27a) {
    return this.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setScale(scale).setAlpha(alpha).setTint(tint).setDepth(21);
  }

  addRain() {
    const w = this.mapW * TS;
    this.add.particles(0, 0, 'rain', {
      x: { min: -40, max: w }, y: -10, lifespan: 1600, speedY: { min: 260, max: 320 }, speedX: -50,
      quantity: 3, frequency: 16, alpha: { start: 0.55, end: 0.2 }, rotate: 10,
    }).setDepth(30);
  }

  hudText() {
    const n = unlockedDays();
    const d = currentDay();
    if (d <= n && d <= 24) return `<span class="tag">Dag ${d}</span> · ${DAYS[d].title}`;
    const nx = nextUnlock();
    if (nx) return `<span class="tag">Dagens kapitel er løst</span> · Næste kapitel om ${formatCountdown(nx.at - Date.now())}`;
    if (d === n + 1 && d <= 24) return '<span class="tag">Dagens kapitel er løst</span> · Har du næste kode? Ring til Krogh fra telefonen derhjemme';
    if (d > 24) return '<span class="tag">Sagen er opklaret</span>';
    return '<span class="tag">Venter på næste kapitel</span>';
  }

  update(time) {
    if (!this.playing || !this.player) return;
    if (!this._hudT || time - this._hudT > 500) { this._hudT = time; ui.setHud(this.hudText()); }
    const p = this.player, k = this.keys;
    if (ui.busy) {
      p.setVelocity(0); p.anims.stop(); p.setFrame(['down', 'left', 'right', 'up'].indexOf(p.dir) * 3); this.cool = time + 250;
      // forget key presses made while a dialogue/menu was open (so Esc/T don't reopen it)
      for (const kk of [k.e, k.space, k.enter, k.t, k.esc]) Phaser.Input.Keyboard.JustDown(kk);
      this.updateDog();
      return;
    }

    let vx = 0, vy = 0;
    if (k.left.isDown || k.a.isDown) vx = -1; else if (k.right.isDown || k.d.isDown) vx = 1;
    if (k.up.isDown || k.w.isDown) vy = -1; else if (k.down.isDown || k.s.isDown) vy = 1;
    const speed = 75;
    const len = Math.hypot(vx, vy) || 1;
    p.setVelocity((vx / len) * speed, (vy / len) * speed);
    if (vx || vy) {
      p.dir = vx < 0 ? 'left' : vx > 0 ? 'right' : vy < 0 ? 'up' : 'down';
      if (Math.abs(vy) && !vx) p.dir = vy < 0 ? 'up' : 'down';
      p.anims.play(`player-${p.dir}`, true);
    } else { p.anims.stop(); p.setFrame(['down', 'left', 'right', 'up'].indexOf(p.dir) * 3); }

    p.setDepth(10 + p.y / 1000);
    // find what's in front of the player
    const [dx, dy] = DIRV[p.dir];
    const fx = p.x + dx * 12, fy = p.y + 3 + dy * 12;
    let best = null, bd = 13;
    for (const it of this.interactables) {
      const dd = Math.hypot(it.x - fx, it.y - fy);
      if (dd < bd) { bd = dd; best = it; }
    }
    this.focus = best;
    ui.showPrompt(best ? `${this.promptFor(best)} &nbsp;<b>[E]</b>` : null);

    if (time > this.cool) {
      const J = Phaser.Input.Keyboard.JustDown;
      if (best && (J(k.e) || J(k.space) || J(k.enter))) { this.cool = time + 300; this.use(best); }
      else if (J(k.t)) { openBoard(); }
      else if (J(k.esc)) { window.dispatchEvent(new Event('open-menu')); }
    }
    this.updateDog();
    this.onUpdate?.(time);
  }

  promptFor(it) { return it.label; }

  faceNpc(n) {
    const p = this.player; const dx = p.x - n.x, dy = p.y - n.y;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    n.setFrame(['down', 'left', 'right', 'up'].indexOf(dir) * 3);
  }
}
