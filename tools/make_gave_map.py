"""Builds src/assets/gave-map.png, the map in the bonus case "Den sidste gave" (src/content/gaven.js).
Two OpenStreetMap exports are combined: tools/export_copenhagen.json (William's second export, 25 Dec: roads, rail, metro,
water, parks, beaches; 20 MB, not kept in the project: put your export there to run this) and tools/kbh-osm.json (more green areas).

Run:  python3 tools/make_gave_map.py
Map data © OpenStreetMap contributors (ODbL).
"""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw
from make_kbh_map import join_rings, MAJOR, TERTIARY, MINOR, PARK_LEISURE, PARK_LANDUSE

ROOT = Path(__file__).resolve().parent.parent
# ✏️ the same frame as FRAME in src/content/gaven.js
LON0, LON1, LAT0, LAT1 = 12.520, 12.656, 55.6405, 55.6965
W = 560
H = round(W * (LAT1 - LAT0) / ((LON1 - LON0) * math.cos(math.radians((LAT0 + LAT1) / 2))))
COL = dict(block=(0x2c, 0x30, 0x38), park=(0x2f, 0x5a, 0x3b), water=(0x1b, 0x3f, 0x62), sand=(0xb8, 0xa0, 0x6c), rail=(0x6e, 0x5a, 0x62), subway=(0x8a, 0x5c, 0x74),
           minor=(0x44, 0x49, 0x53), tertiary=(0x74, 0x77, 0x7c), major=(0xb5, 0xb0, 0xa2), house=(0xd8, 0x9a, 0x55))
# points in Øresund: the sea is flood-filled from here (the harbour itself comes from the export's water areas)
SEA = [(12.6540, 55.6900), (12.6540, 55.6600), (12.6540, 55.6420)]
px = lambda lon, lat: ((lon - LON0) / (LON1 - LON0) * W, (LAT1 - lat) / (LAT1 - LAT0) * H)
pts = lambda geom: [px(g['lon'], g['lat']) for g in geom if g]

m = {k: Image.new('L', (W, H), 0) for k in ('park', 'water', 'sand', 'house', 'coast')}
lines = {k: [] for k in ('rail', 'subway', 'minor', 'tertiary', 'major')}
def area(im, el):
    d = ImageDraw.Draw(im)
    if el['type'] == 'way': rings, holes = [pts(el.get('geometry') or [])], []
    else:
        g = lambda inner: join_rings([pts(x['geometry']) for x in el.get('members', []) if x.get('geometry') and (x.get('role') == 'inner') == inner])
        rings, holes = g(False), g(True)
    for r in rings:
        if len(r) > 2: d.polygon(r, fill=255)
    for r in holes:
        if len(r) > 2: d.polygon(r, fill=0)

seen = set()
for f in ('export_copenhagen.json', 'kbh-osm.json'):
    for el in json.load(open(ROOT / 'tools' / f))['elements']:
        if (el['type'], el['id']) in seen: continue
        seen.add((el['type'], el['id']))
        t = el.get('tags', {}); h = t.get('highway')
        if t.get('natural') == 'coastline' and el.get('geometry'): ImageDraw.Draw(m['coast']).line(pts(el['geometry']), fill=255, width=1)
        elif t.get('natural') == 'water': area(m['water'], el)
        elif t.get('natural') == 'beach': area(m['sand'], el)
        elif t.get('leisure') in PARK_LEISURE or t.get('landuse') in PARK_LANDUSE: area(m['park'], el)
        elif 'building' in t and t['building'] not in ('church', 'cathedral'): area(m['house'], el)
        elif t.get('railway') == 'subway': lines['subway'].append(pts(el.get('geometry') or []))
        elif t.get('railway') in ('rail', 'light_rail') and t.get('tunnel') != 'yes' and t.get('service') is None: lines['rail'].append(pts(el.get('geometry') or []))
        elif h and t.get('tunnel') != 'yes':
            k = 'major' if h in MAJOR else 'tertiary' if h in TERTIARY else 'minor' if h in MINOR else None
            if k: lines[k].append(pts(el.get('geometry') or []))

sea = m['coast'].copy()
for lon, lat in SEA:
    p = tuple(map(int, px(lon, lat)))
    if sea.getpixel(p) == 0: ImageDraw.floodfill(sea, p, 128)
sea = sea.point(lambda v: 255 if v == 128 else 0)
img = Image.new('RGB', (W, H), COL['block'])
for k, mask in (('park', m['park']), ('water', sea), ('water', m['water']), ('sand', m['sand'])): img.paste(COL[k], mask=mask)
d = ImageDraw.Draw(img)
for k, w in (('minor', 1), ('tertiary', 1), ('rail', 1), ('subway', 1), ('major', 2)):
    for p in lines[k]:
        if len(p) > 1: d.line(p, fill=COL[k], width=w)
img.paste(COL['house'], mask=m['house'])
img = img.quantize(32, dither=Image.Dither.NONE)
img.save(ROOT / 'src/assets/gave-map.png')
print(img.size)
