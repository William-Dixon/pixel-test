// ✏️ LATTE ART: she pours the milk herself (content/homeextras.js calls pourArt after the milk step).
// A small fluid toy, seen from above: the cup holds a grid of crema and milk foam.
//   · Hold the mouse (or a finger) down in the cup to pour. The first half of the milk sinks under the crema.
//   · Then the foam comes up: pour in one spot and a white blob grows and pushes the older foam outward into rings.
//   · Move fast and the stream gets thin: it cuts a line and drags the foam with it (the tip of a heart).
//   · Lift the jug (hold Shift, the right mouse button or the "Løft kanden" button): a thin, high stream that sinks
//     instead of adding foam – it only drags. Pour and drag through the layers at the end (tulip, rosetta, heart).
//   · The foam flows forward, away from the jug (up in the cup): a new blob poured behind an older one pushes it
//     forward into a crescent. Several in a row = the nested layers of a tulip.
//   · Wiggle from side to side while you pull back = the leaves of a rosetta.
//   · The etching pick ("Pind"): drag it through the surface without pouring. It pulls the foam and the brown crema
//     along with it, so a stroke from brown into white drags a brown thread in (flowers, stars, hearts in a ring).
//     It also works once the cup is full.
// She picks a pattern to try (heart, tulip, rosetta, a paw for the dog, or free art); a faint guide can be shown.
// The result is scored against the pattern, and the picture goes into a little gallery (flags.latteArt, 6 newest).
import { sfx } from '../audio.js';
import { state, save } from '../state.js';

const N = 128, C = N / 2, RAD = 58; // grid size, centre, coffee radius (in cells)
const SCALE = 3; // the canvas shows each cell as 3×3 pixels

export const PATTERNS = [
  { id: 'hjerte', name: 'Hjerte', how: 'Hæld i midten, og hold kanden stille, til en stor hvid cirkel vokser frem. Træk så hurtigt en streg lige ned igennem den.' },
  { id: 'tulipan', name: 'Tulipan', how: '1) Hæld højt i midten, til koppen er halvt fuld. 2) Sænk kanden, og hæld en klat midt i koppen. 3) Stop, ryk lidt ned (tættere på dig), og hæld en ny klat lige bag den første – den skubber den forrige frem i en bue. Gør det 3–4 gange. 4) Løft kanden (hold Shift), og træk en streg op gennem alle lagene.' },
  { id: 'rosetta', name: 'Rosetta', how: 'Vrik kanden fra side til side, mens du langsomt bevæger dig opad i koppen. Træk til sidst en hurtig streg tilbage gennem bladene.' },
  { id: 'pote', name: 'Hundepote', how: 'For de modige: én stor klat til trædepuden og fire små klatter til tæerne ovenover. Hunden vil elske det.' },
  { id: 'fri', name: 'Fri kunst', how: 'Ingen regler. Hæld, træk og vrik, som du vil. William gætter bagefter, hvad det forestiller.' },
];

// ---------- the pattern masks (true = foam should be here); y grows downward, the handle is to the right ----------
function mask(id) {
  const m = new Uint8Array(N * N);
  const set = (fn) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (fn(x - C, y - C)) m[y * N + x] = 1; };
  if (id === 'hjerte') set((x, y) => { const X = x / 30, Y = -(y - 4) / 30; return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0; });
  if (id === 'tulipan') set((x, y) => [[18, 13, 9], [-2, 17, 10], [-22, 21, 11]].some(([cy, rx, ry]) => (x * x) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry) <= 1) || (Math.abs(x) <= 1.5 && y > -40 && y < 36));
  if (id === 'rosetta') set((x, y) => { if (y < -40 || y > 38) return false; const w = 30 * (1 - (y + 40) / 90) + 6, k = ((y + 40) % 11) / 11; return Math.abs(x) <= w * (0.55 + 0.45 * Math.sin(k * Math.PI)) || Math.abs(x) <= 1.5; });
  if (id === 'pote') set((x, y) => ((x * x) / 400 + ((y - 14) * (y - 14)) / 300 <= 1) || [[-22, -10], [-8, -22], [8, -22], [22, -10]].some(([cx, cy]) => (x - cx) ** 2 + (y - cy) ** 2 <= 64));
  return m;
}

export function pourArt(root, { drink, milkPts = 2 }) {
  return new Promise((resolve) => {
    let pat = PATTERNS.find((p) => p.id === ({ hjerte: 'hjerte', tulipan: 'tulipan', rosetta: 'rosetta' }[drink.art])) || PATTERNS[0];
    let guide = true;
    root.innerHTML = `<div class="la">
        <div class="la-side">
          <div class="la-h">Latte art · ${drink.name}</div>
          <div class="la-pats">${PATTERNS.map((p) => `<button class="la-pat" data-p="${p.id}">${p.name}</button>`).join('')}</div>
          <p class="la-how"></p>
          <div class="la-tools"><button class="la-tool on" data-t="kande">🥛 Kande</button><button class="la-tool" data-t="pind">🪡 Pind</button><button class="la-lift" title="Eller hold Shift / højre musetast">⬆ Løft kanden</button></div>
          <label class="la-g"><input type="checkbox" class="la-guide" checked> Vis skabelon</label>
          <div class="la-fill"><span></span></div><div class="la-phase">Hold musen nede i koppen for at hælde.</div>
          <div class="la-tips">Kande: stille = en klat vokser og flyder frem · en ny klat bag en gammel skubber den frem i en bue · vrik = blade.<br>Løft kanden (hold <b>Shift</b> eller højre musetast): en tynd stråle, der kun trækker – træk den gennem lagene til sidst.<br>Pind: træk gennem overfladen – fra brunt ind i hvidt trækker den kaffe med (blomster!). Tast <b>P</b> skifter.</div>
        </div>
        <div class="la-cupwrap"><canvas class="la-cv" width="${N * SCALE + 80}" height="${N * SCALE + 40}"></canvas></div>
      </div>
      <div class="row"><button class="btn ghost reset">Start forfra</button><button class="btn ghost done" disabled>Server den</button></div>`;
    const $ = (q) => root.querySelector(q), cv = $('.la-cv'), g = cv.getContext('2d');
    const off = document.createElement('canvas'); off.width = N; off.height = N; const og = off.getContext('2d'); const img = og.createImageData(N, N);
    // fields: foam (0..1), age (frame it was poured), crema marbling (0..1)
    let foam, age, crema, tmpF, tmpA, tmpC, fill, frame, pouring, P, prev, done, target, quality = milkPts >= 2 ? 1 : milkPts ? 0.85 : 0.62;
    let stroke = 1, tool = 'kande', liftKey = false, liftBtn = false, liftMouse = false;
    const lifted = () => liftKey || liftBtn || liftMouse;
    const setTool = (t) => { tool = t; root.querySelectorAll('.la-tool').forEach((b) => b.classList.toggle('on', b.dataset.t === t)); cv.style.cursor = t === 'pind' ? 'crosshair' : ''; };
    const reset = () => {
      foam = new Float32Array(N * N); age = new Float32Array(N * N); crema = new Float32Array(N * N);
      tmpF = new Float32Array(N * N); tmpA = new Float32Array(N * N); tmpC = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) { // tiger-striped crema: soft swirls and a fine speckle
        const x = i % N, y = (i / N) | 0;
        crema[i] = 0.5 + 0.09 * Math.sin(x * 0.11 + y * 0.07 + Math.sin(y * 0.05) * 3) + 0.07 * Math.sin(y * 0.13 - x * 0.04 + Math.cos(x * 0.06) * 2) + (Math.random() - 0.5) * 0.08;
      }
      fill = 0; frame = 0; pouring = false; P = null; prev = null; done = false;
      $('.done').disabled = true;
    };
    const pickPat = (id) => {
      pat = PATTERNS.find((p) => p.id === id); target = pat.id === 'fri' ? null : mask(pat.id);
      root.querySelectorAll('.la-pat').forEach((b) => b.classList.toggle('on', b.dataset.p === pat.id));
      $('.la-how').textContent = pat.how;
    };
    root.querySelectorAll('.la-pat').forEach((b) => b.onclick = () => { sfx('click'); pickPat(b.dataset.p); reset(); });
    $('.la-guide').onchange = (e) => { guide = e.target.checked; };
    root.querySelectorAll('.la-tool').forEach((b) => b.onclick = () => { sfx('click'); setTool(b.dataset.t); });
    const keyP = (e) => { if (!root.isConnected) return window.removeEventListener('keydown', keyP); if (e.key === 'p' || e.key === 'P') setTool(tool === 'pind' ? 'kande' : 'pind'); };
    window.addEventListener('keydown', keyP);
    const keyShift = (e) => { if (!root.isConnected) { window.removeEventListener('keydown', keyShift); window.removeEventListener('keyup', keyShift); return; } if (e.key === 'Shift') liftKey = e.type === 'keydown'; };
    window.addEventListener('keydown', keyShift); window.addEventListener('keyup', keyShift);
    $('.la-lift').onclick = () => { liftBtn = !liftBtn; $('.la-lift').classList.toggle('on', liftBtn); sfx('click'); };
    cv.oncontextmenu = (e) => e.preventDefault();
    $('.reset').onclick = () => { sfx('pour'); reset(); };
    $('.done').onclick = () => finish();

    // ---- pointer: where the pitcher is ----
    const toGrid = (e) => { const r = cv.getBoundingClientRect(), sx = cv.width / r.width; return { x: ((e.clientX - r.left) * sx - 40) / SCALE, y: ((e.clientY - r.top) * sx - 20) / SCALE }; };
    cv.onpointerdown = (e) => { if (done && tool !== 'pind') return; cv.setPointerCapture(e.pointerId); pouring = true; liftMouse = e.button === 2; stroke++; P = toGrid(e); prev = { ...P }; if (tool === 'kande') sfx('pour'); };
    cv.onpointermove = (e) => { P = toGrid(e); };
    const up = () => { pouring = false; liftMouse = false; };
    cv.onpointerup = up; cv.onpointercancel = up; cv.onpointerleave = (e) => { if (!e.buttons) up(); };

    // ---- the physics: move the fields by a displacement (sampled backwards), then add fresh foam ----
    // the pick: no milk, it only drags the surface along. Long moves are cut into short steps, so the line stays thin and smooth.
    // carry the surface along a short segment (ax,ay)+(vx,vy): near the segment everything moves with it,
    // the core fully, the edge a little (sig = how wide, k = how strongly)
    function dragSeg(ax, ay, vx, vy, sig, k) {
      const bx = ax + vx, by = ay + vy, R0 = Math.ceil(sig * 3.2) + 2;
      const x0 = Math.max(1, Math.floor(Math.min(ax, bx) - R0)), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx) + R0));
      const y0 = Math.max(1, Math.floor(Math.min(ay, by) - R0)), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by) + R0));
      const s2 = sig * sig * 2;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (Math.hypot(x - C, y - C) > RAD) { tmpF[i] = foam[i]; tmpA[i] = age[i]; tmpC[i] = crema[i]; continue; }
        const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1)));
        const d = Math.hypot(x - (ax + vx * t), y - (ay + vy * t));
        const w = Math.min(1, k * (Math.exp(-(d * d) / s2) + 0.22 * Math.exp(-(d * d) / (s2 * 5))));
        const sx = x - vx * w, sy = y - vy * w;
        tmpF[i] = sample(foam, sx, sy); tmpA[i] = sample(age, sx, sy); tmpC[i] = sample(crema, sx, sy);
      }
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * N + x; foam[i] = tmpF[i]; age[i] = tmpA[i]; crema[i] = tmpC[i]; }
    }
    // the pick: no milk, it only drags the surface along. Long moves are cut into short steps, so the line stays thin and smooth.
    function etch() {
      const dx = P.x - prev.x, dy = P.y - prev.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.9));
      for (let k = 0; k < n; k++) dragSeg(prev.x + (dx * k) / n, prev.y + (dy * k) / n, dx / n, dy / n, 1.3, 1);
      prev = { ...P };
    }
    function step() {
      if (pouring && P && tool === 'pind') return etch();
      if (!pouring || done || !P) { prev = P ? { ...P } : prev; return; }
      frame++;
      const vx = P.x - prev.x, vy = P.y - prev.y, speed = Math.hypot(vx, vy);
      const from = { ...prev };
      prev = { ...P };
      const inCup = Math.hypot(P.x - C, P.y - C) < RAD - 2;
      const thin = lifted() || speed > 1.3; // the jug lifted, or moving fast: a thin stream that cuts and drags
      const foamy = fill >= 0.45; // the first half sinks under the crema
      fill = Math.min(1, fill + (inCup ? (!foamy ? 0.0034 : thin ? 0.0009 : 0.0015) : 0.001)); // the foam part lasts longer: time to draw
      if (!inCup) return;
      // the moving stream carries the surface with it: through the foam it drags the white along, and from the brown
      // into the white it pulls a brown thread in after it (that is how hearts get their tip and flowers their petals)
      if (speed > 0.05) {
        const n = Math.max(1, Math.ceil(speed / 0.9)), sig = foamy ? (thin ? 1.5 : 2.4) : 3, k = foamy ? (thin ? 1 : 0.8) : 0.5;
        for (let j = 0; j < n; j++) {
          const ax = from.x + (vx * j) / n, ay = from.y + (vy * j) / n;
          dragSeg(ax, ay, vx / n, vy / n, sig, k);
          if (foamy && thin) addMilk(ax, ay, 0.9, 0.5); // a thin stream leaves only a thread of milk
        }
      }
      const push = foamy ? (thin ? 0.12 : Math.max(0.45, 1.4 - speed * 0.5)) : 0.55, r0 = foamy ? 10 : 10; // ✏️ how much the white spreads
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy) + 0.001;
        if (Math.hypot(x - C, y - C) > RAD + 1) { tmpF[i] = 0; tmpA[i] = 0; tmpC[i] = crema[i]; continue; }
        // outward push from the stream, and (when fast) a drag along the movement
        let ux = (dx / d) * push * (r0 / (d + r0)) * Math.exp(-d / (foamy ? 46 : 34)), uy = (dy / d) * push * (r0 / (d + r0)) * Math.exp(-d / (foamy ? 46 : 34));
        // the foam flows forward, away from the jug (up in the cup) – mostly what's in front of the stream
        if (foamy && !thin) { uy -= push * 0.55 * Math.exp(-d / 22) * (dy < 0 ? 1 : 0.35); if (dy > 0) { ux *= 0.7; uy *= 0.45; } }
        const sx = x - ux, sy = y - uy;
        tmpF[i] = sample(foam, sx, sy); tmpA[i] = sample(age, sx, sy); tmpC[i] = sample(crema, sx, sy);
      }
      [foam, tmpF] = [tmpF, foam]; [age, tmpA] = [tmpA, age]; [crema, tmpC] = [tmpC, crema];
      if (foamy && !thin) addMilk(P.x, P.y, Math.max(2.2, 4 + Math.min(1.8, frame * 0.005) - speed * 1.2), 1);
      else if (!foamy) for (let i = 0; i < N * N; i++) crema[i] = Math.min(1, crema[i] + 0.0012); // the crema gets lighter
      if (fill >= 0.85 && $('.done').disabled) { $('.done').disabled = false; $('.done').classList.remove('ghost'); }
      if (fill >= 1) { pouring = false; done = true; sfx('clue'); $('.done').disabled = false; $('.done').classList.remove('ghost'); }
    }
    // fresh milk foam on top at (px,py): rd = radius, amt = how much
    function addMilk(px, py, rd, amt) {
      for (let y = Math.floor(py - rd - 1); y <= py + rd + 1; y++) for (let x = Math.floor(px - rd - 1); x <= px + rd + 1; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const d = Math.hypot(x - px, y - py); if (d > rd) continue;
        const i = y * N + x, a = (1 - d / (rd + 0.5)) * quality;
        foam[i] = Math.max(foam[i], amt < 1 ? a * amt : a + 0.35);
        if (a > 0.45) age[i] = stroke * 2000 + (frame % 2000); // the newest milk is on top: which pour (stroke) and when – the lines come from that
      }
    }
    const sample = (f, x, y) => {
      if (x < 0 || y < 0 || x >= N - 1 || y >= N - 1) return 0;
      const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * N + x0;
      return f[i] * (1 - fx) * (1 - fy) + f[i + 1] * fx * (1 - fy) + f[i + N] * (1 - fx) * fy + f[i + N + 1] * fx * fy;
    };

    // ---- drawing: crema, foam, the thin brown lines between pours, the cup, the pitcher ----
    function draw(t) {
      const d = img.data, light = Math.max(0, fill - 0.1) * 0.6;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, o = i * 4, r = Math.hypot(x - C, y - C);
        if (r > RAD) { d[o + 3] = 0; continue; }
        const rim = Math.max(0, (r - RAD + 9) / 9), cr = crema[i];
        let R = 100 + cr * 60 + light * 60 - rim * 40, G = 58 + cr * 38 + light * 40 - rim * 28, B = 26 + cr * 20 + light * 25 - rim * 14;
        const fo = Math.min(1, Math.max(0, (foam[i] - 0.3) / 0.3));
        // the thin brown lines of latte art: where milk poured at different moments meets (bands of 22 frames)
        // where two pours meet: a brown band of crema squeezed between the layers (2 cells wide); inside one pour: faint rings
        let line = 0;
        if (fo > 0.5 && x > 1 && y > 1 && x < N - 2 && y < N - 2) {
          const L = Math.round(age[i] / 2000);
          for (const o of [1, -1, N, -N, 2, -2, 2 * N, -2 * N]) if (foam[i + o] > 0.5 && Math.abs(age[i + o] / 2000 - L) > 0.35) { line = Math.abs(o) < 2 || Math.abs(o) === N ? 0.85 : Math.max(line, 0.55); if (line > 0.8) break; }
          if (!line) {
            const b = Math.floor((age[i] % 2000) / 22), bx = Math.floor((age[i + 1] % 2000) / 22), by = Math.floor((age[i + N] % 2000) / 22);
            if ((foam[i + 1] > 0.5 && bx !== b) || (foam[i + N] > 0.5 && by !== b)) line = 0.12;
          }
        }
        if (fo > 0.02 && fo < 0.55) { R *= 0.82; G *= 0.8; B *= 0.8; } // a darker crema edge hugs the foam
        const fw = fo * (1 - line); // a line lets the crema show through
        R = R * (1 - fw) + 246 * fw; G = G * (1 - fw) + 238 * fw; B = B * (1 - fw) + 224 * fw;
        d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255;
      }
      og.putImageData(img, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      const cx = 40 + C * SCALE, cy = 20 + C * SCALE, cupR = (RAD + 9) * SCALE;
      // saucer, cup and handle
      g.fillStyle = '#00000055'; g.beginPath(); g.arc(cx + 6, cy + 8, cupR + 14, 0, 7); g.fill();
      g.fillStyle = '#e9e4da'; g.beginPath(); g.arc(cx, cy, cupR + 14, 0, 7); g.fill();
      g.strokeStyle = '#e4e0d6'; g.lineWidth = 22; g.beginPath(); g.arc(cx + cupR + 8, cy, 26, -1.2, 1.2); g.stroke();
      g.fillStyle = '#fbf8f2'; g.beginPath(); g.arc(cx, cy, cupR, 0, 7); g.fill();
      g.fillStyle = '#d9d3c6'; g.beginPath(); g.arc(cx, cy, cupR - 4, 0, 7); g.fill();
      g.imageSmoothingEnabled = true; g.drawImage(off, 40, 20, N * SCALE, N * SCALE);
      // the guide: a faint dashed outline of the pattern
      if (guide && target && !done) {
        g.fillStyle = '#ffffff'; g.globalAlpha = 0.22;
        for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (target[i] && (!target[i - 1] || !target[i + 1] || !target[i - N] || !target[i + N]) && (x + y) % 3) g.fillRect(40 + x * SCALE, 20 + y * SCALE, SCALE, SCALE); }
        g.globalAlpha = 1;
      }
      // the pitcher and its stream
      if (P && tool === 'pind') {
        const px = 40 + P.x * SCALE, py = 20 + P.y * SCALE;
        g.strokeStyle = '#3a2a1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 34, py - 58); g.stroke();
        g.strokeStyle = '#c9cdd3'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 8, py - 14); g.stroke();
      } else if (P && !done) {
        const px = 40 + P.x * SCALE, py = 20 + P.y * SCALE;
        const hi = lifted() ? 26 : 0;
        if (pouring) { g.strokeStyle = '#f6eee0'; g.lineWidth = hi || Math.hypot(P.x - (prev?.x ?? P.x), P.y - (prev?.y ?? P.y)) > 1.3 ? 2 : 5; g.beginPath(); g.moveTo(px, py - 34 - hi); g.lineTo(px, py); g.stroke(); }
        g.save(); g.translate(0, -hi);
        g.fillStyle = '#c9cdd3'; g.beginPath(); g.moveTo(px - 18, py - 70); g.lineTo(px + 18, py - 70); g.lineTo(px + 14, py - 36); g.lineTo(px + 2, py - 30); g.lineTo(px - 14, py - 36); g.closePath(); g.fill();
        g.fillStyle = '#eef1f5'; g.fillRect(px - 14, py - 68, 6, 26);
        g.strokeStyle = '#8b8f99'; g.lineWidth = 3; g.beginPath(); g.arc(px + 22, py - 56, 8, -1.4, 1.4); g.stroke();
        g.restore();
      }
      // the fill gauge
      $('.la-fill span').style.width = `${Math.round(fill * 100)}%`;
      $('.la-phase').textContent = done ? 'Koppen er fuld! Pynt med pinden – eller tryk "Server den".' : tool === 'pind' ? 'Pind: træk gennem skummet. Fra brunt ind i hvidt = en brun tråd.' : lifted() && fill >= 0.45 ? 'Kanden er løftet: en tynd stråle, der trækker. Træk gennem lagene.' : fill < 0.45 ? 'Hæld højt: mælken synker ned under cremaen og fylder koppen.' : 'Sænk kanden – nu kommer skummet op! Tegn mønsteret.';
    }
    let raf;
    const loop = (t) => { step(); draw(t); raf = requestAnimationFrame(loop); };

    // ---- the verdict ----
    function finish() {
      cancelAnimationFrame(raf); window.removeEventListener('keydown', keyP); window.removeEventListener('keydown', keyShift); window.removeEventListener('keyup', keyShift); draw();
      let inter = 0, uni = 0, white = 0;
      for (let i = 0; i < N * N; i++) { const a = foam[i] > 0.5; if (a) white++; if (target) { const b = target[i]; if (a && b) inter++; if (a || b) uni++; } }
      const iou = target ? inter / Math.max(1, uni) : 0;
      const stars = white < 250 ? 1 : !target ? Math.min(5, 3 + (white > 1500) + (white > 3000)) : iou > 0.56 ? 5 : iou > 0.46 ? 4 : iou > 0.34 ? 3 : iou > 0.2 ? 2 : 1;
      // a small round picture of the cup for the gallery and the serving screen
      const pic = document.createElement('canvas'); pic.width = pic.height = 96; const pg = pic.getContext('2d');
      pg.fillStyle = '#fbf8f2'; pg.beginPath(); pg.arc(48, 48, 47, 0, 7); pg.fill();
      pg.save(); pg.beginPath(); pg.arc(48, 48, 41, 0, 7); pg.clip(); pg.imageSmoothingEnabled = true; pg.drawImage(off, C - RAD, C - RAD, RAD * 2, RAD * 2, 7, 7, 82, 82); pg.restore();
      const url = pic.toDataURL('image/jpeg', 0.82);
      const list = [{ img: url, p: pat.id, s: stars }, ...(state.flags.latteArt || [])].slice(0, 6);
      state.flags.latteArt = list; save();
      resolve({ img: url, stars, pattern: pat, iou, white });
    }

    pickPat(pat.id); reset(); raf = requestAnimationFrame(loop);
  });
}

// the gallery: the six newest cups
export function galleryHtml() {
  const l = state.flags.latteArt || [];
  if (!l.length) return '<p class="la-empty">Ingen kopper endnu. Lav en cappuccino, latte eller flat white, og hæld selv mønsteret.</p>';
  return `<div class="la-gal">${l.map((c) => `<figure><img src="${c.img}" alt=""><figcaption>${(PATTERNS.find((p) => p.id === c.p) || PATTERNS[4]).name} ${'★'.repeat(c.s)}</figcaption></figure>`).join('')}</div>`;
}
