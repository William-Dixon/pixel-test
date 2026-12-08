// The investigation board: people pinned to a cork board with red string.
// Click a person to see what we know and the finds connected to them.
// All the finds together are on the "Beviser" tab, and the clue notes on "Noter".
// In the game, finds have a "Tag frem" button: she then holds it in her hand (ui.hold) and uses it with E.
import { ui } from './ui.js';
import { state } from './state.js';
import { portraitDataURL } from './art.js';
import { BOARD_PEOPLE, BOARD_LINKS } from './content/board.js';
import { closeUp } from './content/evidence.js';
import { sfx } from './audio.js';

const tilt = (id) => ((id.charCodeAt(0) * 7 + id.length * 13) % 9) - 4; // a stable little tilt per card

export function openBoard() {
  const canUse = ui.canHold && !document.querySelector('.menu'); // not from the main menu
  const people = BOARD_PEOPLE.filter((p) => p.show(state));
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  const lines = [
    ...people.filter((p) => p.id !== 'maja').map((p) => ['maja', p.id]),
    ...BOARD_LINKS.filter(([a, b]) => byId[a] && byId[b]),
  ].filter(([a, b]) => byId[a] && byId[b]);

  const card = (p) => `
    <div class="b2-card" data-id="${p.id}" style="left:${p.pos[0]}%;top:${p.pos[1]}%;--r:${tilt(p.id)}deg" tabindex="0">
      <div class="pin"></div>
      ${p.portrait ? `<img src="${portraitDataURL(p.portrait)}" alt="">` : '<div class="b2-sil">?</div>'}
      <div class="b2-name">${p.name}</div><div class="b2-role">${p.role}</div>
    </div>`;
  const notes = state.clues.length
    ? state.clues.map((c, i) => `<div class="note" style="--r:${((i * 37) % 9) - 4}deg"><div class="pin"></div><div class="note-day">Dag ${c.day}</div><b>${c.title}</b><p>${c.text}</p></div>`).join('')
    : '<p class="empty">Ingen noter endnu.</p>';

  const finds = people.flatMap((p) => p.items).filter((x) => x.when(state));
  const itemHtml = (x) => `<div class="b2-item"><button class="b2-look" data-key="${x.key}" title="Se nærmere">${x.pic || ''}<span>${x.title}</span><em>🔍 Se nærmere</em></button>${canUse && x.hold ? `<button class="btn small b2-use" data-key="${x.key}">${ui.held?.key === x.key ? 'Læg væk' : 'Tag frem'}</button>` : ''}</div>`;
  const m = ui.modal(`
    <h2>Efterforskningstavle</h2>
    <div class="sub">Sag: Forsvindingen af Maja Lund · Efterforsker: ${state.name || '–'}</div>
    <div class="b2-tabs"><button class="cf-tab on" data-tab="people">Personer</button><button class="cf-tab" data-tab="finds">Beviser (${finds.length})</button><button class="cf-tab" data-tab="notes">Noter (${state.clues.length})</button></div>
    <div class="b2" data-pane="people">
      <div class="b2-cork">
        <svg class="b2-strings" viewBox="0 0 100 100" preserveAspectRatio="none">
          ${lines.map(([a, b]) => `<line x1="${byId[a].pos[0]}" y1="${byId[a].pos[1]}" x2="${byId[b].pos[0]}" y2="${byId[b].pos[1]}"/>`).join('')}
        </svg>
        ${people.map(card).join('')}
      </div>
      <div class="b2-detail"><p class="b2-hint">Klik på en person for at se, hvad vi ved – og hvilke beviser der hører til.</p></div>
    </div>
    <div class="b2-finds" data-pane="finds" style="display:none">${finds.length ? finds.map(itemHtml).join('') : '<p class="b2-hint">Ingen beviser endnu.</p>'}</div>
    <div class="cork" data-pane="notes" style="display:none">${notes}</div>
    <div class="row"><button class="btn close">Luk [T]</button></div>`, 'board2');

  const box = m.box, detail = box.querySelector('.b2-detail');
  const show = (id) => {
    const p = byId[id];
    box.querySelectorAll('.b2-card').forEach((c) => c.classList.toggle('sel', c.dataset.id === id));
    const facts = p.facts.filter((x) => x.when(state));
    const items = p.items.filter((x) => x.when(state));
    detail.innerHTML = `
      <div class="b2-head">
        ${p.portrait ? `<img src="${portraitDataURL(p.portrait)}" alt="">` : '<div class="b2-sil">?</div>'}
        <div><div class="b2-dname">${p.name}</div><div class="b2-drole">${p.role}</div></div>
      </div>
      <h4>Det ved vi</h4>
      ${facts.length ? `<ul class="b2-facts">${facts.map((x) => `<li><span class="b2-day">Dag ${x.day}</span>${x.text}</li>`).join('')}</ul>` : '<p class="b2-hint">Ingenting endnu.</p>'}
      <h4>Beviser</h4>
      ${items.length ? `<div class="b2-items">${items.map(itemHtml).join('')}</div>` : '<p class="b2-hint">Ingen beviser knyttet til personen endnu.</p>'}`;
  };
  box.querySelectorAll('.b2-card').forEach((c) => {
    c.onclick = () => show(c.dataset.id);
    c.onkeydown = (e) => { if (['Enter', 'Space'].includes(e.code)) { e.preventDefault(); show(c.dataset.id); } };
  });
  box.querySelectorAll('.b2-tabs .cf-tab').forEach((t) => t.onclick = () => {
    box.querySelectorAll('.b2-tabs .cf-tab').forEach((x) => x.classList.toggle('on', x === t));
    box.querySelectorAll('[data-pane]').forEach((pane) => { pane.style.display = pane.dataset.pane === t.dataset.tab ? '' : 'none'; });
  });
  show('maja');
  // "Tag frem": put the board away and hold the find
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.b2-use'); if (!b) return;
    const it = finds.find((x) => x.key === b.dataset.key);
    close(); ui.hold(ui.held?.key === it.key ? null : it);
  });

  // "Se nærmere": the big version on top of the board
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.b2-look'); if (!b) return;
    const it = finds.find((x) => x.key === b.dataset.key);
    lookAt(it, canUse && it.hold ? () => { close(); ui.hold(it); } : null);
  });

  const close = () => { window.removeEventListener('keydown', key); m.close(); };
  const key = (e) => { if (['KeyT', 'Escape'].includes(e.code)) close(); };
  box.querySelector('.close').onclick = close;
  setTimeout(() => window.addEventListener('keydown', key), 100);
}

function lookAt(it, take) {
  const big = closeUp(it.key, state); if (!big) return;
  sfx('click');
  const back = document.createElement('div'); back.className = 'modal-back ev-back';
  back.innerHTML = `<div class="modal ev"><h2>${it.title}</h2><div class="sub">Fundet dag ${it.day}</div><div class="ev-art">${big.html}</div><p class="ev-text">${big.text}</p>
    <div class="row">${take ? '<button class="btn ghost take">Tag frem</button>' : ''}<button class="btn shut">Tilbage til tavlen</button></div></div>`;
  document.getElementById('ui').append(back);
  const shut = () => { window.removeEventListener('keydown', key, true); back.remove(); };
  // keys stay here, so T and Esc don't also close the board behind it
  const key = (e) => { e.stopImmediatePropagation(); if (['KeyT', 'Escape'].includes(e.code)) { e.preventDefault(); shut(); } };
  window.addEventListener('keydown', key, true);
  back.onclick = (e) => { if (e.target === back) shut(); };
  back.querySelector('.shut').onclick = shut;
  if (take) back.querySelector('.take').onclick = () => { shut(); take(); };
  const pages = [...back.querySelectorAll('[data-page]')], turns = back.querySelectorAll('[data-turn]'); let p = 0;
  const turn = (d) => { p += d; pages.forEach((x, i) => { x.hidden = i !== p; }); turns.forEach((b) => { const n = p + +b.dataset.turn; b.disabled = n < 0 || n >= pages.length; }); };
  turns.forEach((b) => { b.onclick = () => { sfx('click'); turn(+b.dataset.turn); }; });
  if (pages.length) turn(0);
  back.querySelector('.shut').focus({ preventScroll: true });
}
