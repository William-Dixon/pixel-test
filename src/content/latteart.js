// ✏️ LATTE ART: she pours the milk herself (content/homeextras.js calls pourArt after the milk step).
// A small fluid toy, seen from above: the cup holds a grid of crema and milk foam.
//   · Hold the mouse (or a finger) down in the cup to pour. The first half of the milk sinks under the crema.
//   · Then the foam comes up: pour in one spot and a white blob grows and pushes the older foam outward into rings.
//   · Move fast and the stream gets thin: it cuts a line and drags the foam with it (the tip of a heart).
//   · Wiggle from side to side while you pull back = the leaves of a rosetta.
// She picks a pattern to try (heart, tulip, rosetta, a paw for the dog, or free art); a faint guide can be shown.
// The result is scored against the pattern, and the picture goes into a little gallery (flags.latteArt, 6 newest).
import { sfx } from '../audio.js';
import { state, save } from '../state.js';

const N = 128, C = N / 2, RAD = 58; // grid size, centre, coffee radius (in cells)
const SCALE = 3; // the canvas shows each cell as 3×3 pixels

export const PATTERNS = [
  { id: 'hjerte', name: 'Hjerte', how: 'Hæld i midten, og hold kanden stille, til en stor hvid cirkel vokser frem. Træk så hurtigt en streg lige ned igennem den.' },
  { id: 'tulipan', name: 'Tulipan', how: 'Hæld tre små klatter oven over hinanden – hver ny klat skubber den forrige foran sig. Træk til sidst en streg op igennem dem alle.' },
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
          <label class="la-g"><input type="checkbox" class="la-guide" checked> Vis skabelon</label>
          <div class="la-fill"><span></span></div><div class="la-phase">Hold musen nede i koppen for at hælde.</div>
          <div class="la-tips">Stille = en klat vokser · Hurtigt = en tynd streg, der trækker skummet med · Vrik = blade</div>
        </div>
        <div class="la-cupwrap"><canvas class="la-cv" width="${N * SCALE + 80}" height="${N * SCALE + 40}"></canvas></div>
      </div>
      <div class="row"><button class="btn ghost reset">Start forfra</button><button class="btn ghost done" disabled>Server den</button></div>`;
    const $ = (q) => root.querySelector(q), cv = $('.la-cv'), g = cv.getContext('2d');
    const off = document.createElement('canvas'); off.width = N; off.height = N; const og = off.getContext('2d'); const img = og.createImageData(N, N);
    // fields: foam (0..1), age (frame it was poured), crema marbling (0..1)
    let foam, age, crema, tmpF, tmpA, tmpC, fill, frame, pouring, P, prev, done, target, quality = milkPts >= 2 ? 1 : milkPts ? 0.85 : 0.62;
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
    $('.reset').onclick = () => { sfx('pour'); reset(); };
    $('.done').onclick = () => finish();

    // ---- pointer: where the pitcher is ----
    const toGrid = (e) => { const r = cv.getBoundingClientRect(), sx = cv.width / r.width; return { x: ((e.clientX - r.left) * sx - 40) / SCALE, y: ((e.clientY - r.top) * sx - 20) / SCALE }; };
    cv.onpointerdown = (e) => { if (done) return; cv.setPointerCapture(e.pointerId); pouring = true; P = toGrid(e); prev = { ...P }; sfx('pour'); };
    cv.onpointermove = (e) => { P = toGrid(e); };
    const up = () => { pouring = false; };
    cv.onpointerup = up; cv.onpointercancel = up; cv.onpointerleave = (e) => { if (!e.buttons) up(); };

    // ---- the physics: move the fields by a displacement (sampled backwards), then add fresh foam ----
    function step() {
      if (!pouring || done || !P) { prev = P ? { ...P } : prev; return; }
      frame++;
      const vx = P.x - prev.x, vy = P.y - prev.y, speed = Math.hypot(vx, vy);
      prev = { ...P };
      const inCup = Math.hypot(P.x - C, P.y - C) < RAD - 2;
      const thin = speed > 1.3; // moving fast: a thin stream that cuts and drags
      const foamy = fill >= 0.45; // the first half sinks under the crema
      fill = Math.min(1, fill + (inCup ? (thin ? 0.0016 : 0.0034) : 0.001));
      if (!inCup) return;
      const push = foamy ? (thin ? 0.25 : 0.95) : 0.55, r0 = foamy ? 7 : 10;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy) + 0.001;
        if (Math.hypot(x - C, y - C) > RAD + 1) { tmpF[i] = 0; tmpA[i] = 0; tmpC[i] = crema[i]; continue; }
        // outward push from the stream, and (when fast) a drag along the movement
        let ux = (dx / d) * push * (r0 / (d + r0)) * Math.exp(-d / 34), uy = (dy / d) * push * (r0 / (d + r0)) * Math.exp(-d / 34);
        if (thin) { const w = Math.exp(-(d * d) / 22); ux += vx * 0.85 * w; uy += vy * 0.85 * w; }
        const sx = x - ux, sy = y - uy;
        tmpF[i] = sample(foam, sx, sy); tmpA[i] = sample(age, sx, sy); tmpC[i] = sample(crema, sx, sy);
      }
      [foam, tmpF] = [tmpF, foam]; [age, tmpA] = [tmpA, age]; [crema, tmpC] = [tmpC, crema];
      if (foamy) {
        const rd = thin ? 1.4 : 3.2 + Math.min(1.5, frame * 0.004);
        for (let y = Math.floor(P.y - rd - 1); y <= P.y + rd + 1; y++) for (let x = Math.floor(P.x - rd - 1); x <= P.x + rd + 1; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          const d = Math.hypot(x - P.x, y - P.y); if (d > rd) continue;
          const i = y * N + x, a = (1 - d / (rd + 0.5)) * quality;
          foam[i] = Math.max(foam[i], a + (thin ? 0 : 0.35));
          if (a > 0.45) age[i] = frame; // the newest milk is on top: it sets the time this spot was poured (the lines come from that)
        }
      } else for (let i = 0; i < N * N; i++) crema[i] = Math.min(1, crema[i] + 0.0012); // the crema gets lighter
      if (fill >= 0.85 && $('.done').disabled) { $('.done').disabled = false; $('.done').classList.remove('ghost'); }
      if (fill >= 1) { pouring = false; done = true; sfx('clue'); $('.done').disabled = false; $('.done').classList.remove('ghost'); }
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
        let line = 0;
        if (fo > 0.5 && x < N - 1 && y < N - 1) {
          const b = Math.floor(age[i] / 22), bx = Math.floor(age[i + 1] / 22), by = Math.floor(age[i + N] / 22);
          if ((foam[i + 1] > 0.5 && bx !== b && Math.abs(age[i + 1] - age[i]) > 4) || (foam[i + N] > 0.5 && by !== b && Math.abs(age[i + N] - age[i]) > 4)) line = 0.34;
        }
        if (fo > 0.02 && fo < 0.55) { R *= 0.82; G *= 0.8; B *= 0.8; } // a darker crema edge hugs the foam
        const fr = 246 - line * 70, fg = 238 - line * 95, fb = 224 - line * 120;
        R = R * (1 - fo) + fr * fo; G = G * (1 - fo) + fg * fo; B = B * (1 - fo) + fb * fo;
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
      if (P && !done) {
        const px = 40 + P.x * SCALE, py = 20 + P.y * SCALE;
        if (pouring) { g.strokeStyle = '#f6eee0'; g.lineWidth = Math.hypot(P.x - (prev?.x ?? P.x), P.y - (prev?.y ?? P.y)) > 1.3 ? 2 : 5; g.beginPath(); g.moveTo(px, py - 34); g.lineTo(px, py); g.stroke(); }
        g.fillStyle = '#c9cdd3'; g.beginPath(); g.moveTo(px - 18, py - 70); g.lineTo(px + 18, py - 70); g.lineTo(px + 14, py - 36); g.lineTo(px + 2, py - 30); g.lineTo(px - 14, py - 36); g.closePath(); g.fill();
        g.fillStyle = '#eef1f5'; g.fillRect(px - 14, py - 68, 6, 26);
        g.strokeStyle = '#8b8f99'; g.lineWidth = 3; g.beginPath(); g.arc(px + 22, py - 56, 8, -1.4, 1.4); g.stroke();
      }
      // the fill gauge
      $('.la-fill span').style.width = `${Math.round(fill * 100)}%`;
      $('.la-phase').textContent = done ? 'Koppen er fuld! Tryk "Server den".' : fill < 0.45 ? 'Hæld højt: mælken synker ned under cremaen og fylder koppen.' : 'Sænk kanden – nu kommer skummet op! Tegn mønsteret.';
    }
    let raf;
    const loop = (t) => { step(); draw(t); raf = requestAnimationFrame(loop); };

    // ---- the verdict ----
    function finish() {
      cancelAnimationFrame(raf); draw();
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
