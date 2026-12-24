// ✏️ ACTORS: people who move like people (day 24 uses it; any day script can).
//   const C = cast(scene)            once per area
//   await C.walk('emil', [20, 21], { run, slow, face, back, ghost })   finds a way round walls, hedges and other people
//   C.loop('kasper', [['go', 18, 12], ['face', 'down'], ['wait', 2, 5], …])   a little job, over and over, until somebody calls walk()
//   C.chat(['a', 'b', 'c'])          stand and talk: they face each other, one speaks at a time, now and then somebody looks away
//   C.leave('hassan', [42, 22])      walks off and is gone · C.enter('emil', 'emil', 'Emil', [42, 22])   somebody arrives
//   await C.zille([x, y])            Zille walks by herself (in a scene) · await C.scene(async () => { … })   holds the controls meanwhile
// People stop and turn to Zille when she talks to them, wait if she is in the way, and look up when she comes close.
import { ui } from '../ui.js';

const T = 16, px = (t) => t * T + 8, DIRS = ['down', 'left', 'right', 'up'], STEP = [1, 0, 2, 0];
const rnd = (a, b) => a + Math.random() * (b - a);
const toward = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down');
const SPEED = { slow: 27, walk: 44, brisk: 62, run: 104 };

export function cast(scene) {
  const L = scene.layer, A = new Map(); let cutting = 0, dead = false;
  const open = (x, y) => { const t = L.getTileAt(x, y); return !!t && !t.collides; };
  const tile = (s) => [Math.floor(s.x / T), Math.floor(s.y / T)];
  function actor(id) {
    if (A.has(id)) return A.get(id);
    const n = scene.npc(id); if (!n) return null;
    n.mode = null; const a = { id, n, dir: n.dir || 'down', way: null, speed: SPEED.walk, t: Math.random() * 9, home: { x: n.x, y: n.y, dir: n.dir }, tok: 0, idle: rnd(2, 6), stuck: 0, bob: 0 };
    A.set(id, a); return a;
  }
  for (const it of scene.interactables) if (it.npc) actor(it.id);

  // ---------- finding the way: A* over the tiles, no cutting corners, rather round people than through them ----------
  function route(from, to, ghost, me) {
    const [sx, sy] = from, [gx, gy] = to; if (ghost) return [[gx, gy]];
    const busy = new Set(); for (const a of A.values()) if (a !== me && (!a.way || me)) busy.add(tile(a.n).join()); busy.add(tile(scene.player).join());
    const key = (x, y) => y * 512 + x, g = new Map([[key(sx, sy), 0]]), prev = new Map(), q = [[0, sx, sy]];
    const h = (x, y) => Math.max(Math.abs(x - gx), Math.abs(y - gy)); let best = [h(sx, sy), sx, sy], n = 0;
    while (q.length && n++ < 6000) {
      let m = 0; for (let i = 1; i < q.length; i++) if (q[i][0] < q[m][0]) m = i;
      const [, x, y] = q.splice(m, 1)[0]; if (x === gx && y === gy) { best = [0, x, y]; break; }
      if (h(x, y) < best[0]) best = [h(x, y), x, y];
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) {
        if ((!dx && !dy) || !open(x + dx, y + dy)) continue; if (dx && dy && (!open(x + dx, y) || !open(x, y + dy))) continue;
        const X = x + dx, Y = y + dy, c = g.get(key(x, y)) + (dx && dy ? 1.42 : 1) + (busy.has(`${X},${Y}`) && !(X === gx && Y === gy) ? 5 : 0);
        if (c < (g.get(key(X, Y)) ?? 1e9)) { g.set(key(X, Y), c); prev.set(key(X, Y), [x, y]); q.push([c + h(X, Y), X, Y]); }
      }
    }
    const out = []; let p = [best[1], best[2]]; while (p && !(p[0] === sx && p[1] === sy)) { out.unshift(p); p = prev.get(key(...p)); }
    return out.filter((s, i) => { const a = out[i - 1], b = out[i + 1]; return !a || !b || b[0] - s[0] !== s[0] - a[0] || b[1] - s[1] !== s[1] - a[1]; }); // only the turns
  }

  const C = {
    get: actor, has: (id) => !!scene.npc(id),
    walk(id, to, o = {}) {
      const a = actor(id); if (!a || dead) return Promise.resolve();
      a.tok++; a.job = null; a.group = null; a.done?.();
      a.goal = to; a.tries = 0; a.way = route(tile(a.n), to, o.ghost).map(([x, y]) => ({ x: px(x), y: px(y) })); a.speed = (o.run ? SPEED.run : o.slow ? SPEED.slow : o.brisk ? SPEED.brisk : SPEED.walk) * rnd(0.94, 1.06); a.back = o.back; a.ghost = o.ghost; a.stuck = 0; a.busyWay = true;
      return new Promise((r) => { a.done = () => { a.done = null; a.way = null; a.back = false; if (o.face) C.face(id, o.face); r(); }; if (!a.way.length) a.done(); });
    },
    face(id, f) {
      const a = actor(id); if (!a) return;
      if (DIRS.includes(f)) a.dir = f; else { const q = Array.isArray(f) ? { x: px(f[0]), y: px(f[1]) } : f === 'player' ? scene.player : actor(f)?.n; if (q) a.dir = toward(q.x - a.n.x, q.y - a.n.y); }
      a.idle = rnd(3, 7); a.rest = a.dir;
    },
    async loop(id, steps, start = 0) {
      const a = actor(id); if (!a) return; a.tok++; const tok = a.tok, me = {}; a.job = me; let i = start;
      while (!dead && a.job === me) {
        const [k, ...v] = steps[i++ % steps.length];
        if (k === 'go') { a.goal = v; a.tries = 0; a.way = route(tile(a.n), v).map(([x, y]) => ({ x: px(x), y: px(y) })); a.speed = (v[2] === 'slow' ? SPEED.slow : v[2] === 'run' ? 92 : SPEED.walk) * rnd(0.92, 1.08); a.stuck = 0; await new Promise((r) => { a.done = () => { a.done = null; a.way = null; r(); }; if (!a.way.length) a.done(); }); } else if (k === 'face') { C.face(id, v[0]); await C.wait(rnd(0.3, 0.7)); } else if (k === 'wait') await C.wait(rnd(v[0], v[1] ?? v[0])); else if (k === 'do') v[0](a);
        if (tok !== a.tok) return;
      }
    },
    chat(ids) { const g = { ids, who: 0, t: 0 }; const n = ids.map(actor).filter(Boolean); const cx = n.reduce((s, a) => s + a.n.x, 0) / n.length, cy = n.reduce((s, a) => s + a.n.y, 0) / n.length; n.forEach((a) => { a.group = g; a.job = null; a.dir = a.rest = toward(cx - a.n.x, cy - a.n.y); }); },
    enter(key, id, name, at, o = {}) { const n = scene.addNpc(key, at[0], at[1], o.dir || 'down', id, name); if (o.fade) { n.setAlpha(0); scene.tweens.add({ targets: n, alpha: 1, duration: o.fade }); } A.delete(id); return actor(id); },
    async leave(id, to, o = {}) { if (to) await C.walk(id, to, o); const a = A.get(id); if (!a) return; A.delete(id); a.n.it.off = true; scene.interactables = scene.interactables.filter((i) => i !== a.n.it); await new Promise((r) => scene.tweens.add({ targets: a.n, alpha: 0, duration: 260, onComplete: r })); a.n.destroy(); },
    put(id, at, dir) { const a = actor(id); if (!a) return; a.tok++; a.job = null; a.done?.(); a.n.body.reset(px(at[0]), px(at[1])); if (dir) a.dir = a.rest = dir; },
    home(id) { const a = actor(id); return a ? C.walk(id, [Math.floor(a.home.x / T), Math.floor(a.home.y / T)], { face: a.home.dir }) : Promise.resolve(); },
    wait: (s) => new Promise((r) => { let left = s * 1000; const t = () => { if (dead) return r(); left -= 100; if (left <= 0) r(); else setTimeout(t, 100); }; setTimeout(t, 100); }),
    all: (list, max = 9) => Promise.race([Promise.all(list), C.wait(max)]),
    zille(to, o = {}) { const p = scene.player; const w = route(tile(p), to, o.ghost).map(([x, y]) => ({ x: px(x), y: px(y) })); return new Promise((r) => { me = { way: w, speed: o.run ? SPEED.run : 66, t: 0, face: o.face, r }; }); },
    async scene(fn) { cutting++; ui.busy = true; ui.showPrompt(null); try { return await fn(); } finally { cutting--; if (!cutting && !document.querySelector('.dialog:not(.hidden), .modal-back, .d24-black')) ui.busy = false; } },
    look(x, y, ms = 900) { const cam = scene.cameras.main; cam.stopFollow(); cam.pan(px(x), px(y), ms, 'Sine.easeInOut'); return C.wait(ms / 1000); },
    follow(ms = 700) { const cam = scene.cameras.main, p = scene.player; cam.pan(p.x, p.y, ms, 'Sine.easeInOut'); return C.wait(ms / 1000 + 0.05).then(() => { if (!dead) cam.startFollow(p, true, 0.15, 0.15); }); },
  };
  let me = null;

  function step(o, dt, spr) { // one frame along the way; true when it has arrived
    let left = o.speed * dt;
    while (left > 0 && o.way.length) {
      const q = o.way[0], dx = q.x - spr.x, dy = q.y - spr.y, d = Math.hypot(dx, dy);
      if (d > 0.4) { const f = toward(dx, dy); if (Math.abs(Math.abs(dx) - Math.abs(dy)) > 3 || !o.dir) o.dir = o.back ? { left: 'right', right: 'left', up: 'down', down: 'up' }[f] : f; }
      if (d <= left) { spr.body.reset(q.x, q.y); left -= d; o.way.shift(); } else { spr.body.reset(spr.x + (dx / d) * left, spr.y + (dy / d) * left); left = 0; }
    }
    return !o.way.length;
  }
  function tick() {
    if (dead) return; const dt = Math.min(0.05, scene.game.loop.delta / 1000), p = scene.player;
    if (cutting) { ui.busy = true; ui.showPrompt(null); }
    if (me) { p.dir = me.dir || p.dir; me.t += dt; if (step(me, dt, p)) { const m = me; me = null; if (m.face) p.dir = m.face; p.setFrame(DIRS.indexOf(p.dir) * 3); m.r(); } else { p.dir = me.dir; p.setFrame(DIRS.indexOf(p.dir) * 3 + STEP[Math.floor(me.t * 7.5) % 4]); p.setDepth(10 + p.y / 1000); } }
    const talking = ui.busy && !cutting ? scene.focus?.npc : null;
    for (const a of A.values()) {
      const n = a.n; if (!n.scene) { A.delete(a.id); continue; }
      a.t += dt; let moving = false;
      if (talking === n) { a.dir = toward(p.x - n.x, p.y - n.y); a.talked = 1.2; } else if (a.talked > 0) a.talked -= dt; // finishes the talk before walking on
      else if (a.way && a.job && !cutting && Math.hypot(p.x - n.x, p.y - n.y) < 24 && (a.hold = (a.hold || 0) + dt) < 4) a.dir = toward(p.x - n.x, p.y - n.y); // on an errand, but stops for Zille
      else if (a.way) {
        if (Math.hypot(p.x - n.x, p.y - n.y) > 44) a.hold = 0; const q = a.way[0]; let wall = false;
        if (q && !a.ghost && a.stuck < 0.9) { const d = Math.hypot(q.x - n.x, q.y - n.y) || 1, ax = n.x + ((q.x - n.x) / d) * 11, ay = n.y + ((q.y - n.y) / d) * 11; if (Math.hypot(p.x - ax, p.y - ay) < 9) wall = true; else for (const b of A.values()) if (b !== a && !b.ghost && Math.hypot(b.n.x - ax, b.n.y - ay) < 8 && (!b.way || a.id < b.id)) { wall = true; break; } }
        if (wall && a.stuck + dt >= 0.9 && a.tries < 3 && a.goal) { // blocked: look for another way round before squeezing past
          a.tries++; a.stuck = -0.5 - Math.random() * 0.6; const w = route(tile(n), a.goal, false, a); if (w.length) a.way = w.map(([x, y]) => ({ x: px(x), y: px(y) }));
        } else if (wall) { a.stuck += dt; } else { if (a.stuck >= 0.9) a.stuck += dt; if (a.stuck > 1.5) a.stuck = 0; n.body.checkCollision.none = a.stuck >= 0.9 || !!a.ghost; moving = true; if (step(a, dt, n)) { n.body.checkCollision.none = false; a.rest = a.dir; a.done?.(); moving = false; } }
      } else if (a.group) { // a conversation: whoever speaks nods a little, the others look at the speaker
        const g = a.group; if (g.ids[0] === a.id) { g.t -= dt; if (g.t <= 0) { g.t = rnd(1.6, 4); g.who = Math.floor(Math.random() * g.ids.length); } }
        const s = A.get(g.ids[g.who]); if (s === a) a.bob = Math.sin(a.t * 9) > 0.35 ? 1 : 0; else { a.bob = 0; a.idle -= dt; if (a.idle < 0) { a.idle = rnd(1, 3.5); a.dir = s && Math.random() < 0.75 ? toward(s.n.x - n.x, s.n.y - n.y) : a.rest; } }
      } else { // standing: shifts weight, glances around, looks up when Zille comes close
        a.bob = 0; a.idle -= dt; const near = Math.hypot(p.x - n.x, p.y - n.y) < 34;
        if (near && !cutting && !a.still) a.dir = toward(p.x - n.x, p.y - n.y); else if (a.idle < 0) { a.idle = a.glance ? rnd(2.5, 7) : rnd(0.7, 1.6); a.dir = a.glance ? a.rest || a.dir : DIRS[Math.floor(Math.random() * 4)]; a.glance = !a.glance; if (a.still) a.dir = a.rest || a.dir; }
      }
      if (a.dance) a.bob = Math.sin(a.t * 7 + a.n.x) > 0 ? 2 : 0;
      n.dir = n.baseDir = a.dir; n.setFrame(DIRS.indexOf(a.dir) * 3 + (moving ? STEP[Math.floor(a.t * (a.speed / 8.5)) % 4] : 0)); n.displayOriginY = 8 + (moving ? 0 : a.bob); n.setDepth(10 + n.y / 1000);
      if (n.it) { n.it.x = n.x; n.it.y = n.y; }
    }
  }
  scene.events.on('postupdate', tick);
  scene.events.once('shutdown', () => { dead = true; scene.events.off('postupdate', tick); for (const a of A.values()) a.done?.(); });
  return C;
}
