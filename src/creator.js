// ✏️ The start screen: create your investigator in three steps – name, looks, dog.
// Shown the first time the game starts, and from the menu ("Skift udseende").
import { ui } from './ui.js';
import { state, save } from './state.js';
import { LOOK_OPTIONS, DEFAULT_LOOK, lookToPalette, personDataURL, applyPlayerLook,
  DOG_BREEDS, DEFAULT_DOG, dogDataURL, applyDog, dogWear } from './art.js';

const ROWS = [
  ['hair', 'Hårfarve'], ['style', 'Frisure'], ['skin', 'Hudfarve'],
  ['top', 'Trøje'], ['bottom', 'Bukser'], ['glasses', 'Briller'], ['accent', 'Detalje'],
];
const STEPS = ['Navn', 'Udseende', 'Hund'];
const DOG_NAMES = ['Bonnie', 'Holmes', 'Watson', 'Luna', 'Rex', 'Sherlock', 'Bella', 'Kaj', 'Molly', 'Fido'];
const isColor = (v) => typeof v === 'string' && v.startsWith('#');
const cap = (v) => v.charAt(0).toUpperCase() + v.slice(1);
const esc = (v) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function characterCreator(editing = false) {
  return new Promise((resolve) => {
    const look = { ...DEFAULT_LOOK, ...(state.look || {}) };
    const dog = { ...DEFAULT_DOG, name: '', ...(state.dog || {}) };
    let name = state.name || '';
    let step = 0;

    const lookRows = ROWS.map(([k, label]) => `
      <div class="cc-row"><div class="cc-label">${label}</div><div class="cc-opts">
        ${LOOK_OPTIONS[k].map(([n, v], i) => isColor(v)
          ? `<button class="cc-sw" data-k="${k}" data-i="${i}" title="${n}" style="background:${v}"></button>`
          : `<button class="cc-txt" data-k="${k}" data-i="${i}">${n}</button>`).join('')}
      </div></div>`).join('')
      // ✏️ day 18: the nissehue from Rigspolitiet (after three side missions) – on or off
      + (state.flags.d18_nisse ? `<div class="cc-row"><div class="cc-label">Nissehue</div><div class="cc-opts">
        <button class="cc-txt" data-nisse="1">🎅 På</button><button class="cc-txt" data-nisse="0">Af</button></div></div>` : '')
      // ✏️ day 20: Lotte's knitted hat (after three side missions) – on or off (only one hat at a time)
      + (state.flags.d20_hue ? `<div class="cc-row"><div class="cc-label">Strikhue</div><div class="cc-opts">
        <button class="cc-txt" data-hue="1">🧶 På</button><button class="cc-txt" data-hue="0">Af</button></div></div>` : '')
      // ✏️ day 22: Dorte's rensdyrgevir (after three side missions) – on or off (only one thing on the head at a time)
      + (state.flags.d22_gevir ? `<div class="cc-row"><div class="cc-label">Rensdyrgevir</div><div class="cc-opts">
        <button class="cc-txt" data-gevir="1">🦌 På</button><button class="cc-txt" data-gevir="0">Af</button></div></div>` : '');
    // ✏️ what the dog has earned to wear (day 9 straw hat, day 10 scarf, day 17 studenterhue): she can take it off
    const has = dogWear(state.flags, dog).has;
    const hatOpts = [['none', 'Ingen'], ...(has.straw ? [['straw', 'Stråhat']] : []), ...(has.stud ? [['stud', 'Studenterhue']] : []), ...(has.roset ? [['roset', 'Roset']] : []), ...(has.k9 ? [['k9', 'Politikasket']] : []), ...(has.nisse ? [['nisse', 'Nissehue']] : [])];
    const wearRows = (has.straw || has.stud || has.roset || has.k9 || has.nisse ? `<div class="cc-row"><div class="cc-label">Hat</div><div class="cc-opts">
        ${hatOpts.map(([k, n]) => `<button class="cc-txt" data-hat="${k}">${n}</button>`).join('')}</div></div>` : '')
      + (has.scarf ? `<div class="cc-row"><div class="cc-label">Tørklæde</div><div class="cc-opts">
        <button class="cc-txt" data-scarf="1">Rødt tørklæde</button><button class="cc-txt" data-scarf="0">Intet</button></div></div>` : '');

    const m = ui.modal(`
      <div class="cc-steps">${STEPS.map((s, i) => `<button class="cc-step" data-step="${i}"><b>${i + 1}</b>${s}</button>`).join('')}</div>
      <div class="cc">
        <div class="cc-preview">
          <div class="cc-figs"><img class="cc-front" alt=""><img class="cc-dog" alt=""></div>
          <div class="cc-name"></div>
          <div class="cc-badge">KRIMINALASSISTENT · RIGSPOLITIET</div>
          <div class="cc-dogname"></div>
        </div>
        <div class="cc-pages">
          <div class="cc-page" data-page="0">
            <h2>${editing ? 'Din efterforsker' : 'Opret din efterforsker'}</h2>
            <div class="sub">Rigspolitiet har brug for en ny kriminalassistent. Hvad hedder du?</div>
            <label class="cc-field"><span>Dit fornavn</span><input class="cc-in cc-pname" maxlength="20" autocomplete="off" placeholder="Skriv dit navn"></label>
          </div>
          <div class="cc-page" data-page="1">
            <h2>Sådan ser du ud</h2>
            <div class="sub">Dit tøj på første arbejdsdag. Du kan altid ændre det senere fra menuen.</div>
            <div class="cc-rows">${lookRows}</div>
          </div>
          <div class="cc-page" data-page="2">
            <h2>Din hund</h2>
            <div class="sub">Din trofaste makker. Hunden følger med dig overalt i sagen.</div>
            <div class="cc-rows">
              <div class="cc-row"><div class="cc-label">Race</div><div class="cc-opts">
                ${Object.entries(DOG_BREEDS).map(([k, b]) => `<button class="cc-txt" data-breed="${k}">${b.name}</button>`).join('')}
              </div></div>
              <div class="cc-row"><div class="cc-label">Pels</div><div class="cc-opts cc-coats"></div></div>
              <div class="cc-row"><div class="cc-label">Navn</div><div class="cc-opts"><input class="cc-in cc-dname" maxlength="16" autocomplete="off" placeholder="fx ${DOG_NAMES[0]}"></div></div>
              ${wearRows}
            </div>
          </div>
        </div>
      </div>
      <div class="row">
        <button class="btn ghost rnd">🎲 Tilfældig</button>
        <span class="cc-spacer"></span>
        <button class="btn ghost back">Tilbage</button>
        <button class="btn next">Næste</button>
      </div>`, 'creator');
    const box = m.box;
    box.addEventListener('keydown', (e) => e.stopPropagation());
    const $ = (q) => box.querySelector(q);
    const pIn = $('.cc-pname'), dIn = $('.cc-dname');
    pIn.value = name; dIn.value = dog.name;

    const renderCoats = () => {
      $('.cc-coats').innerHTML = DOG_BREEDS[dog.breed].coats.map(([n, a, b], i) =>
        `<button class="cc-sw cc-coat${dog.coat === i ? ' on' : ''}" data-coat="${i}" title="${n}" style="background:linear-gradient(135deg, ${a} 0 58%, ${b} 58% 100%)"></button>`).join('');
      box.querySelectorAll('[data-coat]').forEach((b) => b.onclick = () => { dog.coat = +b.dataset.coat; render(); });
    };

    const render = () => {
      // preview
      $('.cc-front').src = personDataURL(lookToPalette(look), 'down', 12);
      const w = dogWear(state.flags, dog);
      $('.cc-dog').src = dogDataURL(dog, 'left', 7, w);
      $('.cc-name').textContent = name || '?';
      $('.cc-dogname').innerHTML = dog.name ? `og makkeren <b>${esc(dog.name)}</b>` : '&nbsp;';
      // option highlights
      box.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', look[b.dataset.k] === LOOK_OPTIONS[b.dataset.k][+b.dataset.i][1]));
      box.querySelectorAll('[data-breed]').forEach((b) => b.classList.toggle('on', b.dataset.breed === dog.breed));
      box.querySelectorAll('[data-hat]').forEach((b) => b.classList.toggle('on', (w.hat || 'none') === b.dataset.hat));
      box.querySelectorAll('[data-scarf]').forEach((b) => b.classList.toggle('on', w.scarf === (b.dataset.scarf === '1')));
      box.querySelectorAll('[data-nisse]').forEach((b) => b.classList.toggle('on', !!look.nisse === (b.dataset.nisse === '1')));
      box.querySelectorAll('[data-hue]').forEach((b) => b.classList.toggle('on', !!look.hue === (b.dataset.hue === '1')));
      box.querySelectorAll('[data-gevir]').forEach((b) => b.classList.toggle('on', !!look.gevir === (b.dataset.gevir === '1')));
      renderCoats();
      // steps
      box.querySelectorAll('.cc-page').forEach((p) => p.classList.toggle('hidden', +p.dataset.page !== step));
      box.querySelectorAll('.cc-step').forEach((b) => { const i = +b.dataset.step; b.classList.toggle('on', i === step); b.classList.toggle('done', i < step); });
      $('.back').style.visibility = step > 0 ? 'visible' : 'hidden';
      $('.next').textContent = step < 2 ? 'Næste' : editing ? 'Gem' : 'Færdig';
    };

    const valid = (s) => {
      if (s === 0 && !name) { pIn.classList.add('bad'); pIn.focus(); return false; }
      if (s === 2 && !dog.name) { dIn.classList.add('bad'); dIn.focus(); return false; }
      return true;
    };
    const goTo = (s) => {
      // moving forward needs the steps before it filled in
      for (let i = step; i < s; i++) if (!valid(i)) { step = i; render(); return; }
      step = s; render();
      if (step === 0) pIn.focus(); else if (step === 2 && !dog.name) dIn.focus();
    };
    const finish = () => {
      if (!valid(0)) { step = 0; render(); return; }
      if (!valid(2)) return;
      state.name = name; state.look = { ...look }; state.dog = { ...dog }; save();
      applyPlayerLook(state.look); applyDog(state.dog);
      m.close(); resolve();
    };

    pIn.oninput = () => { name = cap(pIn.value.trim()); pIn.classList.remove('bad'); render(); };
    dIn.oninput = () => { dog.name = cap(dIn.value.trim()); dIn.classList.remove('bad'); render(); };
    pIn.onkeydown = (e) => { if (e.code === 'Enter') goTo(1); };
    dIn.onkeydown = (e) => { if (e.code === 'Enter') finish(); };
    box.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { look[b.dataset.k] = LOOK_OPTIONS[b.dataset.k][+b.dataset.i][1]; render(); });
    box.querySelectorAll('[data-breed]').forEach((b) => b.onclick = () => { dog.breed = b.dataset.breed; dog.coat = 0; render(); });
    box.querySelectorAll('[data-hat]').forEach((b) => b.onclick = () => { dog.hat = b.dataset.hat; render(); });
    box.querySelectorAll('[data-scarf]').forEach((b) => b.onclick = () => { dog.scarf = b.dataset.scarf === '1'; render(); });
    box.querySelectorAll('[data-nisse]').forEach((b) => b.onclick = () => { look.nisse = b.dataset.nisse === '1'; if (look.nisse) { look.hue = false; look.gevir = false; } render(); });
    box.querySelectorAll('[data-hue]').forEach((b) => b.onclick = () => { look.hue = b.dataset.hue === '1'; if (look.hue) { look.nisse = false; look.gevir = false; } render(); });
    box.querySelectorAll('[data-gevir]').forEach((b) => b.onclick = () => { look.gevir = b.dataset.gevir === '1'; if (look.gevir) { look.nisse = false; look.hue = false; } render(); });
    box.querySelectorAll('.cc-step').forEach((b) => b.onclick = () => goTo(+b.dataset.step));
    $('.back').onclick = () => goTo(Math.max(0, step - 1));
    $('.next').onclick = () => (step < 2 ? goTo(step + 1) : finish());
    $('.rnd').onclick = () => {
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      if (step === 2) {
        dog.breed = pick(Object.keys(DOG_BREEDS)); dog.coat = Math.floor(Math.random() * DOG_BREEDS[dog.breed].coats.length);
        if (!dog.name) { dog.name = pick(DOG_NAMES); dIn.value = dog.name; dIn.classList.remove('bad'); }
      } else {
        for (const [k] of ROWS) look[k] = pick(LOOK_OPTIONS[k])[1];
      }
      render();
    };

    step = editing ? 1 : 0;
    render();
    setTimeout(() => (step === 0 ? pIn : $('.next')).focus({ preventScroll: true }), 50);
  });
}
