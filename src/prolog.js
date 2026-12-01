// ✏️ The opening title card, shown once right before the prologue in the player's flat.
// (The prologue itself is playable: see content/intro.js and the `hjem` place in content/places.js.)
import { ui } from './ui.js';
import { sfx, music } from './audio.js';

export function titleCard() {
  return new Promise((resolve) => {
    ui.busy = true;
    const c = document.createElement('div');
    c.className = 'daycard';
    c.innerHTML = `<div class="dc-act">EN KRIMINALGÅDE I 24 KAPITLER</div><div class="dc-title">SAGEN: KOLDE SPOR</div>
      <div class="dc-sub">Et nyt kapitel åbner, hver gang du ringer til Krogh med dagens kode – fra 1. december til juleaften.</div><div class="dc-hint">Tryk på en tast</div>`;
    document.getElementById('ui').append(c);
    requestAnimationFrame(() => c.classList.add('in'));
    sfx('card');
    const go = () => { window.removeEventListener('keydown', go); c.removeEventListener('click', go); c.classList.remove('in'); setTimeout(() => { c.remove(); ui.busy = false; resolve(); }, 500); };
    setTimeout(() => { window.addEventListener('keydown', go); c.addEventListener('click', go); }, 1200);
  });
}

// A short line on black between two scenes ("Kl. 07:20 · Polititorvet"), fades by itself
export function interstitial(text, ms = 2200) {
  return new Promise((resolve) => {
    const c = document.createElement('div');
    c.className = 'interstitial';
    c.innerHTML = `<span>${text}</span>`;
    music(null);
    document.getElementById('ui').append(c);
    requestAnimationFrame(() => c.classList.add('in'));
    setTimeout(() => { c.classList.remove('in'); setTimeout(() => { c.remove(); resolve(); }, 600); }, ms);
  });
}
