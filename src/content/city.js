// The overworld: a stylised night-time Copenhagen built from tiles.
import { TILE } from '../art.js';

export const CITY_W = 44, CITY_H = 32;

// Buildings: x, y, w, h (in tiles), wall style, door column, location id
export const BUILDINGS = [
  { id: 'rigspolitiet', x: 2, y: 2, w: 10, h: 6, wall: 'blue', door: 6 },
  { id: 'taget', x: 18, y: 1, w: 7, h: 7, wall: 'brick', door: 21 },
  { id: 'arena', x: 34, y: 2, w: 8, h: 6, wall: 'grey', door: 37, flat: true },
  { id: 'maagevej', x: 2, y: 14, w: 5, h: 5, wall: 'brick', door: 4 },
  { id: 'laerkevej', x: 8, y: 14, w: 4, h: 5, wall: 'brick', door: 9 },
  { id: 'norrebro', x: 18, y: 15, w: 5, h: 4, wall: 'grey', door: 20, flat: true },
  { id: 'riget', x: 24, y: 13, w: 5, h: 6, wall: 'grey', door: 26, flat: true },
  { id: 'frb', x: 34, y: 14, w: 8, h: 5, wall: 'grey', door: 37, flat: true },
  { id: 'campus', x: 2, y: 24, w: 9, h: 4, wall: 'grey', door: 6, flat: true },
  { id: 'drivein', x: 18, y: 24, w: 9, h: 4, wall: 'grey', door: 22, flat: true },
  { id: 'station', x: 34, y: 24, w: 8, h: 4, wall: 'brick', door: 37 },
];

export const SPAWN = { x: 6, y: 9 }; // in front of Rigspolitiet

export function buildCity() {
  const W = CITY_W, H = CITY_H;
  const m = Array.from({ length: H }, () => Array(W).fill(TILE.GRASS));
  const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) m[y][x] = t; };

  const hRoads = [10, 21], vRoads = [14, 30];
  // sidewalks
  for (const y of hRoads) for (let x = 0; x < W; x++) { set(x, y - 1, TILE.SIDEWALK); set(x, y + 2, TILE.SIDEWALK); }
  for (const x of vRoads) for (let y = 0; y < 28; y++) { set(x - 1, y, TILE.SIDEWALK); set(x + 2, y, TILE.SIDEWALK); }
  // roads
  for (const y of hRoads) for (let x = 0; x < W; x++) { set(x, y, TILE.ROAD_H); set(x, y + 1, TILE.ROAD); }
  for (const x of vRoads) for (let y = 0; y < 28; y++) { set(x, y, TILE.ROAD_V); set(x + 1, y, TILE.ROAD); }
  for (const y of hRoads) for (const x of vRoads) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) set(x + dx, y + dy, TILE.ROAD);
  // harbour
  for (let x = 0; x < W; x++) { set(x, 28, TILE.QUAY); for (let y = 29; y < H; y++) set(x, y, TILE.WATER); }

  // buildings
  for (const b of BUILDINGS) {
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) {
      const row = y - b.y;
      let t;
      if (row < b.h - 2) t = b.flat ? TILE.ROOF_FLAT : TILE.ROOF;
      else {
        const lit = ((x * 7 + y * 13 + b.x) % 5) < 3;
        t = (x - b.x) % 2 === 1 ? TILE[`${lit ? 'WINL' : 'WIND'}_${b.wall}`] : TILE[`WALL_${b.wall}`];
      }
      set(x, y, t);
    }
    set(b.door, b.y + b.h - 1, TILE[`DOOR_${b.wall}`]);
    b.doorX = b.door; b.doorY = b.y + b.h - 1;
  }

  // border trees
  for (let x = 0; x < W; x++) if (m[0][x] === TILE.GRASS) set(x, 0, TILE.TREE);
  for (let y = 0; y < 28; y++) { if (m[y][0] === TILE.GRASS) set(0, y, TILE.TREE); if (m[y][W - 1] === TILE.GRASS) set(W - 1, y, TILE.TREE); }
  // scattered trees and hedges (away from door rows)
  const walkRows = new Set(BUILDINGS.map((b) => b.y + b.h));
  let seed = 11;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let y = 1; y < 28; y++) for (let x = 1; x < W - 1; x++) {
    if (m[y][x] !== TILE.GRASS || walkRows.has(y)) continue;
    const r = rnd();
    if (r < 0.10) set(x, y, TILE.TREE);
    else if (r < 0.13) set(x, y, TILE.HEDGE);
  }
  // street lamps on sidewalks
  const lamps = [];
  for (const y of hRoads) for (let x = 3; x < W; x += 7) for (const yy of [y - 1, y + 2]) {
    if (m[yy][x] === TILE.SIDEWALK && !BUILDINGS.some((b) => b.door === x)) { set(x, yy, TILE.LAMP); lamps.push({ x, y: yy }); }
  }
  return { data: m, lamps };
}
