// DAY 2 · mini-tasks: each of the 8 finds opens a short hands-on task (30–60 sec)
// before it is noted. Everything works with a tap/click (and mouse/finger rubbing).
// Called from day2.js → interact(): await MINI[id]()
import { ui } from '../ui.js';
import { sfx } from '../audio.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// A modal for one mini-task. setup(box, { say, done }) wires it up; done() shows the "Videre" button.
function mini(title, sub, html, setup) {
  return new Promise((resolve) => {
    const m = ui.modal(`<h2>${title}</h2><div class="sub">${sub}</div><div class="d2m">${html}</div>
      <div class="d2m-fb"></div><div class="row"><button class="btn d2m-done hidden">Videre</button></div>`, 'd2mini');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const fb = box.querySelector('.d2m-fb');
    const say = (t, bad) => {
      fb.innerHTML = t; fb.classList.toggle('bad', !!bad);
      if (bad) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
    };
    const done = (t) => {
      sfx('card');
      say(t || '');
      const b = box.querySelector('.d2m-done');
      b.classList.remove('hidden'); b.focus();
      setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
      b.onclick = () => { m.close(); resolve(); };
    };
    setup(box, { say, done });
  });
}

// Covers `target` with a grid of cells that disappear when rubbed (finger or mouse held down).
function rubber(target, cols, rows, cellClass, onDone) {
  const ov = document.createElement('div');
  ov.className = 'rub-ov';
  ov.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  ov.innerHTML = Array.from({ length: cols * rows }, (_, i) => `<div class="rub-c ${cellClass}" style="--d:${(i * 37) % 7}"></div>`).join('');
  target.append(ov);
  const total = cols * rows; let gone = 0, down = false, finished = false;
  const rub = (e) => {
    if (finished) return;
    const c = document.elementFromPoint(e.clientX, e.clientY);
    if (!c || !c.classList.contains('rub-c') || c.classList.contains('gone')) return;
    c.classList.add('gone'); gone++;
    if (gone / total >= 0.7) { finished = true; ov.querySelectorAll('.rub-c').forEach((x) => x.classList.add('gone')); ov.style.pointerEvents = 'none'; onDone(); }
  };
  ov.addEventListener('pointerdown', (e) => { down = true; rub(e); });
  ov.addEventListener('pointermove', (e) => { if (down || e.pointerType === 'mouse' && e.buttons) rub(e); });
  window.addEventListener('pointerup', () => { down = false; });
  ov.addEventListener('click', rub);
}

// ---------- 1. The cat calendar: Maja's symbols, an erased entry and its imprint ----------
function calendar() {
  const LEGEND = [['★', 'optagelse'], ['◯', 'hemmeligt møde'], ['⚡', 'svær snak / skænderi'], ['♪', 'fest'], ['✚', 'læge / tandlæge'], ['☎', 'ring til']];
  const PAGES = [
    { h: 'BAGSIDEN', back: true },
    { h: 'NOVEMBER 2026', cat: '🐱', e: [['Lør 21/11', '◯ S. 14'], ['Tir 24/11', '✚ 9:30'], ['Ons 25/11', '★ klip afs. 48'], ['Fre 27/11', '<span class="erased">▒▒▒▒▒▒▒▒</span> <i>(visket ud)</i>'], ['Søn 29/11', '☎ mor'], ['Man 30/11', '♪ Sofie 20']] },
    { h: 'DECEMBER 2026', cat: '😺', e: [['Tir 1/12', '⚡ E.'], ['Ons 2/12', '★ afs. 48 UDE!!'], ['Lør 12/12', '♪ julefrokost']], imprint: true },
    { h: 'JANUAR 2027', cat: '🐈', e: [['Fre 1/1', '♪ nytår hos mor'], ['Lør 9/1', '★ afs. 50?']] },
  ];
  const Q = [
    ['Dag', ['Lør 21/11', 'Fre 27/11', 'Man 30/11', 'Tir 1/12'], 1],
    ['Klokken', ['14:00', '20:00', '21:00', '23:40'], 2],
    ['Med hvem', ['E.', 'S.', 'T.', 'mor'], 2],
    ['Hvor', ['Hos Sofie', 'Nørrebro St.', 'Sandby', 'Næstved'], 2],
  ];
  return mini('Kattekalenderen', 'Maja skriver i sine egne symboler. Én aftale har hun visket ud bagefter. Find ud af, hvilket hemmeligt møde hun prøvede at skjule.', `
    <div class="d2m-cal">
      <button class="btn small ghost prev">◀ Tidligere</button>
      <div class="cal-page"></div>
      <button class="btn small ghost next">Senere ▶</button>
    </div>
    <div class="cf-form d2m-form">${Q.map(([l, o], i) => `<label>${l}</label><select data-i="${i}"><option value="">– Vælg –</option>${o.map((t, j) => `<option value="${j}">${t}</option>`).join('')}</select>`).join('')}
      <div class="row"><button class="btn send">Notér</button></div></div>`, (box, { say, done }) => {
    let p = 3, rubbed = false, solved = false;
    const page = box.querySelector('.cal-page');
    const render = () => {
      const pg = PAGES[p];
      if (pg.back) {
        page.innerHTML = `<div class="cal-h">${pg.h}</div><div class="cal-legend">Majas tegn:${LEGEND.map(([s, t]) => `<div><b>${s}</b> ${t}</div>`).join('')}</div>`;
      } else {
        page.innerHTML = `<div class="cal-h">${pg.cat} ${pg.h}</div>` + (pg.imprint ? '<div class="cal-imp"><div class="imp-t">Kuglepennen har trykket igennem fra siden ovenover:</div><div class="imp-x">◯ T. 21 – Sandby</div></div>' : '')
          + pg.e.map(([d, t]) => `<div class="cal-e"><b>${d}</b> ${t}</div>`).join('');
        if (pg.imprint) {
          const imp = page.querySelector('.cal-imp');
          if (rubbed) imp.classList.add('rubbed');
          else rubber(imp, 10, 3, 'paper', () => { rubbed = true; imp.classList.add('rubbed'); say('Et aftryk fra den udviskede aftale!'); });
        }
      }
      box.querySelector('.prev').disabled = p === 0;
      box.querySelector('.next').disabled = p === PAGES.length - 1;
    };
    box.querySelector('.prev').onclick = () => { if (p > 0) { p--; sfx('click'); render(); } };
    box.querySelector('.next').onclick = () => { if (p < PAGES.length - 1) { p++; sfx('click'); render(); } };
    box.querySelector('.send').onclick = () => {
      if (solved) return;
      const right = Q.filter((q, i) => box.querySelector(`select[data-i="${i}"]`).value === String(q[2])).length;
      if (right === Q.length) { solved = true; done('Fredag d. 27. nov kl. 21: et <b>hemmeligt møde med "T." i Sandby</b> – visket ud bagefter. Og tirsdag 1. dec: "⚡ E." – en svær snak med Emil.'); }
      else say(`${right} af ${Q.length} er rigtige.${rubbed ? '' : ' Den udviskede aftale har måske efterladt et spor et andet sted i kalenderen.'}`, true);
    };
    render();
  });
}

// ---------- 2. The desk: trace one cable through a big tangle ----------
// 7 cables from the power strip, all the same colour, wound around each other. A wrong pull re-tangles them.
const ENDS = [
  ['Lampe', '<rect x="-12" y="-14" width="24" height="12" fill="#e9c46a"/><rect x="-2" y="-2" width="4" height="10" fill="#777"/>'],
  ['Højttaler', '<rect x="-9" y="-14" width="18" height="22" fill="#3a3f4b"/><circle cx="0" cy="0" r="5" fill="#1b1d24"/>'],
  ['Router', '<rect x="-14" y="-4" width="28" height="10" fill="#d9d4c4"/><rect x="-10" y="-14" width="2" height="10" fill="#d9d4c4"/><rect x="8" y="-14" width="2" height="10" fill="#d9d4c4"/>'],
  ['Lyskæde', '<circle cx="-10" cy="0" r="3" fill="#ff6b6b"/><circle cx="0" cy="-4" r="3" fill="#ffd166"/><circle cx="10" cy="0" r="3" fill="#7fd17f"/>'],
  ['Printer', '<rect x="-14" y="-10" width="28" height="16" fill="#c9cdd3"/><rect x="-9" y="-16" width="18" height="6" fill="#f6f2e6"/>'],
  ['Vækkeur', '<circle cx="0" cy="-2" r="9" fill="#f6f2e6" stroke="#c0453f" stroke-width="2"/><line x1="0" y1="-2" x2="0" y2="-8" stroke="#1b1d24"/><line x1="0" y1="-2" x2="4" y2="-2" stroke="#1b1d24"/>'],
  ['???', '<rect x="-18" y="-10" width="36" height="16" fill="none" stroke="#ffffff88" stroke-dasharray="3 3"/>'],
];
const NOTHING = ENDS.length - 1;

// Catmull-Rom through the points → smooth SVG path
function smooth(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function tangle() {
  const n = ENDS.length;
  const order = shuffle([...Array(n).keys()]); // plug i → end order[i]
  const r = (a, b) => a + Math.random() * (b - a);
  let paths = '';
  order.forEach((end, i) => {
    const y0 = 34 + i * 22, xe = 34 + end * 56;
    const pts = [[52, y0], [r(70, 120), y0 + r(-10, 10)]];
    for (let k = 0; k < 5; k++) pts.push([r(60, 395), r(24, 236)]); // wander all over the desk
    pts.push([xe + r(-20, 20), r(236, 250)], [xe, 262]);
    const d = smooth(pts.map(([x, y]) => [Math.round(x), Math.round(y)]));
    // a wide "gap" stroke under each cable makes the crossings readable (over/under)
    paths += `<path d="${d}" class="halo"/><path d="${d}" class="wire"/>`;
  });
  return { order, paths };
}

function desk() {
  return mini('Skrivebordet', 'Bag skrivebordet: syv ledninger fra samme stikdåse, viklet ind i hinanden. Find det stik, hvis ledning ender ved <b>ingenting</b>. Pas på – hiver du i den forkerte, filtrer de sig sammen igen.', `
    <div class="cab-tools"><button class="btn small ghost zoom">🔍 Zoom</button></div>
    <div class="cab-wrap"><svg class="d2m-cables" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"></svg></div>
`, (box, { say, done }) => {
    const svg = box.querySelector('.d2m-cables');
    let step = 1, cur = null, tries = 0;
    const draw = () => {
      cur = tangle();
      svg.innerHTML = `<rect width="400" height="300" fill="#3a2a1e"/>
        <rect x="10" y="20" width="32" height="160" fill="#d9d4c4" stroke="#8a857a"/>
        ${cur.paths}
        ${cur.order.map((_, i) => `<g class="plug" data-i="${i}"><rect x="34" y="${27 + i * 22}" width="22" height="14" fill="#f1ead2" stroke="#555"/><rect x="24" y="${23 + i * 22}" width="40" height="22" fill="transparent"/></g>`).join('')}
        ${ENDS.map(([name, icon], e) => `<g transform="translate(${34 + e * 56} 274)">${icon}<text y="22" text-anchor="middle" font-family="VT323, monospace" font-size="11" fill="#e7e2d4">${name}</text></g>`).join('')}`;
      svg.querySelectorAll('.plug').forEach((g) => g.onclick = () => pull(+g.dataset.i));
    };
    const pull = (i) => {
      if (step !== 1) return;
      const end = cur.order[i];
      if (end === NOTHING) {
        step = 2;
        svg.querySelectorAll('.wire')[i].classList.add('found');
        done('Laptop-opladeren. Ledningen ender ved en tom plads på bordet. <b>Laptoppen er væk</b> – og der er ingen tegn på indbrud. Hvem havde ellers en nøgle?');
      } else {
        tries++;
        say(`Du hiver i stikket – det er <b>${ENDS[end][0].toLowerCase()}</b>, der rykker. Ledningerne glider og filtrer sig sammen på en ny måde.${tries >= 3 ? ' (Tip: Brug zoom, og følg én ledning ad gangen fra stikket.)' : ''}`, true);
        draw();
      }
    };
    box.querySelector('.zoom').onclick = () => box.querySelector('.cab-wrap').classList.toggle('zoomed');
    draw();
  });
}

// ---------- 3. The key: turn it the right way and find the lock it fits ----------
function coats() {
  const KEY = [2, 4, 1, 3, 3]; // tooth heights, bow on the left
  const LOCKS = [
    { name: 'Hoveddøren', pins: [1, 3, 2, 4, 1, 2] },
    { name: 'Cykellåsen', pins: [1, 2, 1] },
    { name: 'Postkassen', pins: [3, 3, 1, 4, 2] },
    { name: 'Hængelåsen', pins: [2, 4, 1, 3, 3] },
    { name: 'Bilen (lånt)', pins: [2, 4, 1, 3, 2] },
  ];
  const lockSvg = (pins) => `<svg viewBox="0 0 130 64" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="126" height="60" rx="4" fill="#4a4f5c"/><rect x="8" y="34" width="116" height="12" fill="#141a26"/>
    ${pins.map((d, i) => `<rect x="${16 + i * 18}" y="8" width="8" height="${18 + d * 4}" fill="#d9b44a"/><rect x="${16 + i * 18}" y="8" width="8" height="10" fill="#9aa0ab"/>`).join('')}
    <path d="M2 34 h6 v12 h-6" fill="#141a26"/></svg>`;
  const keySvg = () => `<svg viewBox="0 0 160 64" xmlns="http://www.w3.org/2000/svg"><g class="key-g">
    <circle cx="20" cy="32" r="15" fill="none" stroke="#d9b44a" stroke-width="7"/>
    <line x1="10" y1="42" x2="8" y2="50" stroke="#c9cdd3"/><rect x="0" y="50" width="16" height="13" fill="#e9e3d0"/><text x="8" y="60" text-anchor="middle" font-family="VT323, monospace" font-size="11" fill="#1b1d24">K</text>
    <rect x="34" y="30" width="112" height="9" fill="#d9b44a"/>
    ${KEY.map((d, i) => `<rect x="${48 + i * 18}" y="${30 - d * 4}" width="8" height="${d * 4}" fill="#d9b44a"/>`).join('')}
    </g></svg>`;
  return mini('Nøglen', 'Nøglen passer ikke til hoveddøren. Vend den rigtigt og find den lås, den passer i. Stifterne i låsen skal passe præcist med takkerne.', `
    <div class="key-stage">
      <div class="key-view">${keySvg()}</div>
      <div class="key-btns"><button class="btn small ghost flipv">↕ Vend</button><button class="btn small ghost fliph">↔ Spejlvend</button></div>
    </div>
    <div class="locks">${LOCKS.map((l, i) => `<div class="lock" data-i="${i}"><div class="lock-n">${l.name}</div>${lockSvg(l.pins)}<button class="btn small try">Prøv</button></div>`).join('')}</div>
`, (box, { say, done }) => {
    // start the wrong way round: bow on the right, teeth pointing down
    let h = true, v = true, stage = 1;
    const g = box.querySelector('.key-view .key-g');
    const orient = () => g.setAttribute('transform', `translate(${h ? 160 : 0} ${v ? 69 : 0}) scale(${h ? -1 : 1} ${v ? -1 : 1})`);
    orient();
    box.querySelector('.flipv').onclick = () => { v = !v; sfx('click'); orient(); };
    box.querySelector('.fliph').onclick = () => { h = !h; sfx('click'); orient(); };
    box.querySelectorAll('.lock .try').forEach((b) => b.onclick = () => {
      if (stage !== 1) return;
      const lock = LOCKS[+b.closest('.lock').dataset.i];
      if (h) return say('Du prøver at stikke nøglen ind med hovedet først. Nøglehullet sidder i venstre side af låsen.', true);
      if (v) return say('Takkerne vender forkert. Stifterne sidder oppe i låsen – takkerne skal pege op mod dem.', true);
      if (lock.pins.length !== KEY.length) return say(`Nøglen passer slet ikke i størrelsen – ${lock.name.toLowerCase()} har ${lock.pins.length} stifter.`, true);
      if (lock.pins.some((p, i) => p !== KEY[i])) return say(`Nøglen glider ind i ${lock.name.toLowerCase()} – men den kan ikke dreje. Én eller flere stifter passer ikke. Se efter igen.`, true);
      stage = 2;
      b.closest('.lock').classList.add('ok');
      done('<b>Klik.</b> Den drejer rundt i hængelåsen. En gammel hængelås – den slags, der sidder på et kælderrum eller et skur. Og på mærket står der <b>"K"</b>.');
    });
  });
}

// ---------- 4. The clipping: put 10 torn strips back in order, then read Maja's underlined words ----------
function shelf() {
  const LINES = [
    'Eftersøgningen af 17-årige Lotte Kjær',
    'fra Næstved blev i går indstillet. Ingen',
    'ved, <u>hvem</u> der så hende sidst, efter at hun',
    'cyklede hjem fra sommerfesten ved Sandby',
    'Strand natten til lørdag. Hundepatruljer',
    'og frivillige <u>gav</u> alt, hvad de havde – men',
    'kun langs vandet. Efter tre døgn kom <u>ordren</u>',
    'om at stoppe. »Vi har ingen spor, der peger',
    'andre steder hen,« siger politiet. Familien',
    'forstår det ikke: »Det er alt for tidligt.«',
  ];
  return mini('Avisudklippet', 'Udklippet fra 2006 er revet i strimler. Træk en strimmel op eller ned, og slip den mellem to andre, til artiklen giver mening. Maja har understreget noget.', `
    <div class="d2m-clip">
      <div class="clip-head">SJÆLLANDSKE · 18. JULI 2006</div>
      <div class="clip-title">LOTTE (17): EFTERSØGNING INDSTILLET</div>
      <div class="strips"></div>
    </div>
    <div class="cf-form d2m-form clip-q hidden"><label>Hvad har Maja understreget? (skriv ordene i rækkefølge)</label><input class="clip-in" autocomplete="off"><div class="row"><button class="btn send">Notér</button></div></div>
    <div class="clip-photo hidden">
      <svg viewBox="0 0 80 50" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="50" fill="#141a26"/>
        <g transform="rotate(-4 40 25)"><rect x="20" y="3" width="40" height="44" fill="#f1ede2"/>
        <rect x="23" y="6" width="34" height="30" fill="#6f8fb0"/><rect x="23" y="26" width="34" height="10" fill="#4f7a4a"/>
        <rect x="37" y="20" width="6" height="12" fill="#c75a5a"/><rect x="38" y="15" width="4" height="5" fill="#e3b48f"/><rect x="38" y="14" width="4" height="2" fill="#6b4a2e"/>
        <rect x="37" y="9" width="5" height="5" fill="#e9c09b"/><rect x="37" y="8" width="5" height="2" fill="#d9a441"/>
        <text x="23" y="44" font-family="VT323, monospace" font-size="4.5" fill="#555" font-style="italic">Lotte &amp; Maja, 2005</text></g></svg>
    </div>`, (box, { say, done }) => {
    let order = shuffle([...LINES.keys()]);
    while (order.every((v, i) => v === i)) order = shuffle(order);
    let stage = 1;
    const wrap = box.querySelector('.strips');
    wrap.innerHTML = order.map((li) => `<div class="strip" data-li="${li}" style="--r:${((li * 37) % 5) - 2}"><span class="grip">⠿</span>${LINES[li]}</div>`).join('');
    const check = () => {
      const now = [...wrap.children].map((x) => +x.dataset.li);
      if (now.every((v, i) => v === i)) {
        stage = 2; wrap.classList.add('solved');
        box.querySelector('.clip-q').classList.remove('hidden');
        box.querySelector('.clip-q').scrollIntoView({ behavior: 'smooth', block: 'center' });
        say('Artiklen hænger sammen igen. Tre ord er understreget med kuglepen.');
      }
    };
    // drag a strip; the others make room as it passes their middle. Near the screen edge the window scrolls along.
    wrap.querySelectorAll('.strip').forEach((el) => el.addEventListener('pointerdown', (e) => {
      if (stage !== 1) return;
      e.preventDefault(); el.classList.add('drag');
      // (listen on window: moving the strip in the DOM would drop a pointer capture)
      let startY = e.clientY, lastY = e.clientY, dragging = true;
      const downY = e.clientY;
      const place = () => {
        let dy = lastY - startY;
        el.style.transform = `translateY(${dy}px)`;
        const others = [...wrap.children].filter((x) => x !== el);
        const idx = others.findIndex((o) => { const r = o.getBoundingClientRect(); return lastY < r.top + r.height / 2; });
        const target = idx === -1 ? null : others[idx];
        if (el.nextElementSibling !== target || (target === null && wrap.lastElementChild !== el)) {
          const before = el.getBoundingClientRect().top - dy; // where its slot was
          wrap.insertBefore(el, target);
          el.style.transform = '';
          startY += el.getBoundingClientRect().top - before;
          dy = lastY - startY;
          el.style.transform = `translateY(${dy}px)`;
        }
      };
      const tick = () => {
        if (!dragging) return;
        const r = box.getBoundingClientRect(), edge = 36;
        const top = Math.max(r.top, 0), bottom = Math.min(r.bottom, window.innerHeight);
        const v = Math.abs(lastY - downY) < 12 ? 0 : lastY < top + edge ? -9 : lastY > bottom - edge ? 9 : 0;
        if (v) { const s0 = box.scrollTop; box.scrollTop += v; const moved = box.scrollTop - s0; if (moved) { startY -= moved; place(); } }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      const move = (ev) => { if (ev.pointerId !== e.pointerId) return; ev.preventDefault(); lastY = ev.clientY; place(); };
      const up = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        dragging = false;
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        el.classList.remove('drag'); el.style.transform = ''; sfx('click');
        check();
      };
      window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    }));
    box.querySelector('.send').onclick = () => {
      if (stage !== 2) return;
      const v = box.querySelector('.clip-in').value.toLowerCase().replace(/[^a-zæøå ]/g, ' ').replace(/\s+/g, ' ').trim();
      if (v === 'hvem gav ordren') {
        stage = 3;
        box.querySelector('.clip-photo').classList.remove('hidden');
        done('<b>"Hvem gav ordren?"</b> Da du løfter udklippet, falder et gammelt foto ud: <i>"Lotte &amp; Maja, Næstved 2005"</i>.');
      } else say('Læs de understregede ord i den rækkefølge, de står i artiklen.', true);
    };
  });
}

// ---------- 5. The threat: examine the note with a magnifying glass, then build a profile of the writer ----------
function night() {
  // the note (viewBox 300×200). Four tiny traces are hidden on it; they only show properly under the loupe.
  const NOTE = `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg">
    <rect width="300" height="200" fill="#f6f2e6"/>
    ${[40, 60, 80, 100, 120, 140, 160].map((y) => `<line x1="14" y1="${y}" x2="286" y2="${y}" stroke="#c9d4e6" stroke-width="0.6"/>`).join('')}
    <line x1="0" y1="66.5" x2="300" y2="66.5" stroke="#d8d0b8" stroke-width="1.1"/><line x1="0" y1="133.5" x2="300" y2="133.5" stroke="#d8d0b8" stroke-width="1.1"/>
    <line x1="0" y1="67.5" x2="300" y2="67.5" stroke="#fffdf6" stroke-width="0.6"/><line x1="0" y1="134.5" x2="300" y2="134.5" stroke="#fffdf6" stroke-width="0.6"/>
    <g font-family="Georgia, 'Times New Roman', serif" font-style="italic" fill="#1d2a4a">
      <text x="22" y="37" font-size="17">Lad de døde hvile.</text>
      <text x="22" y="77" font-size="17">Stop afsnit 48, ellers kommer du</text>
      <text x="22" y="97" font-size="17">til at fortryde det.</text>
      <text x="22" y="137" font-size="17">Sidste advarsel. Vær klog.</text>
    </g>
    <g class="blot"><circle cx="219" cy="134" r="1.6" fill="#1d2a4a"/><circle cx="221.5" cy="135" r="0.9" fill="#1d2a4a"/><path d="M219 134 l3 -1.2 M219 134 l1.5 2.4 M219 134 l-2 1.6" stroke="#1d2a4a" stroke-width="0.35" opacity="0.7"/></g>
    <path d="M150 64 C 166 60, 178 70, 196 66 S 222 62, 236 68" fill="none" stroke="#a7a7ab" stroke-width="0.45"/>
    <g opacity="0.22" fill="#6b5a40">${Array.from({ length: 5 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<path d="M${258 + c * 4} ${170 + r * 3.4} l2 2.4 l2 -2.4" fill="none" stroke="#6b5a40" stroke-width="0.6"/>`).join('')).join('')}</g>
  </svg>`;
  // hotspots in note units: [x, y, radius, title, what it means]
  const SPOTS = [
    [220, 134.5, 9, 'Blæk, der flyder ud', 'Små klatter og "fjer" i papiret ved punktummet. Det er ikke kuglepen – det er <b>fyldepen</b>.'],
    [193, 66, 14, 'Et hår i folden', 'Et kort, <b>gråt hår</b> sidder fast i den øverste fold.'],
    [265, 176, 12, 'Et mønster i hjørnet', 'Ingen fingeraftryk – kun et svagt, rillet mønster. Aftryk af <b>strikkede uldhandsker</b>.'],
    [60, 134, 16, 'Skarpe folder', 'Foldet helt præcist i tre, med skarpe kanter – som et brev. Nogen, der er <b>omhyggelig</b>.'],
  ];
  const Q = [
    ['Skrevet med', ['kuglepen', 'fyldepen', 'blyant', 'tusch'], 1],
    ['Hårfarve', ['lyst', 'brunt', 'gråt', 'sort'], 2],
    ['Bar under skrivningen', ['ingenting', 'latexhandsker', 'uldhandsker'], 2],
  ];
  return mini('Den anonyme seddel', 'Sedlen fra natbordet. Undersøg den med luppen (bevæg fingeren / musen over den) og tryk, når du ser noget, der fortæller om den, der skrev den. Der er fire spor.', `
    <div class="lp-wrap"><div class="lp-note">${NOTE}</div><div class="lp-lens hidden"><div class="lp-zoom">${NOTE}</div></div></div>
    <div class="lp-found">${SPOTS.map((_, i) => `<div class="lp-f" data-i="${i}">🔍 ?</div>`).join('')}</div>
    <div class="lp-step2 hidden">
      <div class="kb-title">Lav en profil af skriveren ud fra sporene:</div>
      <div class="cf-form d2m-form">${Q.map(([l, o], i) => `<label>${l}</label><select data-i="${i}"><option value="">– Vælg –</option>${o.map((t, j) => `<option value="${j}">${t}</option>`).join('')}</select>`).join('')}</div>
      <div class="lp-people">
        <div><b>Maja</b> lyst hår · skriver hårdt med kuglepen</div>
        <div><b>Emil</b> mørkt hår · kuglepen fra hospitalet</div>
        <div><b>Torben</b> gråt hår · blokbogstaver med tusch</div>
      </div>
      <div class="d2m-choices"><div class="q">Hvem passer på profilen?</div>${['Maja', 'Emil', 'Torben Kjær', 'Ingen af dem'].map((t, i) => `<button class="btn ghost ch" data-i="${i}">${t}</button>`).join('')}</div>
    </div>`, (box, { say, done }) => {
    const wrapEl = box.querySelector('.lp-wrap'), noteEl = box.querySelector('.lp-note'), lens = box.querySelector('.lp-lens'), zoom = box.querySelector('.lp-zoom');
    const Z = 3, found = new Set();
    let stage = 1;
    const at = (e) => { // pointer → note units
      const r = noteEl.getBoundingClientRect();
      return { px: e.clientX - r.left, py: e.clientY - r.top, w: r.width, h: r.height, x: (e.clientX - r.left) / r.width * 300, y: (e.clientY - r.top) / r.height * 200 };
    };
    const aim = (e) => {
      const p = at(e), L = lens.offsetWidth || 130;
      if (p.px < 0 || p.py < 0 || p.px > p.w || p.py > p.h) { lens.classList.add('hidden'); return; }
      lens.classList.remove('hidden');
      lens.style.left = `${p.px - L / 2}px`; lens.style.top = `${p.py - L / 2}px`;
      zoom.style.width = `${p.w * Z}px`; zoom.style.height = `${p.h * Z}px`;
      zoom.style.transform = `translate(${L / 2 - p.px * Z}px, ${L / 2 - p.py * Z}px)`;
    };
    wrapEl.addEventListener('pointermove', aim);
    wrapEl.addEventListener('pointerleave', () => lens.classList.add('hidden'));
    wrapEl.addEventListener('pointerdown', (e) => {
      aim(e);
      if (stage !== 1) return;
      const p = at(e);
      const i = SPOTS.findIndex(([x, y, r], k) => !found.has(k) && Math.hypot(p.x - x, p.y - y) < r);
      if (i < 0) return;
      found.add(i); sfx('click');
      const f = box.querySelector(`.lp-f[data-i="${i}"]`); f.innerHTML = `<b>${SPOTS[i][3]}</b><br>${SPOTS[i][4]}`; f.classList.add('on');
      if (found.size === SPOTS.length) {
        stage = 2; lens.classList.add('hidden');
        box.querySelector('.lp-step2').classList.remove('hidden');
        box.querySelector('.lp-step2').scrollIntoView({ behavior: 'smooth', block: 'start' });
        say('Fire spor. Nu kan du lave en profil af den, der skrev sedlen.');
      } else say(`Spor ${found.size} af ${SPOTS.length}.`);
    });
    const why = ['Maja skriver med kuglepen og har lyst hår.', 'Emil har mørkt hår og skriver med kuglepen.', 'Torben har gråt hår – men han skriver i blokbogstaver med tusch, ikke skråskrift med fyldepen.'];
    box.querySelectorAll('.ch').forEach((b) => b.onclick = () => {
      if (stage !== 2) return;
      const right = Q.filter((q, i) => box.querySelector(`select[data-i="${i}"]`).value === String(q[2])).length;
      if (right < Q.length) return say(`Profilen er ikke færdig: ${right} af ${Q.length} rigtige. Se på sporene igen.`, true);
      if (b.dataset.i === '3') { stage = 3; b.classList.add('ok'); done('Ingen af dem. Skriveren har <b>gråt hår</b>, skriver med <b>fyldepen</b> i pæn, gammeldags skråskrift og bar <b>uldhandsker</b>, så der ikke kom fingeraftryk. En omhyggelig person – <b>en, vi ikke har mødt endnu.</b>'); }
      else say(why[+b.dataset.i], true);
    });
  });
}

// ---------- 6. The business card: rub off the stain, then work out the smudged time ----------
function table() {
  return mini('Visitkortet', 'Bagsiden er dækket af en kaffeplet. Gnid pletten væk med fingeren (eller hold musen nede og gnid).', `
    <div class="d2m-card front"><b>TORBEN KJÆR</b><span>Kjær Ejendomme · Næstved</span><span>tlf. 55 72 18 40</span></div>
    <div class="d2m-card back"><div class="card-text">Sandby Strand, fre. kl. 2<span class="smudge">?</span><br>– kom alene</div></div>
    <div class="card-step2 hidden">
      <div class="kb-title">Det sidste ciffer er udtværet. Majas iPad ligger på skrivebordet – der er stadig to ting åbne:</div>
      <div class="tix">
        <div class="tix-c dsb"><div class="tix-h">Besked til Emil · fre 27/11 kl. 18:02</div>"Låner din bil i aften 🚗 Kører kl. <b>19:30</b> og er hjemme <b>senest kl. 24</b>. Spørg ikke 😘"</div>
        <div class="tix-c bus"><div class="tix-h">Kort · søgt fre 27/11</div>Mågevej, København NV → Sandby Strand<br>🚗 <b>1 t 25 min</b></div>
        <div class="tix-c tnote"><div class="tix-h">Noter · "Sandby"</div><i>"T. vil fortælle det hele. Det tager mindst en time. Han vil kun mødes i mørke."</i></div>
      </div>
      <div class="d2m-choices"><div class="q">Hvornår var mødet?</div>${['kl. 20', 'kl. 21', 'kl. 22', 'kl. 23'].map((t, i) => `<button class="btn ghost ch" data-i="${i}">${t}</button>`).join('')}</div>
    </div>`, (box, { say, done }) => {
    let stage = 1;
    rubber(box.querySelector('.d2m-card.back'), 12, 5, 'coffee', () => {
      stage = 2; box.querySelector('.card-step2').classList.remove('hidden');
      box.querySelector('.card-step2').scrollIntoView({ behavior: 'smooth', block: 'start' });
      say('Majas skrift: "Sandby Strand, fre. kl. 2? – kom alene". Men hvad er klokken?');
    });
    const why = [
      'Hun kører først kl. 19:30 og er 1 t 25 min om turen. Kl. 20 er hun stadig på motorvejen.',
      '',
      'Et møde på mindst en time fra kl. 22 – plus 1 t 25 min hjem – så er hun ikke hjemme kl. 24.',
      'Så kan hun umuligt være hjemme senest kl. 24.',
    ];
    box.querySelectorAll('.ch').forEach((b) => b.onclick = () => {
      if (stage !== 2) return;
      if (b.dataset.i === '1') { stage = 3; b.classList.add('ok'); box.querySelector('.smudge').textContent = '1'; done('Afgang 19:30 i Emils bil, fremme ved stranden ca. 20:55. Mødet: <b>fredag kl. 21 ved Sandby Strand</b> – med Torben Kjær. Hun skulle køre senest 22:35 for at være hjemme ved midnat.'); }
      else say(why[+b.dataset.i], true);
    });
  });
}

// ---------- 7. The torn photo: drag 20 pieces back into the frame ----------
// The picture (200×150 units): Maja and Emil on the beach at Skagen.
export const PHOTO = `<svg viewBox="0 0 200 150" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="150" fill="#f1ead2"/>
  <g transform="translate(6 6) scale(0.94)">
  <rect width="200" height="34" fill="#7fa8cf"/><rect y="34" width="200" height="18" fill="#93b8da"/><rect y="52" width="200" height="12" fill="#b3cde3"/>
  <circle cx="162" cy="26" r="11" fill="#ffe3a3"/><circle cx="162" cy="26" r="15" fill="#ffe3a3" opacity="0.35"/>
  <ellipse cx="40" cy="22" rx="20" ry="5" fill="#eef4fa"/><ellipse cx="52" cy="18" rx="12" ry="5" fill="#eef4fa"/><ellipse cx="118" cy="40" rx="16" ry="3" fill="#eef4fa" opacity="0.8"/>
  <path d="M70 30 l4 -3 l4 3 M80 24 l3 -2 l3 2 M128 16 l4 -3 l4 3" fill="none" stroke="#2d3a4a" stroke-width="1"/>
  <rect y="64" width="200" height="22" fill="#3f6f9a"/>
  <path d="M0 70 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#cfe3f2" stroke-width="1"/>
  <path d="M0 78 q8 -3 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#a9c8e0" stroke-width="1"/>
  <rect x="150" y="56" width="22" height="9" fill="#d9d4c4"/><rect x="156" y="50" width="3" height="6" fill="#c0453f"/><rect x="146" y="64" width="30" height="2" fill="#6b4a2e"/>
  <path d="M0 86 q30 -6 60 0 t70 2 t70 -3 v65 h-200z" fill="#e8cf96"/>
  <path d="M0 96 q40 -10 80 0" fill="none" stroke="#f6e4b8" stroke-width="2"/>
  <path d="M0 150 v-38 q12 -10 22 -4 l4 -8 l3 8 q8 -6 14 2 v40z" fill="#c9b27a"/>
  <path d="M6 108 l2 -12 M12 104 l-1 -14 M18 106 l3 -12 M26 102 l0 -10 M32 106 l-2 -11" stroke="#6f8a3e" stroke-width="1.4"/>
  <path d="M176 150 v-30 q10 -8 24 -2 v32z" fill="#c9b27a"/><path d="M182 120 l-2 -12 M188 118 l1 -13 M194 120 l3 -10" stroke="#6f8a3e" stroke-width="1.4"/>
  <ellipse cx="150" cy="128" rx="5" ry="2.5" fill="#f6f2e6"/><ellipse cx="40" cy="132" rx="3" ry="1.5" fill="#d9d4c4"/>
  <path d="M120 120 l14 6 l-10 4 z" fill="#c0453f"/><line x1="126" y1="124" x2="126" y2="96" stroke="#555" stroke-width="1"/><path d="M110 98 q16 -12 32 0 z" fill="#2a5fd1"/><path d="M110 98 q8 -6 16 0 z" fill="#f6f2e6"/>
  <ellipse cx="96" cy="139" rx="34" ry="5" fill="#00000022"/>
  <!-- Maja -->
  <rect x="74" y="98" width="16" height="30" fill="#c75a5a"/><rect x="74" y="126" width="16" height="12" fill="#2d3a4a"/>
  <rect x="76" y="138" width="5" height="4" fill="#e9c09b"/><rect x="83" y="138" width="5" height="4" fill="#e9c09b"/>
  <rect x="70" y="100" width="5" height="18" fill="#c75a5a"/><rect x="70" y="117" width="5" height="4" fill="#e9c09b"/>
  <rect x="76" y="80" width="13" height="16" fill="#e9c09b"/><rect x="74" y="76" width="17" height="7" fill="#d9a441"/><rect x="73" y="80" width="4" height="22" fill="#d9a441"/><rect x="88" y="80" width="3" height="14" fill="#d9a441"/>
  <rect x="79" y="86" width="2" height="2" fill="#2d3a4a"/><rect x="85" y="86" width="2" height="2" fill="#2d3a4a"/><rect x="80" y="91" width="6" height="1.5" fill="#a0453f"/>
  <rect x="77" y="88" width="2" height="1.5" fill="#f2a0a0"/><rect x="86" y="88" width="2" height="1.5" fill="#f2a0a0"/>
  <rect x="88" y="104" width="10" height="4" fill="#e9c09b"/>
  <!-- Emil -->
  <rect x="96" y="96" width="18" height="30" fill="#3f5f8a"/><rect x="99" y="98" width="12" height="3" fill="#f6f2e6"/><rect x="96" y="124" width="18" height="14" fill="#c9b27a"/>
  <rect x="98" y="138" width="6" height="4" fill="#e3b48f"/><rect x="106" y="138" width="6" height="4" fill="#e3b48f"/>
  <rect x="113" y="98" width="5" height="18" fill="#3f5f8a"/><rect x="113" y="115" width="5" height="4" fill="#e3b48f"/>
  <rect x="88" y="98" width="10" height="4" fill="#3f5f8a"/>
  <rect x="98" y="76" width="14" height="18" fill="#e3b48f"/><rect x="97" y="72" width="16" height="7" fill="#4a3424"/><rect x="97" y="76" width="3" height="6" fill="#4a3424"/>
  <rect x="101" y="83" width="2" height="2" fill="#2d3a4a"/><rect x="107" y="83" width="2" height="2" fill="#2d3a4a"/><rect x="101" y="89" width="8" height="1.5" fill="#7a3a2a"/>
  <rect x="99" y="86" width="12" height="7" fill="#6b4a2e" opacity="0.35"/>
  </g>
  <text x="192" y="146" text-anchor="end" font-family="VT323, monospace" font-size="9" fill="#e07a2a">'24 07 12</text>
</svg>`;

// 20 irregular pieces: a 5×4 grid with jittered corners and jagged, shared edges
function cutPieces() {
  const C = 5, R = 4, W = 200, H = 150, r = (a) => (Math.random() * 2 - 1) * a;
  const P = [];
  for (let y = 0; y <= R; y++) { P.push([]); for (let x = 0; x <= C; x++) {
    const edgeX = x === 0 || x === C, edgeY = y === 0 || y === R;
    P[y].push([x * W / C + (edgeX ? 0 : r(10)), y * H / R + (edgeY ? 0 : r(8))]);
  } }
  const mid = (a, b, border) => { // a jagged point in the middle of each edge (shared by both neighbours)
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if (border) return [mx, my];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), k = r(7) / len;
    return [mx - dy * k, my + dx * k];
  };
  const H_ = {}, V_ = {};
  for (let y = 0; y <= R; y++) for (let x = 0; x < C; x++) H_[`${x},${y}`] = mid(P[y][x], P[y][x + 1], y === 0 || y === R);
  for (let y = 0; y < R; y++) for (let x = 0; x <= C; x++) V_[`${x},${y}`] = mid(P[y][x], P[y + 1][x], x === 0 || x === C);
  const pieces = [];
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const pts = [P[y][x], H_[`${x},${y}`], P[y][x + 1], V_[`${x + 1},${y}`], P[y + 1][x + 1], H_[`${x},${y + 1}`], P[y + 1][x], V_[`${x},${y}`]];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    pieces.push({ pts, minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) });
  }
  return pieces;
}

function dresser() {
  return mini('Det iturevne fotografi', 'Nogen har revet fotoet i 20 stykker. Træk stykkerne op i rammen, så billedet bliver helt igen. Et stykke sætter sig fast, når det er på sin rigtige plads.', `
    <div class="pz"><div class="pz-frame"></div><div class="pz-ghost">${PHOTO}</div><div class="pz-tray"></div></div>
    <div class="pz-bar"><span class="pz-count">0 / 20</span><button class="btn small ghost pz-hint">💡 Kig på det et øjeblik</button></div>`, (box, { say, done }) => {
    const pz = box.querySelector('.pz');
    // size the photo so the frame and the tray both fit on screen
    // (frame + tray must be on screen together, or a piece can't be dragged up to the frame)
    const Wc = pz.clientWidth, pad = 14;
    const above = pz.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const avail = Math.max(260, window.innerHeight * 0.94 - above - 80);
    const tray = Wc < 520 ? 1.05 : 0.85; // phones: the tray is wider than the frame anyway, give it a bit more height
    const Wp = Math.round(Math.min(Wc - pad * 2, (avail - pad * 3) / (0.75 * (1 + tray))));
    const Hp = Math.round(Wp * 0.75), S = Wp / 200, ox = Math.round((Wc - Wp) / 2);
    const trayTop = pad * 2 + Hp, trayH = Math.round(Hp * tray);
    pz.style.height = `${trayTop + trayH}px`;
    Object.assign(box.querySelector('.pz-frame').style, { left: `${ox - 8}px`, top: `${pad - 8}px`, width: `${Wp + 16}px`, height: `${Hp + 16}px` });
    Object.assign(box.querySelector('.pz-ghost').style, { left: `${ox}px`, top: `${pad}px`, width: `${Wp}px`, height: `${Hp}px` });
    Object.assign(box.querySelector('.pz-tray').style, { top: `${trayTop - pad / 2}px`, height: `${trayH + pad / 2}px` });
    const pieces = cutPieces();
    let placed = 0, z = 10;
    pieces.forEach((p) => {
      const el = document.createElement('div');
      el.className = 'pz-piece';
      el.style.cssText = `z-index:2;left:${ox}px;top:${pad}px;width:${Wp}px;height:${Hp}px;clip-path:polygon(${p.pts.map(([x, y]) => `${(x / 2).toFixed(2)}% ${(y / 1.5).toFixed(2)}%`).join(',')})`;
      el.innerHTML = PHOTO;
      // start somewhere in the tray (the piece's own bounding box must be inside it)
      const bw = (p.maxX - p.minX) * S, bh = (p.maxY - p.minY) * S;
      let tx = Math.random() * (Wc - bw - 4) + 2 - (ox + p.minX * S);
      let ty = trayTop + Math.random() * (trayH - bh - 4) - (pad + p.minY * S);
      const put = () => { el.style.transform = `translate(${tx}px, ${ty}px)`; };
      put();
      el.addEventListener('pointerdown', (e) => {
        if (el.classList.contains('locked')) return;
        e.preventDefault(); el.setPointerCapture(e.pointerId); el.style.zIndex = ++z; el.classList.add('drag');
        const sx = e.clientX - tx, sy = e.clientY - ty;
        const move = (ev) => { tx = ev.clientX - sx; ty = ev.clientY - sy; put(); };
        const up = () => {
          el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          el.classList.remove('drag');
          if (Math.hypot(tx, ty) < Math.max(9, Wp * 0.035)) {
            tx = 0; ty = 0; put(); el.classList.add('locked'); el.style.zIndex = 1; placed++; sfx('click');
            box.querySelector('.pz-count').textContent = `${placed} / 20`;
            if (placed === pieces.length) {
              pz.classList.add('done');
              done('Maja og Emil på stranden i Skagen, sommeren 2024. De griner begge to. På bagsiden af stykkerne, med Majas skrift: <b>"E. – vi bliver nødt til at snakke. Du lover og lover. Jeg kan ikke blive ved sådan her."</b>');
            }
          }
        };
        el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
      pz.append(el);
    });
    let hints = 0;
    box.querySelector('.pz-hint').onclick = () => {
      hints++;
      const g = box.querySelector('.pz-ghost'); g.classList.add('show');
      setTimeout(() => g.classList.remove('show'), 1800);
      if (hints === 1) say('Du husker billedet for dig: himmel, hav, strand – to mennesker i midten.');
    };
  });
}

// ---------- 8. The script: raking light on the back cover, then rebuild the torn last page word by word ----------
// Step 1: tilt a torch until the pen's dents show (only some letters are readable).
// Step 2: every word is a row of boxes with the readable letters filled in; tap a word to try the next candidate.
function sofa() {
  // [correct word, other candidates, mask: letters visible in the dents ('?' = unreadable)]
  const LINES = [
    [['hvem', ['hvad', 'hver'], 'h??m'], ['gav', ['gik', 'gør'], 'g??'], ['ordren', ['ordene', 'ordrer'], 'o?d??n'], ['om', ['og', 'af'], '??'], ['at', ['af', 'en'], 'a?'], ['stoppe', ['starte', 'stjæle'], 'st?p??']],
    [['eftersøgningen', ['efterforskningen', 'eftermiddagen'], 'e??e?s??n???en'], ['efter', ['under', 'inden'], '??t??'], ['tre', ['to', 'ti'], 't??'], ['døgn?', ['dage?', 'uger?'], 'd??n?']],
    [['Han', ['Hun', 'Hans'], 'Ha?'], ['ved', ['var', 'vil'], 'v?d'], ['mere,', ['meget,', 'intet,'], 'm??e,'], ['end', ['som', 'når'], '?n?'], ['han', ['hun', 'de'], 'ha?'], ['si–', [], 'si–']],
  ];
  const words = LINES.flat();
  return mini('Manuskriptet', 'Manuskriptet til afsnit 48 slutter midt i en sætning – side 11 er revet af. Men Maja skriver hårdt med kuglepen, og papbagsiden under den har fået buler.', `
    <div class="sc-prev"><span class="pg-n">10</span>…En kilde, ingen nogensinde har afhørt. Hendes stemme er det vigtigste, du kommer til at høre i aften. For <span class="torn-mark">⟋ revet af</span></div>
    <div class="sc-step1">
      <div class="kb-title">Hold lommelygten skråt hen over papbagsiden. Find den vinkel, hvor bulerne kaster skygge.</div>
      <div class="sc-board"><div class="sc-dents">${LINES.map((l) => `<div>${l.map(([, , m]) => m.replace(/\?/g, '·')).join(' ')}</div>`).join('')}</div><div class="sc-beam"></div></div>
      <label class="sc-slider">Lygtens vinkel: <b class="sc-deg">90°</b><input type="range" min="0" max="90" value="90" class="sc-angle"></label>
    </div>
    <div class="sc-step2 hidden">
      <div class="kb-title">Øverst: det, du kan læse i bulerne (tomme felter kan ikke læses). Nederst: dit bud på siden. Tryk på et ord for at prøve det næste bud – vælg dem, der passer med bulerne <b>og</b> giver mening.</div>
      <div class="sc-ref">${LINES.map((l) => `<div>${l.map(([, , m]) => `<span class="sc-rw">${[...m].map((ch) => `<i class="${ch === '?' ? '' : 'on'}">${ch === '?' ? '' : ch}</i>`).join('')}</span>`).join('')}</div>`).join('')}</div>
      <div class="sc-lines">${LINES.map((l, li) => `<div class="sc-line">${l.map((w, wi) => {
        const idx = LINES.slice(0, li).reduce((n, x) => n + x.length, 0) + wi;
        return `<button class="sc-w${w[1].length ? '' : ' fixed'}" data-w="${idx}"></button>`;
      }).join('')}</div>`).join('')}</div>
      <div class="row"><button class="btn send">Læs siden</button></div>
    </div>`, (box, { say, done }) => {
    let stage = 1, held = null;
    const board = box.querySelector('.sc-board'), deg = box.querySelector('.sc-deg'), slider = box.querySelector('.sc-angle');
    const light = () => {
      const a = +slider.value; deg.textContent = `${a}°`;
      if (stage >= 2) { board.style.setProperty('--vis', 1); return; } // found: the dents stay readable
      // the dents only show in raking light: strongest around 12–22°
      const vis = Math.max(0, 1 - Math.abs(a - 17) / 14);
      board.style.setProperty('--vis', vis.toFixed(2));
      board.style.setProperty('--ang', a);
      clearTimeout(held);
      if (stage === 1 && vis > 0.7) held = setTimeout(() => {
        stage = 2; board.classList.add('locked');
        box.querySelector('.sc-step2').classList.remove('hidden');
        box.querySelector('.sc-step2').scrollIntoView({ behavior: 'smooth', block: 'start' });
        say('Dér! I skrålyset træder bulerne frem – men kun nogle af bogstaverne kan læses.');
        render();
      }, 700);
    };
    slider.addEventListener('input', light);
    light();
    // each word: candidates in a shuffled order, starting on a wrong one where possible
    const opts = words.map(([w, alt]) => { const o = shuffle([w, ...alt]); if (o[0] === w && o.length > 1) o.push(o.shift()); return o; });
    const pick = words.map(() => 0);
    const render = () => box.querySelectorAll('.sc-w').forEach((b) => {
      const i = +b.dataset.w, cand = opts[i][pick[i]], mask = words[i][2];
      const len = Math.max(cand.length, mask.length);
      b.innerHTML = Array.from({ length: len }, (_, k) => {
        const m = mask[k], c = cand[k] ?? '';
        const seen = m && m !== '?';
        return `<span class="sc-c${seen ? ' seen' : ''}">${c || '·'}</span>`;
      }).join('');
    });
    box.querySelector('.sc-lines').onclick = (e) => {
      const b = e.target.closest('.sc-w'); if (!b || stage !== 2 || b.classList.contains('fixed')) return;
      const i = +b.dataset.w; pick[i] = (pick[i] + 1) % opts[i].length; sfx('click'); render();
    };
    box.querySelector('.send').onclick = () => {
      if (stage !== 2) return;
      const right = words.filter(([w], i) => opts[i][pick[i]] === w).length;
      if (right === words.length) {
        stage = 3;
        done('Den afrevne side begyndte sådan: <b>"...For hvem gav ordren om at stoppe eftersøgningen efter tre døgn? Han ved mere, end han si–"</b>');
      } else say(`${right} af ${words.length} ord er rigtige. Et ord passer, når det har samme længde og de samme bogstaver som bulerne – og sætningen skal give mening.`, true);
    };
  });
}

export const MINI = { calendar, desk, coats, shelf, night, table, dresser, sofa };
