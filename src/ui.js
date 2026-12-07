// DOM overlay UI: HUD, prompts, dialogue, modals. Crisp text over the pixel game.
import '@fontsource/vt323';
import './style.css';
import { portraitDataURL } from './art.js';
import { voice, sfx, settings, toggleMute } from './audio.js';
import { state } from './state.js';

const root = document.getElementById('ui');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

export const ui = {
  held: null, // the find she's holding: { key, title, pic } (from the board, not saved)
  canHold: false, // true while she's walking around (not behind the main menu)
  busy: false, // true while dialogue or a modal is open → game input paused

  init() {
    this.hud = el('div', 'hud');
    this.hudLeft = el('div', 'hud-left');
    this.hudRight = el('div', 'hud-right');
    this.menuBtn = el('button', 'btn small ghost', 'Menu [Esc]');
    this.boardBtn = el('button', 'btn small', 'Tavle [T]');
    this.soundBtn = el('button', 'btn small ghost', settings.muted ? '🔇' : '🔊');
    this.soundBtn.title = 'Lyd til/fra';
    this.soundBtn.onclick = () => { this.soundBtn.textContent = toggleMute() ? '🔇' : '🔊'; this.soundBtn.blur(); };
    this.hudRight.append(this.soundBtn, this.menuBtn, this.boardBtn);
    this.hud.append(this.hudLeft, this.hudRight);
    this.prompt = el('div', 'prompt hidden');
    this.help = el('div', 'help', 'Piletaster / WASD: gå &nbsp;·&nbsp; E / mellemrum: tal &amp; undersøg &nbsp;·&nbsp; T: tavle &nbsp;·&nbsp; Esc: menu');
    this.dialog = el('div', 'dialog hidden');
    this.toastEl = el('div', 'toast hidden');
    this.heldEl = el('div', 'held hidden');
    root.append(this.hud, this.heldEl, this.prompt, this.help, this.dialog, this.toastEl);
    this.setHudVisible(false);
  },

  setHudVisible(v) { this.hud.style.display = this.help.style.display = this.heldEl.style.display = v ? '' : 'none'; },
  setHud(left) { this.hudLeft.innerHTML = left; },
  showPrompt(text) { if (text) { this.prompt.innerHTML = text; this.prompt.classList.remove('hidden'); } else this.prompt.classList.add('hidden'); },

  // take a find out (or put it away: null)
  hold(item) {
    this.held = item; const h = this.heldEl;
    h.classList.toggle('hidden', !item); h.innerHTML = '';
    if (!item) return;
    sfx('click');
    h.append(el('div', 'held-pic', item.pic || ''), el('div', 'held-txt', `<span>I hånden</span>${item.title}`));
    const b = el('button', 'btn small ghost', 'Læg væk'); b.onclick = () => { if (!this.busy) this.hold(null); }; h.append(b);
    this.toast('Gå hen til det, du vil bruge beviset på, og tryk <b>E</b>', 4500);
  },

  toast(text, ms = 3500) {
    this.toastEl.innerHTML = text; this.toastEl.classList.remove('hidden');
    clearTimeout(this._tt); this._tt = setTimeout(() => this.toastEl.classList.add('hidden'), ms);
  },

  // ----- dialogue -----
  // say(speaker, text, portraitKey) → resolves when the player advances
  say(name, text, who) {
    return new Promise((resolve) => {
      this.busy = true; this.showPrompt(null);
      const d = this.dialog; d.innerHTML = ''; d.classList.remove('hidden');
      if (who) { const img = el('img', 'portrait'); img.src = portraitDataURL(who); d.append(img); }
      const body = el('div', 'dialog-body');
      if (name) body.append(el('div', 'dialog-name', name));
      const t = el('div', 'dialog-text'); body.append(t);
      const more = el('div', 'dialog-more', '▼'); body.append(more);
      d.append(body);
      let i = 0, done = false;
      // who is talking: a portrait key, the player (name but no portrait) or the narrator
      const vk = who || (name ? (name === state.name ? 'player' : 'n:' + name) : 'narrator');
      const plain = text.replace(/<[^>]*>/g, '');
      // typing speed: ms per letter, plus little pauses after punctuation
      const CHAR_MS = 14, PAUSE = { ',': 140, ';': 160, ':': 160, '.': 320, '!': 320, '?': 320, '…': 380 };
      let timer = null, shown = 0;
      const step = () => {
        if (text[i] === '<') { const end = text.indexOf('>', i); i = end < 0 ? text.length : end + 1; } // skip html tags whole
        else i += 1;
        t.innerHTML = text.slice(0, i); if (i >= text.length) return finish();
        const ch = text[i - 1];
        if (/[\p{L}\d]/u.test(ch) && shown++ % 3 === 0) voice(vk);
        const next = text[i];
        timer = setTimeout(step, CHAR_MS + (next === ' ' || next === undefined ? (PAUSE[ch] || 0) : 0));
      };
      timer = setTimeout(step, CHAR_MS);
      const finish = () => { clearTimeout(timer); t.innerHTML = text; done = true; more.style.visibility = 'visible'; };
      more.style.visibility = 'hidden';
      const advance = (e) => {
        if (e.type === 'keydown' && !['Space', 'Enter', 'KeyE'].includes(e.code)) return;
        e.preventDefault();
        if (!done) return finish();
        window.removeEventListener('keydown', advance); d.removeEventListener('click', advance);
        d.classList.add('hidden'); this.busy = false; resolve();
      };
      setTimeout(() => { window.addEventListener('keydown', advance); d.addEventListener('click', advance); }, 120);
    });
  },

  async talk(lines) { for (const l of lines) await this.say(...l); },

  // choose(speaker, question, options[]) → resolves with index
  choose(name, text, options, who) {
    return new Promise((resolve) => {
      this.busy = true; this.showPrompt(null);
      const d = this.dialog; d.innerHTML = ''; d.classList.remove('hidden');
      if (who) { const img = el('img', 'portrait'); img.src = portraitDataURL(who); d.append(img); }
      const body = el('div', 'dialog-body');
      if (name) body.append(el('div', 'dialog-name', name));
      body.append(el('div', 'dialog-text', text));
      const list = el('div', 'choices');
      let sel = 0;
      const items = options.map((o, i) => { const b = el('div', 'choice', o); b.onclick = () => pick(i); list.append(b); return b; });
      const render = () => { items.forEach((b, i) => b.classList.toggle('sel', i === sel)); items[sel]?.scrollIntoView({ block: 'nearest' }); };
      render(); body.append(list); d.append(body);
      voice(who || (name ? 'n:' + name : 'narrator'));
      const key = (e) => {
        if (['ArrowUp', 'KeyW'].includes(e.code)) { sel = (sel + items.length - 1) % items.length; render(); sfx('click'); }
        else if (['ArrowDown', 'KeyS'].includes(e.code)) { sel = (sel + 1) % items.length; render(); sfx('click'); }
        else if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); pick(sel); }
      };
      const pick = (i) => { window.removeEventListener('keydown', key); d.classList.add('hidden'); this.busy = false; resolve(i); };
      setTimeout(() => window.addEventListener('keydown', key), 150);
    });
  },

  // ----- modals -----
  modal(html, cls = '') {
    this.busy = true; this.showPrompt(null);
    const back = el('div', 'modal-back');
    const box = el('div', `modal ${cls}`, html);
    back.append(box); root.append(back);
    const close = () => { back.remove(); this.busy = false; };
    return { back, box, close };
  },

  // A simple message modal with a button
  message(title, html, button = 'Fortsæt', cls = '') {
    return new Promise((resolve) => {
      const m = this.modal(`<h2>${title}</h2><div class="msg">${html}</div><div class="row"><button class="btn">${button}</button></div>`, cls);
      const btn = m.box.querySelector('.btn');
      const go = () => { window.removeEventListener('keydown', key); m.close(); resolve(); };
      const key = (e) => { if (e.code === 'Enter') go(); };
      btn.onclick = go; setTimeout(() => window.addEventListener('keydown', key), 300);
      btn.focus();
    });
  },

  // Episode-style title card at the start of a day
  async dayCard(day, act, title, subtitle) {
    return new Promise((resolve) => {
      this.busy = true;
      const c = el('div', 'daycard', `<div class="dc-act">${act}</div><div class="dc-day">Dag ${day}</div><div class="dc-title">${title}</div><div class="dc-sub">${subtitle}</div><div class="dc-hint">Tryk på en tast</div>`);
      root.append(c);
      requestAnimationFrame(() => c.classList.add('in'));
      sfx('card');
      const go = () => { window.removeEventListener('keydown', go); c.removeEventListener('click', go); c.classList.remove('in'); setTimeout(() => { c.remove(); this.busy = false; resolve(); }, 500); };
      setTimeout(() => { window.addEventListener('keydown', go); c.addEventListener('click', go); }, 1200);
    });
  },

  // Investigation board
  board(clues, name) {
    const notes = clues.length
      ? clues.map((c, i) => `<div class="note" style="--r:${((i * 37) % 9) - 4}deg"><div class="pin"></div><div class="note-day">Dag ${c.day}</div><b>${c.title}</b><p>${c.text}</p></div>`).join('')
      : '<p class="empty">Tavlen er tom. Endnu.</p>';
    const m = this.modal(`<h2>Efterforskningstavle</h2><div class="sub">Sag: Forsvindingen af Maja Lund · Efterforsker: ${name || '–'}</div><div class="cork">${notes}</div><div class="row"><button class="btn">Luk [T]</button></div>`, 'board');
    const close = () => { window.removeEventListener('keydown', key); m.close(); };
    const key = (e) => { if (['KeyT', 'Escape'].includes(e.code)) close(); };
    m.box.querySelector('.btn').onclick = close;
    setTimeout(() => window.addEventListener('keydown', key), 100);
  },

  // Evidence bag → present reveal
  evidenceBag(day, present) {
    return new Promise((resolve) => {
      const m = this.modal(`
        <h2>Bevispose #${day}</h2>
        <div class="bag" tabindex="0">
          <div class="bag-top"></div>
          <div class="bag-label">BEVIS · SAG 2026-1201 · DAG ${day}</div>
          <div class="bag-hint">Klik for at åbne</div>
        </div>
        <div class="present hidden"><div class="present-title">${present.title}</div><div class="present-text">${present.text}</div></div>
        <div class="row"><button class="btn hidden">Fortsæt</button></div>`, 'evidence');
      const bag = m.box.querySelector('.bag'), pres = m.box.querySelector('.present'), btn = m.box.querySelector('.btn');
      const open = () => {
        if (bag.classList.contains('open')) return;
        sfx('bag');
        bag.classList.add('open');
        setTimeout(() => { bag.style.display = 'none'; pres.classList.remove('hidden'); btn.classList.remove('hidden'); btn.focus(); }, 700);
      };
      bag.onclick = open;
      bag.onkeydown = (e) => { if (['Enter', 'Space'].includes(e.code)) open(); };
      bag.focus();
      btn.onclick = () => { m.close(); resolve(); };
    });
  },
};
