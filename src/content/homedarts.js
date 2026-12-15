// ✏️ Darts at home (Lærkevej 10): the dartboard hangs on the living-room wall where the calendar used to be.
// Proper darts for two players: 101 / 301 / 501, three darts per turn, bust rules, optional double out.
// Player 2 is either a real person on the same keyboard (you take turns) or a robot (Let / Mellem / Svær).
// Aiming is the same as at Bodega Kronen (day 15): a yellow line sweeps across – stop it – then a white line sweeps up and down.
import { ui } from '../ui.js';
import { state, save } from '../state.js';
import { sfx } from '../audio.js';

const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// where a dart landed (dx, dy in units of the board radius: 1 = outer edge of the double ring)
function hit(dx, dy) {
  const r = Math.hypot(dx, dy);
  if (r > 1) return { pts: 0, mult: 0, label: 'Ved siden af' };
  if (r < 0.06) return { pts: 50, mult: 2, label: 'BULLSEYE · 50' }; // counts as a double for double out
  if (r < 0.13) return { pts: 25, mult: 1, label: 'Bull · 25' };
  const seg = ORDER[Math.floor(((Math.atan2(dx, -dy) * 180 / Math.PI + 360 + 9) % 360) / 18)];
  if (r > 0.55 && r < 0.64) return { pts: seg * 3, mult: 3, label: `Triple ${seg} · ${seg * 3}` };
  if (r > 0.92) return { pts: seg * 2, mult: 2, label: `Double ${seg} · ${seg * 2}` };
  return { pts: seg, mult: 1, label: `${seg}` };
}
// the centre of a segment's ring, for the computer's aim
function aimAt(seg, mult) {
  if (seg === 50) return [0, 0];
  if (seg === 25) return [0, -0.095];
  const a = ORDER.indexOf(seg) * 18 * Math.PI / 180, rr = mult === 3 ? 0.595 : mult === 2 ? 0.96 : 0.4;
  return [Math.sin(a) * rr, -Math.cos(a) * rr];
}
// what William aims for with `left` points to go
function williamTarget(left, dbl) {
  if (dbl) {
    if (left === 50) return [50, 2];
    if (left <= 40 && left % 2 === 0) return [left / 2, 2];
    if (left <= 41) return [1, 1]; // odd: leave an even number
    if (left <= 60) return [left - 40, 1]; // leave D20
  } else if (left <= 20) return [left, 1];
  else if (left <= 40 && left % 2 === 0) return [left / 2, 2];
  else if (left <= 60 && left % 3 === 0) return [left / 3, 3];
  return [20, 3];
}
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

let last = null; // remembers the settings between games this evening

export function homeDarts() {
  return new Promise((resolve) => {
    const S = 340, C = S / 2, RB = 132;
    const m = ui.modal(`<div class="hd"></div>`, 'd15 d15-wide hd-modal');
    const root = m.box.querySelector('.hd');
    let raf = 0, keyOn = false;
    // keep the game world paused while the board is open (another message closing must not wake it up behind us)
    const hold = setInterval(() => { ui.busy = true; }, 100);
    const stopAll = () => { cancelAnimationFrame(raf); if (keyOn) window.removeEventListener('keydown', key); keyOn = false; };
    const close = () => { stopAll(); clearInterval(hold); m.close(); resolve(); };

    // ---------- setup ----------
    const setup = () => {
      const o = last || { p1: state.name || 'Zille', p2: 'William', start: 301, dbl: false, cpu: false, level: 1 };
      root.innerHTML = `<h2>🎯 Dart på Lærkevej</h2>
        <div class="hd-setup">
          <label>Spiller 1 <input class="p1" maxlength="14" value="${esc(o.p1)}"></label>
          <div class="hd-row">Spiller 2 er ${[['person', '👤 En rigtig spiller'], ['robot', '🤖 En robot']].map(([k, t]) => `<button class="d15-opt hd-who ${(k === 'robot') === o.cpu ? 'right' : ''}" data-k="${k}">${t}</button>`).join('')}</div>
          <label>Spiller 2 <input class="p2" maxlength="14" value="${esc(o.p2)}"></label>
          <div class="hd-row hd-lvl ${o.cpu ? '' : 'hidden'}">Robotten er ${['Let', 'Mellem', 'Svær'].map((t, i) => `<button class="d15-opt hd-level ${i === o.level ? 'right' : ''}" data-i="${i}">${t}</button>`).join('')}</div>
          <div class="hd-row">Start på ${[101, 301, 501].map((n) => `<button class="d15-opt hd-start ${n === o.start ? 'right' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
          <label class="hd-chk"><input type="checkbox" class="dbl" ${o.dbl ? 'checked' : ''}> Double out (sidste pil skal ramme en double eller bullseye)</label>
          <p class="muted">Hver spiller kaster 3 pile pr. tur og trækker fra sin score. Den første, der rammer præcis 0, vinder. Kommer du under 0 (eller på 1 med double out), er det <b>bust</b>: turen tæller ikke.</p>
        </div>
        <div class="row"><button class="btn ghost no">Luk</button><button class="btn go">Start kampen</button></div>`;
      let start = o.start, cpu = o.cpu, level = o.level ?? 1;
      root.querySelectorAll('.hd-who').forEach((b) => { b.onclick = () => {
        cpu = b.dataset.k === 'robot'; sfx('click');
        root.querySelectorAll('.hd-who').forEach((x) => x.classList.toggle('right', x === b));
        root.querySelector('.hd-lvl').classList.toggle('hidden', !cpu);
        const p2 = root.querySelector('.p2'); // suggest a name, but keep one she typed herself
        if (cpu && /^(william|spiller 2)?$/i.test(p2.value.trim())) p2.value = 'Robo-William';
        if (!cpu && /^robo-william$/i.test(p2.value.trim())) p2.value = 'William';
      }; });
      root.querySelectorAll('.hd-level').forEach((b) => { b.onclick = () => { level = +b.dataset.i; sfx('click'); root.querySelectorAll('.hd-level').forEach((x) => x.classList.toggle('right', x === b)); }; });
      root.querySelectorAll('.hd-start').forEach((b) => { b.onclick = () => { start = +b.dataset.n; root.querySelectorAll('.hd-start').forEach((x) => x.classList.toggle('right', x === b)); sfx('click'); }; });
      root.querySelector('.no').onclick = close;
      root.querySelector('.go').onclick = () => {
        last = {
          p1: root.querySelector('.p1').value.trim() || state.name || 'Spiller 1',
          p2: root.querySelector('.p2').value.trim() || 'William',
          start, dbl: root.querySelector('.dbl').checked, cpu, level,
        };
        sfx('click'); game(last);
      };
    };

    // ---------- the game ----------
    let G;
    const game = (o) => {
      G = { o, names: [o.p1, o.p2], score: [o.start, o.start], legs: G?.o === o ? G.legs : [0, 0], first: G?.o === o ? 1 - G.first : 0, history: [[], []] };
      G.p = G.first;
      root.innerHTML = `<h2>🎯 ${o.start}${o.dbl ? ' · double out' : ''}</h2>
        <div class="d15-darts"><canvas width="${S}" height="${S}"></canvas>
          <div class="d15-dside hd-side">
            <div class="d15-dsc hd-p0"><span>${esc(o.p1)}</span><b class="s0"></b></div>
            <div class="d15-dsc me hd-p1"><span>${esc(o.p2)}${o.cpu ? ' 🤖' : ''}</span><b class="s1"></b></div>
            <div class="hd-legs muted"></div>
            <div class="d15-dthrows"></div><div class="d15-dhelp"></div></div></div>
        <div class="row"><button class="btn ghost no">Stop kampen</button><button class="btn act">Kast!</button></div>`;
      const cv = root.querySelector('canvas'), g = cv.getContext('2d'), $ = (s) => root.querySelector(s);
      let phase = 'x', x = 0, y = 0, t0 = performance.now(), turn = [], turnStart = 0, flying = null, wait = false;
      const drawBoard = () => {
        g.fillStyle = '#2a2f38'; g.fillRect(0, 0, S, S);
        g.fillStyle = '#16171c'; g.beginPath(); g.arc(C, C, RB + 26, 0, Math.PI * 2); g.fill();
        for (let i = 0; i < 20; i++) {
          const a0 = ((i * 18 - 9) - 90) * Math.PI / 180, a1 = ((i * 18 + 9) - 90) * Math.PI / 180;
          const ring = (r0, r1, col) => { g.fillStyle = col; g.beginPath(); g.arc(C, C, r1, a0, a1); g.arc(C, C, r0, a1, a0, true); g.closePath(); g.fill(); };
          const dark = i % 2 === 0;
          ring(RB * 0.13, RB * 0.55, dark ? '#1b1b1b' : '#efe2bd'); ring(RB * 0.55, RB * 0.64, dark ? '#c0302a' : '#2f8a4a');
          ring(RB * 0.64, RB * 0.92, dark ? '#1b1b1b' : '#efe2bd'); ring(RB * 0.92, RB, dark ? '#c0302a' : '#2f8a4a');
          const am = (i * 18 - 90) * Math.PI / 180;
          g.fillStyle = '#f1ead2'; g.font = '18px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(String(ORDER[i]), C + Math.cos(am) * (RB + 14), C + Math.sin(am) * (RB + 14));
        }
        g.fillStyle = '#2f8a4a'; g.beginPath(); g.arc(C, C, RB * 0.13, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#c0302a'; g.beginPath(); g.arc(C, C, RB * 0.06, 0, Math.PI * 2); g.fill();
        const col = G.p === 0 ? '#c0302a' : '#3f6b8a';
        for (const d of turn) { const px = d.px, py = d.py; g.fillStyle = '#00000099'; g.fillRect(px - 2, py + 1, 5, 4); g.fillStyle = '#e9ecef'; g.fillRect(px - 2, py - 2, 4, 4); g.fillStyle = '#8b8f99'; g.fillRect(px + 1, py - 10, 3, 9); g.fillStyle = col; g.fillRect(px + 2, py - 18, 3, 9); g.fillRect(px, py - 21, 7, 5); }
      };
      const cpuTurn = () => G.o.cpu && G.p === 1;
      const side = () => {
        $('.s0').textContent = G.score[0]; $('.s1').textContent = G.score[1];
        $('.hd-p0').classList.toggle('hd-on', G.p === 0); $('.hd-p1').classList.toggle('hd-on', G.p === 1);
        $('.hd-legs').textContent = G.legs[0] + G.legs[1] ? `Vundne kampe: ${G.names[0]} ${G.legs[0]} – ${G.legs[1]} ${G.names[1]}` : '';
        const sum = turn.reduce((a, d) => a + d.pts, 0);
        $('.d15-dthrows').innerHTML = `<div class="hd-turn">${esc(G.names[G.p])}s tur</div>` + turn.map((d, i) => `<div>Pil ${i + 1}: <b>${d.label}</b></div>`).join('') + (turn.length ? `<div class="muted">I alt: ${sum}</div>` : '');
      };
      const help = (h) => { $('.d15-dhelp').innerHTML = h; };
      const aimHelp = () => help(cpuTurn() ? `🤖 ${esc(G.names[1])} sigter …` : `${esc(G.names[G.p])}: stop den <b>gule</b> linje (vandret), så den <b>hvide</b> (lodret). Mellemrum eller "Kast!".`);
      const newTurn = () => {
        turn = []; turnStart = G.score[G.p]; phase = 'x'; t0 = performance.now(); wait = false;
        $('.act').disabled = cpuTurn(); side(); aimHelp();
        if (cpuTurn()) setTimeout(cpuThrow, 900);
      };
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        drawBoard();
        const tt = (now - t0) / 1000;
        if (!cpuTurn() && !wait && (phase === 'x' || phase === 'y')) {
          const v = Math.sin(tt * (2.4 + turn.length * 0.25)) * (RB + 12);
          g.strokeStyle = '#ffd84a'; g.lineWidth = 2; g.setLineDash([6, 4]);
          if (phase === 'x') { x = v; g.beginPath(); g.moveTo(C + x, 6); g.lineTo(C + x, S - 6); g.stroke(); }
          else { y = v; g.beginPath(); g.moveTo(C + x, 6); g.lineTo(C + x, S - 6); g.stroke(); g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(6, C + y); g.lineTo(S - 6, C + y); g.stroke(); }
          g.setLineDash([]);
        }
        if (flying) {
          const k = Math.min(1, (now - flying.t) / 260), sz = 1 + (1 - k) * 2;
          g.fillStyle = G.p === 0 ? '#c0302a' : '#3f6b8a'; g.fillRect(flying.px - sz, flying.py - (1 - k) * 60 - 10 * sz, 2 * sz, 9 * sz);
          if (k >= 1) { const fl = flying; flying = null; land(fl); }
        }
      };
      const throwAt = (px, py) => { phase = 'fly'; sfx('whoosh'); flying = { px, py, t: performance.now(), ...hit((px - C) / RB, (py - C) / RB) }; };
      const cpuThrow = () => {
        if (!cpuTurn() || phase === 'fly' || phase === 'end') return;
        const [seg, mult] = williamTarget(G.score[1], G.o.dbl);
        const [ax, ay] = aimAt(seg, mult), sd = [27, 17, 10][G.o.level ?? 1]; // how much the robot's hand shakes
        throwAt(C + ax * RB + gauss() * sd, C + ay * RB + gauss() * sd);
      };
      const endTurn = (msg, delay = 1300) => {
        wait = true; help(msg); side();
        setTimeout(() => { if (phase === 'end') return; G.p = 1 - G.p; newTurn(); }, delay);
      };
      const land = (d) => {
        sfx('thunk'); turn.push(d);
        const left = G.score[G.p] - d.pts;
        const bust = left < 0 || (G.o.dbl && left === 1) || (G.o.dbl && left === 0 && d.mult !== 2);
        if (bust) {
          sfx('wrong'); G.score[G.p] = turnStart; side();
          return endTurn(`<b>BUST!</b> ${esc(G.names[G.p])} bliver på ${turnStart}.`, 1700);
        }
        G.score[G.p] = left; side();
        if (left === 0) {
          phase = 'end'; G.legs[G.p]++; sfx('cheer');
          const w = G.names[G.p], other = G.names[1 - G.p];
          const robot = G.o.cpu;
          const tease = robot ? (G.p === 1 ? `<br><i>🤖 ${esc(w)}: "BIP BOP. SPIL IGEN?"</i>` : `<br><i>🤖 ${esc(other)}: "FEJL 404: SEJR IKKE FUNDET."</i>`) : /william/i.test(other) ? `<br><i>${esc(other)}: "Revanche. I morgen. Samme tid."</i>` : /william/i.test(w) ? `<br><i>${esc(w)}: "Det var held. Rent held. Men jeg tager den."</i>` : '';
          help(`🏆 <b>${esc(w)} vinder!</b> Checkout med ${d.label}.${tease}`); side();
          $('.act').disabled = false; $('.act').textContent = 'Ny kamp'; $('.no').textContent = 'Færdig';
          state.flags.homeDartsGames = (state.flags.homeDartsGames || 0) + 1; save();
          return;
        }
        if (turn.length === 3) return endTurn(`${esc(G.names[G.p])} fik <b>${turn.reduce((a, t) => a + t.pts, 0)}</b> på turen.`);
        phase = 'x'; t0 = performance.now(); help(`<b>${d.label}</b>`);
        if (cpuTurn()) setTimeout(cpuThrow, 800); else setTimeout(aimHelp, 700);
      };
      const act = () => {
        if (phase === 'end') { sfx('click'); stopAll(); game(G.o); return; }
        if (cpuTurn() || wait) return;
        if (phase === 'x') { phase = 'y'; t0 = performance.now(); sfx('click'); return; }
        if (phase === 'y') { throwAt(C + x + (Math.random() - 0.5) * 8, C + y + (Math.random() - 0.5) * 8); }
      };
      const key = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); act(); } else if (e.code === 'Escape') close(); };
      setKey(key);
      $('.act').onclick = act; cv.onclick = act;
      $('.no').onclick = () => { stopAll(); setup(); };
      newTurn();
      raf = requestAnimationFrame(loop);
    };
    let key = null;
    const setKey = (k) => { if (keyOn) window.removeEventListener('keydown', key); key = k; window.addEventListener('keydown', key); keyOn = true; };
    setup();
  });
}
