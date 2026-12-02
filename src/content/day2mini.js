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
    if (gone / total >= 0.7) { finished = true; ov.querySelectorAll('.rub-c').forEach((x) => x.classList.add('gone')); onDone(); }
  };
  ov.addEventListener('pointerdown', (e) => { down = true; rub(e); });
  ov.addEventListener('pointermove', (e) => { if (down || e.pointerType === 'mouse' && e.buttons) rub(e); });
  window.addEventListener('pointerup', () => { down = false; });
  ov.addEventListener('click', rub);
}

// ---------- 1. The cat calendar: flip back and tap the circled appointment ----------
function calendar() {
  const PAGES = [
    { h: 'JANUAR 2027', cat: '🐈', e: [['Fre 1/1', 'Nytår hos mor'], ['Lør 9/1', 'Optage afsnit 50?']] },
    { h: 'DECEMBER 2026', cat: '😺', e: [['Tir 1/12', 'Snak med E. 😞'], ['Ons 2/12', 'Afsnit 48 ude!!'], ['Lør 12/12', 'Julefrokost m. Sofie']] },
    { h: 'NOVEMBER 2026', cat: '🐱', e: [['Tir 24/11', 'Tandlæge 9:30'], ['Fre 27/11', 'T. – Sandby 21:00', true], ['Søn 29/11', 'Ring til mor (fødselsdag)'], ['Man 30/11', 'Release-fest hos Sofie 🎉']] },
  ];
  return mini('Kattekalenderen', 'Nogen har bladret frem til januar. Bladr tilbage og find den aftale, Maja har sat en tyk ring om.', `
    <div class="d2m-cal">
      <button class="btn small ghost prev">◀ Tidligere</button>
      <div class="cal-page"></div>
      <button class="btn small ghost next">Senere ▶</button>
    </div>`, (box, { say, done }) => {
    let p = 0, solved = false;
    const page = box.querySelector('.cal-page');
    const render = () => {
      const pg = PAGES[p];
      page.innerHTML = `<div class="cal-h">${pg.cat} ${pg.h}</div>` + pg.e.map(([d, t, ring], i) =>
        `<div class="cal-e${ring ? ' ring' : ''}" data-i="${i}"><b>${d}</b> ${t}</div>`).join('');
      box.querySelector('.prev').disabled = p === PAGES.length - 1;
      box.querySelector('.next').disabled = p === 0;
    };
    box.querySelector('.prev').onclick = () => { if (p < PAGES.length - 1) { p++; sfx('click'); render(); } };
    box.querySelector('.next').onclick = () => { if (p > 0) { p--; sfx('click'); render(); } };
    page.onclick = (e) => {
      const it = e.target.closest('.cal-e'); if (!it || solved) return;
      if (it.classList.contains('ring')) { solved = true; it.classList.add('ok'); done('Fredag d. 27. nov kl. 21. <b>Hvem er "T."?</b> Og på næste side: "Snak med E. 😞"...'); }
      else say('Den aftale har hun ikke sat ring om.', true);
    };
    render();
  });
}

// ---------- 2. The desk: follow the cables, then check the key board ----------
function desk() {
  return mini('Skrivebordet', 'Tre ledninger går fra stikdåsen ned bag bordet. Tryk på det stik, hvis ledning ender ved ingenting.', `
    <svg class="d2m-cables" viewBox="0 0 300 165" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="6" width="34" height="72" fill="#d9d4c4" stroke="#8a857a"/>
      <path d="M55 22 C 150 22, 60 110, 250 128" fill="none" stroke="#1b1d24" stroke-width="3"/>
      <path d="M55 42 C 210 42, 120 120, 70 128" fill="none" stroke="#1b1d24" stroke-width="3"/>
      <path d="M55 62 C 120 62, 240 70, 160 128" fill="none" stroke="#1b1d24" stroke-width="3"/>
      ${[22, 42, 62].map((y, i) => `<g class="plug" data-i="${i}"><rect x="38" y="${y - 7}" width="20" height="14" fill="#f1ead2" stroke="#555"/><rect x="30" y="${y - 12}" width="34" height="24" fill="transparent"/></g>`).join('')}
      <rect x="58" y="128" width="24" height="16" fill="#e9c46a"/><text x="70" y="160" text-anchor="middle" font-family="VT323, monospace" font-size="14" fill="#c9c3b2">Lampe</text>
      <rect x="150" y="128" width="20" height="18" fill="#3a3f4b"/><text x="160" y="160" text-anchor="middle" font-family="VT323, monospace" font-size="14" fill="#c9c3b2">Højttaler</text>
      <rect x="222" y="128" width="56" height="14" fill="none" stroke="#ffffff66" stroke-dasharray="3 3"/><text x="250" y="160" text-anchor="middle" font-family="VT323, monospace" font-size="14" fill="#c9c3b2">???</text>
    </svg>
    <div class="d2m-keys hidden">
      <div class="kb-title">Nøglebrættet ved døren. Tryk på den krog, der mangler en nøgle.</div>
      <div class="kb">${[['M', 1], ['S', 0], ['Cykel', 1]].map(([l, k], i) => `<div class="hook" data-k="${k}" data-i="${i}"><span>${l}</span><div class="pin"></div>${k ? '<div class="key">🗝️</div>' : ''}</div>`).join('')}</div>
    </div>`, (box, { say, done }) => {
    let step = 1;
    box.querySelectorAll('.plug').forEach((g) => g.onclick = () => {
      if (step !== 1) return;
      if (g.dataset.i === '0') {
        step = 2; sfx('click');
        box.querySelector('.d2m-cables').classList.add('dim');
        box.querySelector('.d2m-keys').classList.remove('hidden');
        say('Laptop-opladeren. Den ender ved en tom plads. <b>Laptoppen er væk</b>, og der er ingen tegn på indbrud. Hvem havde ellers en nøgle?');
      } else say('Følg ledningen helt ned. Den ender ved noget, der stadig står der.', true);
    });
    box.querySelectorAll('.hook').forEach((h) => h.onclick = () => {
      if (step !== 2) return;
      if (h.dataset.k === '0') { step = 3; h.classList.add('ok'); done('<b>S-krogen er tom.</b> Nogen med et "S" har en nøgle til lejligheden.'); }
      else say('Der hænger en nøgle på den krog.', true);
    });
  });
}

// ---------- 3. The key: look at both sides, then guess what it opens ----------
function coats() {
  return mini('Nøglebundtet', 'Tryk på nøglen for at vende den. Se på begge sider.', `
    <div class="d2m-key" tabindex="0">
      <svg viewBox="0 0 160 70" xmlns="http://www.w3.org/2000/svg" class="side a">
        <circle cx="34" cy="35" r="20" fill="none" stroke="#d9b44a" stroke-width="8"/>
        <rect x="52" y="30" width="80" height="10" fill="#d9b44a"/>
        <rect x="112" y="40" width="6" height="12" fill="#d9b44a"/><rect x="124" y="40" width="6" height="8" fill="#d9b44a"/>
      </svg>
      <svg viewBox="0 0 160 70" xmlns="http://www.w3.org/2000/svg" class="side b hidden">
        <circle cx="34" cy="35" r="20" fill="none" stroke="#b8952e" stroke-width="8"/>
        <rect x="52" y="30" width="80" height="10" fill="#b8952e"/>
        <rect x="112" y="40" width="6" height="12" fill="#b8952e"/><rect x="124" y="40" width="6" height="8" fill="#b8952e"/>
        <rect x="6" y="48" width="22" height="18" fill="#e9e3d0"/><text x="17" y="62" text-anchor="middle" font-family="VT323, monospace" font-size="16" fill="#1b1d24">K</text>
        <text x="80" y="22" text-anchor="middle" font-family="VT323, monospace" font-size="12" fill="#c9c3b2">grov, gammeldags tandning · rust</text>
      </svg>
    </div>
    <div class="d2m-choices hidden">
      <div class="q">Hvad passer den til?</div>
      ${['🚪 Hoveddøren (moderne cylinderlås)', '🚲 En cykellås', '🔒 En gammel hængelås', '🚗 En bil'].map((t, i) => `<button class="btn ghost ch" data-i="${i}">${t}</button>`).join('')}
    </div>`, (box, { say, done }) => {
    const key = box.querySelector('.d2m-key');
    let flips = 0, solved = false;
    key.onclick = () => {
      flips++; sfx('click');
      key.classList.remove('flip'); void key.offsetWidth; key.classList.add('flip');
      box.querySelector('.side.a').classList.toggle('hidden');
      box.querySelector('.side.b').classList.toggle('hidden');
      if (flips >= 2) box.querySelector('.d2m-choices').classList.remove('hidden');
    };
    const why = ['Hoveddørsnøglen sidder på hendes eget bundt – og den her er alt for gammel til en moderne lås.', 'Cykelnøgler er små og flade. Den her er stor og grov.', '', 'Bilnøgler har ikke den slags tandning – og Maja har ingen bil.'];
    box.querySelectorAll('.ch').forEach((b) => b.onclick = () => {
      if (solved) return;
      if (b.dataset.i === '2') { solved = true; b.classList.add('ok'); done('En gammel hængelås – den slags, der sidder på et <b>kælderrum</b> eller et skur. Mærket "K"...'); }
      else say(why[+b.dataset.i], true);
    });
  });
}

// ---------- 4. The clipping: put the torn pieces in order ----------
function shelf() {
  const PIECES = ['EFTERSØGNINGEN AF', 'LOTTE KJÆR (17)', 'INDSTILLET EFTER TRE DØGN'];
  return mini('Avisudklippet', 'Udklippet er revet i tre stykker. Tryk på stykkerne i den rækkefølge, overskriften skal læses.', `
    <div class="d2m-clip">
      <div class="clip-head">SJÆLLANDSKE · 18. JULI 2006</div>
      <div class="clip-built"></div>
    </div>
    <div class="clip-pieces">${shuffle(PIECES.map((t, i) => [t, i])).map(([t, i]) => `<button class="clip-p" data-i="${i}">${t}</button>`).join('')}</div>
    <div class="clip-photo hidden">
      <svg viewBox="0 0 80 50" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="50" fill="#141a26"/>
        <g transform="rotate(-4 40 25)"><rect x="20" y="3" width="40" height="44" fill="#f1ede2"/>
        <rect x="23" y="6" width="34" height="30" fill="#6f8fb0"/><rect x="23" y="26" width="34" height="10" fill="#4f7a4a"/>
        <rect x="37" y="20" width="6" height="12" fill="#c75a5a"/><rect x="38" y="15" width="4" height="5" fill="#e3b48f"/><rect x="38" y="14" width="4" height="2" fill="#6b4a2e"/>
        <rect x="37" y="9" width="5" height="5" fill="#e9c09b"/><rect x="37" y="8" width="5" height="2" fill="#d9a441"/>
        <text x="23" y="44" font-family="VT323, monospace" font-size="4.5" fill="#555" font-style="italic">Lotte &amp; Maja, 2005</text></g></svg>
    </div>`, (box, { say, done }) => {
    let next = 0;
    const built = box.querySelector('.clip-built');
    box.querySelectorAll('.clip-p').forEach((b) => b.onclick = () => {
      if (+b.dataset.i === next) {
        next++; sfx('click');
        built.insertAdjacentHTML('beforeend', `<span>${PIECES[+b.dataset.i]}</span> `);
        b.classList.add('hidden');
        if (next === PIECES.length) {
          box.querySelector('.clip-pieces').classList.add('hidden');
          box.querySelector('.clip-photo').classList.remove('hidden');
          done('"Eftersøgningen af Lotte Kjær (17) indstillet efter tre døgn." Da du løfter udklippet, falder et gammelt foto ud: <i>"Lotte &amp; Maja, Næstved 2005"</i>.');
        }
      } else {
        next = 0; built.innerHTML = '';
        box.querySelectorAll('.clip-p').forEach((x) => x.classList.remove('hidden'));
        say('Det giver ingen mening. Stykkerne falder fra hinanden – prøv igen.', true);
      }
    });
  });
}

// ---------- 5. The threat: compare the handwriting ----------
function night() {
  return mini('Den anonyme seddel', 'Sammenlign håndskriften på sedlen med de andre ting, du har set i lejligheden.', `
    <div class="d2m-hw">
      <div class="hw main"><div class="hw-t">Sedlen fra natbordet</div><div class="hw-x old">Lad de døde hvile.<br>Stop afsnit 48.<br>Sidste advarsel.</div><div class="hw-n">Pæn, gammeldags skråskrift. Lange sløjfer på d og l.</div></div>
      <div class="hw"><div class="hw-t">Majas indkøbsseddel</div><div class="hw-x maja">havremælk ♡<br>oliven<br>lys til festen!!</div><div class="hw-n">Runde bogstaver, hjerter i stedet for prikker.</div></div>
      <div class="hw"><div class="hw-t">Postkort fra Emil</div><div class="hw-x emil">Savner dig. Ses søn.<br>– E</div><div class="hw-n">Hurtig "lægeskrift" – næsten ulæselig.</div></div>
      <div class="hw"><div class="hw-t">Torbens underskrift (visitkortet)</div><div class="hw-x torben">T. KJÆR</div><div class="hw-n">Kantede blokbogstaver – selv underskriften.</div></div>
    </div>
    <div class="d2m-choices">
      <div class="q">Hvem skrev sedlen?</div>
      ${['Maja selv', 'Emil', 'Torben Kjær', 'Ingen af dem'].map((t, i) => `<button class="btn ghost ch" data-i="${i}">${t}</button>`).join('')}
    </div>`, (box, { say, done }) => {
    let solved = false;
    const why = ['Majas skrift er rund og har hjerter. Sedlen er skrevet i pæn skråskrift.', 'Emils skrift er hurtig og rodet. Sedlen er omhyggelig og pæn.', 'Torben skriver i kantede blokbogstaver. Sedlen er skråskrift.'];
    box.querySelectorAll('.ch').forEach((b) => b.onclick = () => {
      if (solved) return;
      if (b.dataset.i === '3') { solved = true; b.classList.add('ok'); done('Ingen af dem. Sedlen er skrevet af en, der lærte at skrive for længe siden – <b>en, vi ikke har mødt endnu.</b> Gem den.'); }
      else say(why[+b.dataset.i], true);
    });
  });
}

// ---------- 6. The business card: rub the coffee stain off the back ----------
function table() {
  return mini('Visitkortet', 'Bagsiden er dækket af en kaffeplet. Gnid pletten væk med fingeren (eller hold musen nede og gnid).', `
    <div class="d2m-card front"><b>TORBEN KJÆR</b><span>Kjær Ejendomme · Næstved</span><span>tlf. 55 72 18 40</span></div>
    <div class="d2m-card back"><div class="card-text">Sandby Strand, fre. kl. 21<br>– kom alene</div></div>`, (box, { done }) => {
    rubber(box.querySelector('.d2m-card.back'), 12, 5, 'coffee', () => done('Majas skrift: <b>"Sandby Strand, fre. kl. 21 – kom alene"</b>. Et hemmeligt møde med Torben Kjær.'));
  });
}

// ---------- 7. The smashed photo: put the glass shards back ----------
function dresser() {
  const SHARDS = [
    { id: 0, pts: '2,2 38,2 2,38' },
    { id: 1, pts: '38,2 38,38 8,38 30,16' },
    { id: 2, pts: '2,10 38,2 20,38' },
    { id: 3, pts: '2,2 38,20 2,38' },
  ];
  const svg = (s, cls) => `<svg viewBox="0 0 40 40" class="${cls}"><polygon points="${s.pts}"/></svg>`;
  return mini('Det knuste fotografi', 'Glasset i rammen er knust. Tryk på et skår, og tryk så på det hul, det passer i.', `
    <div class="d2m-frame">
      <div class="frame-photo"></div>
      <div class="frame-slots">${SHARDS.map((s) => `<div class="slot" data-id="${s.id}">${svg(s, 'outline')}</div>`).join('')}</div>
    </div>
    <div class="shards">${shuffle(SHARDS).map((s) => `<div class="shard" data-id="${s.id}">${svg(s, 'glass')}</div>`).join('')}</div>`, (box, { say, done }) => {
    let sel = null, placed = 0;
    box.querySelectorAll('.shard').forEach((sh) => sh.onclick = () => {
      box.querySelectorAll('.shard').forEach((x) => x.classList.remove('sel'));
      sel = sh; sh.classList.add('sel'); sfx('click');
    });
    box.querySelectorAll('.slot').forEach((sl) => sl.onclick = () => {
      if (!sel || sl.classList.contains('filled')) return;
      if (sel.dataset.id === sl.dataset.id) {
        sl.classList.add('filled'); sel.classList.add('hidden'); sel = null; placed++; sfx('click');
        if (placed === SHARDS.length) {
          box.querySelector('.d2m-frame').classList.add('done');
          done('Maja og Emil på en strand, smilende. Bag rammen sidder en krøllet seddel med Majas skrift: <b>"E. – vi bliver nødt til at snakke. Du lover og lover..."</b>');
        }
      } else { sel.classList.remove('sel'); sel = null; say('Det skår passer ikke i det hul.', true); }
    });
  });
}

// ---------- 8. The script: page to the end and rub the imprint of the missing page ----------
function sofa() {
  const PAGES = 12; // 1 = title, 2–10 text, 11 = torn, 12 = cardboard back
  return mini('Manuskriptet', 'Bladr igennem manuskriptet til afsnit 48. Den sidste side er revet af – men måske har den efterladt et spor.', `
    <div class="d2m-script">
      <button class="btn small ghost prev">◀</button>
      <div class="script-page"></div>
      <button class="btn small ghost next">▶</button>
    </div>`, (box, { say, done }) => {
    let p = 1, rubbed = false;
    const page = box.querySelector('.script-page');
    const lines = (n) => Array.from({ length: 7 }, (_, i) => `<div class="sl" style="width:${60 + ((n * 13 + i * 29) % 38)}%"></div>`).join('');
    const render = () => {
      page.className = 'script-page';
      if (p === 1) page.innerHTML = '<div class="st">KOLDE SPOR</div><div class="st2">Afsnit 48<br>"Sandheden om Sandby"</div><div class="pn">1 / 11</div>';
      else if (p <= 10) page.innerHTML = lines(p) + `<div class="pn">${p} / 11</div>`;
      else if (p === 11) { page.classList.add('torn'); page.innerHTML = '<div class="tear"></div><div class="pn">11 / 11</div>'; say('Side 11 er revet af. Kun en flænge er tilbage. Se på papbagsiden.'); }
      else {
        page.classList.add('back');
        page.innerHTML = '<div class="pt">Papbagsiden – gnid hen over den med blyanten</div><div class="imprint">...hvem gav ordren om at stoppe<br>eftersøgningen efter tre døgn?<br>Han ved mere, end han si–</div>';
        if (!rubbed) {
          say('Maja skrev hårdt med kuglepen. Gnid hen over papbagsiden med blyanten.');
          rubber(page, 12, 6, 'paper', () => { rubbed = true; done('Aftrykket af den sidste side: <b>"...hvem gav ordren om at stoppe eftersøgningen efter tre døgn? Han ved mere, end han si–"</b>'); });
        }
      }
      box.querySelector('.prev').disabled = p === 1;
      box.querySelector('.next').disabled = p === PAGES;
    };
    box.querySelector('.prev').onclick = () => { if (p > 1) { p--; sfx('click'); render(); } };
    box.querySelector('.next').onclick = () => { if (p < PAGES) { p++; sfx('click'); render(); } };
    render();
  });
}

export const MINI = { calendar, desk, coats, shelf, night, table, dresser, sofa };
