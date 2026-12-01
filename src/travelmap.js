// The metro map on every platform and the departure boards at the train stations.
// Pixel maps (from OpenStreetMap) with the routes drawn on top in red, metro-map style.
// Tap a stop to go there.
import { state, currentDay } from './state.js';
import { DAYS, LOC_NAMES } from './content/days.js';
import { unlockedDays } from './time.js';
import { STOPS, NET_STOPS, ROUTES, MINOR, MAPS, LOC_STOP, LABEL_SIDE, boardsFor } from './content/transit.js';
import kbhMap from './assets/kbh-map.png';
import dkMap from './assets/denmark-map.png';
import herningMap from './assets/herning-map.png';

const IMG = { kbh: [kbhMap, 330, 331], dk: [dkMap, 400, 399], herning: [herningMap, 330, 330] };
const VW = 1000;
const pct = (n) => `${(n * 100).toFixed(2)}%`;

// The shown part of a map: the whole picture, or a crop of it
function view(net) {
  const m = MAPS[net], [, w, h] = IMG[m.img], [b0, b1, b2, b3] = m.box, [c0, c1, c2, c3] = m.crop || m.box;
  const fx = (lon) => ((lon - b0) / (b1 - b0)) * w, fy = (lat) => ((b3 - lat) / (b3 - b2)) * h; // picture pixels
  const cw = fx(c1) - fx(c0), ch = fy(c2) - fy(c3);
  return { ratio: cw / ch, img: { w: (w / cw) * 100, h: (h / ch) * 100, x: (-fx(c0) / cw) * 100, y: (-fy(c3) / ch) * 100 }, box: [c0, c1, c2, c3] };
}
function projector(net) {
  const v = view(net), VH = Math.round(VW / v.ratio);
  const [lo0, lo1, la0, la1] = v.box;
  return { VH, P: (lon, lat) => [((lon - lo0) / (lo1 - lo0)) * VW, ((la1 - lat) / (la1 - la0)) * VH] };
}

// where a stop sits on a map (stops just off the map are pinned to the edge)
function stopXY(net, id) {
  const { P, VH } = projector(net);
  let [x, y] = P(...STOPS[id].ll);
  if (id === 'm_oerestad') [x, y] = P(12.5886, 55.6530); // pinned on M1 at the bottom edge
  return [Math.max(14, Math.min(VW - 14, x)), Math.max(14, Math.min(VH - 14, y))];
}

// days whose place is served by this stop
function daysAtStop(id) {
  return Object.keys(DAYS).map(Number).filter((d) => LOC_STOP[DAYS[d].loc] === id);
}
function tonight() { const d = currentDay(), n = unlockedDays(); return d <= n && d <= 24 && !state.solved[d] ? d : null; }
function targetOn(net) {
  const d = tonight(); if (!d) return null;
  const stop = LOC_STOP[DAYS[d].loc]; if (!stop) return null;
  if (NET_STOPS[net].includes(stop)) return { stop, d };
  if (net === 'metro' && stop.startsWith('t_')) return { stop: 'm_kbh', d, via: true }; // the train leaves from København H
  if (net === 'rail' && stop === 't_snejbjerg') return { stop: 't_herning', d, via: true };
  return null;
}

function routesSvg(net) {
  const { P, VH } = projector(net);
  const W = { metro: net === 'metro' ? 9 : 7, stog: 4, bus: 3.5, rail: 6, local: 4 };
  const lines = ROUTES[net].map((r) => {
    const off = (r.off || 0) * 5;
    const pts = r.pts.map((ll) => P(...ll).map((v) => v.toFixed(1)).join(',')).join(' ');
    const dash = r.style === 'bus' ? 'stroke-dasharray="14 9"' : r.style === 'local' ? 'stroke-dasharray="10 8"' : '';
    const col = r.style === 'metro' ? r.shade : r.style === 'stog' ? '#b9b3a6' : '#e0453c';
    return `<polyline class="rt ${r.style}" points="${pts}" transform="translate(${off},${-off})" stroke="${col}" stroke-width="${W[r.style]}" ${dash}/>`;
  }).join('');
  // a small badge with the line's name where it enters the map
  const badges = ROUTES[net].filter((r) => net === 'metro' && r.style === 'metro').map((r) => {
    let x, y;
    if (r.badge) [x, y] = P(...r.badge);
    else {
      const inside = r.pts.map((ll) => P(...ll)).filter(([px, py]) => px > 30 && px < VW - 60 && py > 30 && py < VH - 30);
      if (!inside.length) return '';
      [x, y] = r.ring ? inside[Math.floor(inside.length * 0.6)] : inside[0];
    }
    const t = r.name, bw = 14 + t.length * 13;
    return `<g class="rt-badge" transform="translate(${(x - bw / 2).toFixed(1)},${(y - 13).toFixed(1)})"><rect width="${bw}" height="26" rx="3" fill="${r.shade}"/><text x="${bw / 2}" y="20">${t}</text></g>`;
  }).join('');
  const minor = MINOR[net].map(([n, lon, lat]) => { const [x, y] = P(lon, lat); return `<circle class="minor" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"><title>${n}</title></circle>`; }).join('');
  return { VH, svg: `<svg class="tm-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="none">${lines}${minor}${badges}</svg>` };
}

const LEGEND = {
  metro: ['M1', 'M2', 'M3', 'M4'].map((n) => `<span class="lg metro" style="border-top-color:${ROUTES.metro.find((r) => r.name === n).shade}"></span>${n}`).join(' ') + ' <span class="lg stog" style="border-top-color:#b9b3a6"></span>S-tog',
  rail: '<span class="lg rail"></span>Tog <span class="lg local"></span>Lokaltog',
  herning: '<span class="lg rail"></span>Lokaltog <span class="lg local"></span>Intercity',
};

export function openTravel(stopId) {
  return new Promise((resolve) => {
    const nets = boardsFor(stopId);
    const here = STOPS[stopId];
    const kindTitle = here.kind === 'metro' ? 'Metrokort' : 'Afgangstavle';
    const o = document.createElement('div');
    o.className = 'travel';
    o.innerHTML = `
      <div class="tm-box">
        <div class="tm-head">
          <div><div class="tm-title">${kindTitle}</div><div class="tm-sub">Du er her: <b>${here.name}</b></div></div>
          <div class="tm-tabs">${nets.length > 1 ? nets.map((n, i) => `<button class="cf-tab ${i ? '' : 'on'}" data-net="${n}">${n === 'rail' ? 'Danmark' : n === 'herning' ? 'Herning – Snejbjerg' : 'København'}</button>`).join('') : ''}</div>
          <button class="btn small ghost tm-close">Luk [Esc]</button>
        </div>
        <div class="tm-body"><div class="tm-mapwrap"></div><div class="tm-side"></div></div>
      </div>`;
    document.getElementById('ui').append(o);
    const wrap = o.querySelector('.tm-mapwrap'), side = o.querySelector('.tm-side');

    const done = (v) => { window.removeEventListener('keydown', key, true); o.classList.add('out'); setTimeout(() => o.remove(), 180); resolve(v); };
    const key = (e) => { if (e.code === 'Escape') { e.stopPropagation(); e.preventDefault(); done(null); } };
    window.addEventListener('keydown', key, true);
    o.querySelector('.tm-close').onclick = () => done(null);

    function show(net) {
      o.querySelectorAll('.tm-tabs .cf-tab').forEach((t) => t.classList.toggle('on', t.dataset.net === net));
      const m = MAPS[net], [src] = IMG[m.img], v = view(net);
      const { VH, svg } = routesSvg(net);
      const target = targetOn(net);
      const stops = NET_STOPS[net].map((id) => {
        const [x, y] = stopXY(net, id), s = STOPS[id];
        const isHere = id === stopId || (net === 'rail' && stopId === 't_kbh' && id === 't_kbh');
        const isTarget = target && target.stop === id;
        const label = id === 'm_oerestad' ? 'Ørestad ↓' : s.name;
        return `<button class="tm-stop ${isHere ? 'here' : ''} ${isTarget ? 'target' : ''} side-${LABEL_SIDE[id] || 'r'}" style="left:${pct(x / VW)};top:${pct(y / VH)}" data-id="${id}" ${isHere ? 'disabled' : ''}>
          <span class="tm-dot"></span><span class="tm-name">${label}${isHere ? ' <i>· du er her</i>' : ''}</span>
          ${isTarget ? '<span class="tm-flag">!</span>' : ''}</button>`;
      }).join('');
      wrap.innerHTML = `<div class="tm-map" style="aspect-ratio:${v.ratio.toFixed(4)};width:min(100%, calc(min(78vh, 760px) * ${v.ratio.toFixed(4)}))">
          <img class="pix" src="${src}" alt="" style="width:${v.img.w}%;height:${v.img.h}%;left:${v.img.x}%;top:${v.img.y}%;filter:brightness(${m.dim}) saturate(0.85)">
          ${svg}<div class="tm-stops">${stops}</div>
          <div class="tm-credit">Kort: © OpenStreetMap</div>
        </div>`;

      // the side panel: tonight's route + what each stop serves
      const d = tonight();
      const t = d ? `<div class="tm-tonight"><div class="tm-k">I aften · Dag ${d}</div><div class="tm-v">${DAYS[d].title}</div><div class="tm-w">${LOC_NAMES[DAYS[d].loc]}</div>${target?.via ? `<div class="tm-w">${target.stop === 'm_kbh' ? 'Tag metroen til København H – togene kører fra hallen ovenpå.' : 'Tag toget til Herning, og skift til lokaltoget til Snejbjerg.'}</div>` : ''}</div>` : '<div class="tm-tonight"><div class="tm-k">I aften</div><div class="tm-w">Ingen åben sag lige nu. Du kan frit køre rundt og besøge steder, du allerede har været.</div></div>';
      side.innerHTML = `<h4>${m.title}</h4>${t}<div class="tm-legend">${LEGEND[net]}</div>
        <div class="tm-info hidden"></div><p class="tm-help">Klik på et stop for at køre dertil.</p>`;
      const info = side.querySelector('.tm-info');
      wrap.querySelectorAll('.tm-stop').forEach((b) => {
        const id = b.dataset.id, s = STOPS[id];
        const places = Object.entries(LOC_STOP).filter(([, v]) => v === id).map(([k]) => LOC_NAMES[k]);
        b.onmouseenter = b.onfocus = () => { info.classList.remove('hidden'); info.innerHTML = `<b>${s.name}</b><br>${places.length ? 'Gå herfra til: ' + places.join(', ') : s.about}`; };
        b.onclick = () => done(id);
      });
    }
    o.querySelectorAll('.tm-tabs .cf-tab').forEach((t) => { t.onclick = () => show(t.dataset.net); });
    show(nets[0]);
  });
}

// A short ride: the train pulls out, the line rushes past, and you arrive.
export function ride(from, to) {
  return new Promise((resolve) => {
    const a = STOPS[from], b = STOPS[to];
    const metro = b.kind === 'metro';
    const common = metro ? (a.lines || []).find((l) => (b.lines || []).includes(l)) : null;
    const line = metro ? (common ? `${common} · Metro` : 'Metro') : (to === 't_snejbjerg' || from === 't_snejbjerg' ? 'Lokaltog' : to === 't_glostrup' || from === 't_glostrup' ? 'S-tog' : to === 't_herning' || from === 't_herning' ? 'Intercity' : 'Regionaltog');
    const o = document.createElement('div');
    o.className = `ride ${metro ? 'metro' : 'rail'}`;
    o.innerHTML = `<div class="rd-line">${line}</div>
      <div class="rd-names"><span>${a.name}</span><span class="rd-arrow">➜</span><span>${b.name}</span></div>
      <div class="rd-track"><div class="rd-rail"></div><div class="rd-train"></div></div>
      <div class="rd-next">Næste station: ${b.name}</div>`;
    document.getElementById('ui').append(o);
    requestAnimationFrame(() => o.classList.add('in'));
    setTimeout(() => o.classList.add('out'), 2300);
    setTimeout(() => { o.remove(); resolve(); }, 2700);
  });
}
