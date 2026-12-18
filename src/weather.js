// ✏️ WEATHER + CHRISTMAS LIGHTS: December gets more wintery evening by evening.
// The weather follows the calendar (day 1–24 of December), not how far she has come in the case.
// Test builds: use ?dag=12 (or higher) to see the snow.
import { TS } from './art.js';
import { unlockedDays } from './time.js';

// ✏️ 18 Dec (William): it snows everywhere now – on every evening, also when she replays an earlier day.
// (Before: rain until 7, sleet from 8, snow from 12. Set these back to 8 and 12 to bring the rain back.)
export const SLEET_FROM = 1;  // ✏️ from this evening: rain with a few snowflakes
export const SNOW_FROM = 1;  // ✏️ snow instead of rain
export const HEAVY_FROM = 18; // ✏️ thick snow

const day = () => Math.max(1, Math.min(24, unlockedDays()));
export function weather() {
  const d = day();
  return d >= HEAVY_FROM ? 'heavy' : d >= SNOW_FROM ? 'snow' : d >= SLEET_FROM ? 'sleet' : 'rain';
}
export const snowing = () => ['snow', 'heavy'].includes(weather()); // (no rain sound then)

// rain, sleet or snow falling over an outdoor area
export function addWeather(scene, force) {
  const w = force || weather();
  if (w === 'rain' || w === 'sleet') scene.addRain();
  if (w === 'rain') return;
  if (!scene.textures.exists('snowflake')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1); g.fillRect(0, 0, 2, 2); g.generateTexture('snowflake', 2, 2); g.destroy();
  }
  const W = scene.mapW * TS, H = scene.mapH * TS;
  const heavy = w === 'heavy', sleet = w === 'sleet';
  scene.add.particles(0, 0, 'snowflake', {
    x: { min: -30, max: W + 20 }, y: -6,
    lifespan: (H / 28) * 1000 + 1500,
    speedY: { min: 20, max: heavy ? 46 : 38 }, speedX: { min: -14, max: 8 },
    quantity: heavy ? 3 : sleet ? 1 : 2, frequency: heavy ? 55 : sleet ? 260 : 90,
    scale: { min: 0.5, max: heavy ? 1.2 : 1 }, alpha: { start: 0.95, end: 0.55 },
  }).setDepth(30);
}

// a string of Christmas lights along a building: more bulbs every evening
export function addLights(scene, rowY) {
  const W = scene.mapW * TS, n = Math.min(40, 6 + day() * 1.5) | 0;
  const y0 = rowY * TS + 2, cols = [0xe0403a, 0xf2c76b, 0x5fa3c9, 0x7ad17a, 0xe9e3d0];
  const wire = scene.add.graphics().setDepth(3);
  wire.lineStyle(1, 0x111216, 0.9);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const x = 6 + (i + 0.5) * ((W - 12) / n);
    pts.push([x, y0 + 2 + Math.sin((i / n) * Math.PI * 6) ** 2 * 3]); // gentle sagging between hooks
  }
  wire.strokePoints(pts.map(([x, y]) => ({ x, y })));
  pts.forEach(([x, y], i) => {
    const c = cols[i % cols.length];
    const b = scene.add.rectangle(x, y + 1, 2, 2, c).setDepth(22);
    const g = scene.addGlow(x, y + 1, 0.22, 0.45, c);
    scene.tweens.add({ targets: [b, g], alpha: 0.35, yoyo: true, repeat: -1, duration: 700 + ((i * 137) % 900), delay: (i * 211) % 1300 });
  });
}

// ✏️ snow lying on the ground (outdoor areas, when it snows): a few white flecks on every walkable tile and a
// drift along the foot of walls, hedges and cars. One picture per area, laid just above the map.
export function addSnowCover(scene) {
  if (!snowing()) return;
  const L = scene.layer, W = scene.mapW, H = scene.mapH, key = `snowcover_${scene.placeId}_${scene.areaId}`;
  if (!scene.textures.exists(key)) {
    const t = scene.textures.createCanvas(key, W * TS, H * TS), g = t.getContext();
    let seed = W * 977 + H * 31;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const heavy = weather() === 'heavy';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const tile = L.getTileAt(x, y), walk = tile && !tile.collides;
      if (walk) {
        const n = (heavy ? 7 : 4) + Math.floor(rnd() * 4);
        for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.6 ? 'rgba(244,248,253,0.75)' : 'rgba(207,218,232,0.7)'; g.fillRect(x * TS + Math.floor(rnd() * 15), y * TS + Math.floor(rnd() * 15), 2, 1); }
        const above = L.getTileAt(x, y - 1);
        if (above && above.collides) { // a drift against the wall above
          g.fillStyle = 'rgba(232,238,246,0.85)'; g.fillRect(x * TS, y * TS, TS, 2);
          for (let i = 0; i < 4; i++) g.fillRect(x * TS + Math.floor(rnd() * 13), y * TS + 2, 3 + Math.floor(rnd() * 3), 1);
        }
      }
    }
    t.refresh();
  }
  scene.add.image(0, 0, key).setOrigin(0).setDepth(0.5);
}
