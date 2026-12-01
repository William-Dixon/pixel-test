"""Builds src/assets/denmark-map.png (the Danmark map, opened from Hovedbanegården)
from OpenStreetMap data exported with overpass-turbo (tools/denmark-osm.json):
coastline, lakes, (big forests if present), motorways, main railways and towns
(sized by population).

Run:  python3 tools/make_denmark_map.py
Map data © OpenStreetMap contributors (ODbL).
"""
import json, math, zlib, random
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools' / 'denmark-osm.json'
OUT = ROOT / 'src' / 'assets' / 'denmark-map.png'

# Same frame as the 'dk' view in src/mapscreen.js
LON0, LON1, LAT0, LAT1 = 7.5, 13.35, 54.55, 57.8
W = 400
H = round(W * (LAT1 - LAT0) / ((LON1 - LON0) * math.cos(math.radians((LAT0 + LAT1) / 2))))

C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
SEA, SHALLOW, COAST = C('#0e2238'), C('#183652'), C('#6f8f6a')
FOREST, FOREST2, LAKE, LAKE_EDGE = C('#0f2418'), C('#21492f'), C('#11294a'), C('#1b3e60')
FIELDS = [C(h) for h in ('#24452f', '#2a4b30', '#1f3f2b', '#30502f', '#2b4636', '#384d2c', '#26432c')]
HEDGE = C('#1a3324')
TOWN = [C('#45484f'), C('#373b43'), C('#31353c')]
LIGHTS = [C('#e0b85e'), C('#a88e50')]
ROAD_MAJOR, ROAD_PRIMARY, RAIL = C('#d8d3c4'), C('#8f8d86'), C('#5c6270')
# points known to be open sea (Nordsøen, Skagerrak, Kattegat, Østersøen, Øresund, Storebælt, ...)
SEA_SEEDS = [(7.70, 56.50), (9.00, 57.70), (11.50, 57.00), (12.60, 54.75), (12.75, 55.70), (11.00, 55.40), (10.60, 55.75),
             # Limfjorden (several basins) and Ringkøbing Fjord, whose openings are narrower than a pixel
             (9.20, 56.95), (8.45, 56.65), (8.80, 56.95), (9.70, 57.05), (8.25, 56.00)]


def px(lon, lat):
    return ((lon - LON0) / (LON1 - LON0) * W, (LAT1 - lat) / (LAT1 - LAT0) * H)


def pts(geom):
    return [px(g['lon'], g['lat']) for g in geom if g]


def join_rings(parts):
    parts = [p[:] for p in parts if len(p) > 1]
    rings = []
    while parts:
        ring = parts.pop(0)
        changed = True
        while ring[0] != ring[-1] and changed:
            changed = False
            for i, p in enumerate(parts):
                if p[0] == ring[-1]: ring += p[1:]
                elif p[-1] == ring[-1]: ring += p[::-1][1:]
                elif p[-1] == ring[0]: ring = p[:-1] + ring
                elif p[0] == ring[0]: ring = p[::-1][:-1] + ring
                else: continue
                parts.pop(i); changed = True; break
        rings.append(ring)
    return rings


def mask_of(els):
    m = Image.new('1', (W, H), 0); d = ImageDraw.Draw(m)
    for el in els:
        if el['type'] == 'way' and el.get('geometry'):
            outer, inner = [pts(el['geometry'])], []
        elif el['type'] == 'relation':
            mem = [x for x in el.get('members', []) if x.get('geometry')]
            outer = join_rings([pts(x['geometry']) for x in mem if x.get('role') != 'inner'])
            inner = join_rings([pts(x['geometry']) for x in mem if x.get('role') == 'inner'])
        else:
            continue
        for r in outer:
            if len(r) > 2: d.polygon(r, fill=1)
        for r in inner:
            if len(r) > 2: d.polygon(r, fill=0)
    return m


def main():
    els = json.load(open(SRC))['elements']
    tag = lambda el, k: el.get('tags', {}).get(k)

    # --- sea: flood-fill from seeds, bounded by the coastline ---
    sea = Image.new('L', (W, H), 0); ds = ImageDraw.Draw(sea)
    for el in els:
        if tag(el, 'natural') == 'coastline' and el.get('geometry'):
            ds.line(pts(el['geometry']), fill=255, width=1)
    for lon, lat in SEA_SEEDS:
        x, y = map(int, px(lon, lat))
        if 0 <= x < W and 0 <= y < H and sea.getpixel((x, y)) == 0:
            ImageDraw.floodfill(sea, (x, y), 128)
    sp = sea.load()
    is_sea = lambda x, y: 0 <= x < W and 0 <= y < H and sp[x, y] == 128
    # coastline pixels themselves count as sea if they touch the sea, so the land outline stays crisp
    land = [[not is_sea(x, y) and not (sp[x, y] == 255 and any(is_sea(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))))
             for x in range(W)] for y in range(H)]
    L = lambda x, y: land[min(max(y, 0), H - 1)][min(max(x, 0), W - 1)]

    img = Image.new('RGB', (W, H), SEA); pix = img.load()
    rnd = random.Random(7)
    for y in range(H):
        for x in range(W):
            if L(x, y):
                coast = not (L(x - 1, y) and L(x + 1, y) and L(x, y - 1) and L(x, y + 1))
                if coast: pix[x, y] = COAST; continue
                # patchwork of fields with hedgerows
                fh = 4; row = y // fh; h1 = zlib.crc32(b'r%d' % row); fw = 4 + h1 % 4; xo = (h1 >> 4) % fw
                col = (x + xo) // fw; h = zlib.crc32(b'%d,%d' % (row, col))
                if (y % fh == 0 and h & 3 == 0) or ((x + xo) % fw == 0 and (h >> 2) & 3 == 0): pix[x, y] = HEDGE
                else: pix[x, y] = FIELDS[h % len(FIELDS)]
            else:
                near = any(L(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                pix[x, y] = SHALLOW if near else (C('#1a3a58') if (x + y * 3) % 23 == 0 and rnd.random() < 0.5 else SEA)

    def on_land(mask):
        m = mask.load()
        out = Image.new('1', (W, H), 0); o = out.load()
        for y in range(H):
            for x in range(W):
                if m[x, y] and L(x, y): o[x, y] = 1
        return out

    # --- forests (with lighter tree-tops) ---
    forest = on_land(mask_of([e for e in els if tag(e, 'landuse') == 'forest' or tag(e, 'natural') == 'wood']))
    fm = forest.load()
    for y in range(H):
        for x in range(W):
            if fm[x, y]: pix[x, y] = FOREST2 if zlib.crc32(b'f%d,%d' % (x, y)) % 6 == 0 else FOREST

    # --- lakes, with a lighter shore ---
    lakes = on_land(mask_of([e for e in els if tag(e, 'natural') == 'water'])); lm = lakes.load()
    for y in range(H):
        for x in range(W):
            if lm[x, y]:
                edge = not all(0 <= x + dx < W and 0 <= y + dy < H and lm[x + dx, y + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                pix[x, y] = LAKE_EDGE if edge else LAKE

    # --- towns: grey smudges with amber lights, sized by population ---
    for el in els:
        if el['type'] != 'node' or tag(el, 'place') not in ('city', 'town'): continue
        try: pop = int(str(tag(el, 'population') or '5000').replace('.', '').replace(' ', ''))
        except ValueError: pop = 5000
        cx, cy = px(el['lon'], el['lat'])
        r = 1.0 + math.sqrt(pop) / 70
        tr = random.Random(el['id'])
        lobes = [(0, 0, 1.0)] + [((tr.random() - .5) * r * 1.2, (tr.random() - .5) * r, .5 + tr.random() * .4) for _ in range(3)]
        for y in range(int(cy - r * 2) - 1, int(cy + r * 2) + 2):
            for x in range(int(cx - r * 2) - 1, int(cx + r * 2) + 2):
                if not (0 <= x < W and 0 <= y < H) or not L(x, y) or (lm[x, y]): continue
                p = max(1 - math.hypot(x - cx - ox, y - cy - oy) / (r * k) for ox, oy, k in lobes) + (tr.random() - .5) * .35
                if p < 0.08: continue
                if p < 0.22 and tr.random() < 0.5: continue
                if p > 0.25 and tr.random() < 0.10 + p * 0.15: pix[x, y] = LIGHTS[0] if tr.random() < .6 else LIGHTS[1]
                else: pix[x, y] = TOWN[0] if p > 0.6 else TOWN[1 + (tr.random() < .5)]

    # --- railways and roads ---
    d = ImageDraw.Draw(img)
    for el in els:
        if el['type'] == 'way' and el.get('geometry') and tag(el, 'railway') == 'rail' and tag(el, 'tunnel') != 'yes':
            d.line(pts(el['geometry']), fill=RAIL, width=1)
    for kind, col in ((('primary',), ROAD_PRIMARY), (('motorway', 'trunk'), ROAD_MAJOR)):
        for el in els:
            if el['type'] == 'way' and el.get('geometry') and tag(el, 'highway') in kind and tag(el, 'tunnel') != 'yes':
                d.line(pts(el['geometry']), fill=col, width=1)

    img = img.convert('P', palette=Image.ADAPTIVE, colors=32)
    img.save(OUT, optimize=True)
    print(f'{OUT.name}: {W}x{H}, {OUT.stat().st_size} bytes')
    land_frac = sum(1 for row in land for v in row if v) / (W * H)
    print(f'land {land_frac:.0%}')


if __name__ == '__main__':
    main()
