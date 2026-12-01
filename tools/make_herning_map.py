"""Builds src/assets/herning-map.png (pixel map of Herning and Snejbjerg) from
OpenStreetMap data exported with overpass-turbo (tools/herning-osm.json).

Run:  python3 tools/make_herning_map.py
Map data © OpenStreetMap contributors (ODbL).
"""
import json, math, zlib
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools' / 'herning-osm.json'
OUT = ROOT / 'src' / 'assets' / 'herning-map.png'

# Same frame as the 'herning' view in src/mapscreen.js
LON0, LON1, LAT0, LAT1 = 8.8673, 9.0438, 56.0839, 56.1823
W = 330
H = round(W * (LAT1 - LAT0) / ((LON1 - LON0) * math.cos(math.radians((LAT0 + LAT1) / 2))))

C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
COL = {
    'country': C('#24452f'), 'meadow': C('#2e5236'), 'forest': C('#163021'), 'forest2': C('#21492f'),
    'scrub': C('#36482c'), 'wetland': C('#2a4842'), 'park': C('#2f6a40'), 'town': C('#2c3038'),
    'industry': C('#34363d'), 'farmyard': C('#3a3a35'), 'water': C('#1b3f62'), 'stream': C('#2a5f86'),
    'rail': C('#454a55'), 'minor': C('#7c7e84'), 'tertiary': C('#a4a4a2'), 'major': C('#cfccc3'),
}
FIELDS = [C(h) for h in ('#2a4b30', '#30502f', '#384d2c', '#26432c', '#2b4636', '#33502f')]
MAJOR = {'motorway', 'trunk', 'primary', 'secondary', 'motorway_link', 'trunk_link', 'primary_link', 'secondary_link'}
TERTIARY = {'tertiary', 'tertiary_link'}
MINOR = {'residential', 'unclassified', 'living_street', 'pedestrian'}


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


def polys(el):
    """(outer rings, inner rings) for a way or multipolygon relation."""
    if el['type'] == 'way' and el.get('geometry'):
        return [pts(el['geometry'])], []
    if el['type'] == 'relation':
        m = [x for x in el.get('members', []) if x.get('geometry')]
        return (join_rings([pts(x['geometry']) for x in m if x.get('role') != 'inner']),
                join_rings([pts(x['geometry']) for x in m if x.get('role') == 'inner']))
    return [], []


def mask_of(els):
    m = Image.new('1', (W, H), 0); d = ImageDraw.Draw(m)
    for el in els:
        outer, inner = polys(el)
        for r in outer:
            if len(r) > 2: d.polygon(r, fill=1)
        for r in inner:
            if len(r) > 2: d.polygon(r, fill=0)
    return m


def main():
    els = json.load(open(SRC))['elements']
    tag = lambda el, k: el.get('tags', {}).get(k)
    img = Image.new('RGB', (W, H), COL['country'])
    d = ImageDraw.Draw(img)

    # fields: each farmland polygon gets its own shade, so the countryside becomes a patchwork
    for el in els:
        if tag(el, 'landuse') == 'farmland':
            outer, _ = polys(el)
            for r in outer:
                if len(r) > 2: d.polygon(r, fill=FIELDS[zlib.crc32(str(el['id']).encode()) % len(FIELDS)])

    def paint(col, pred):
        img.paste(COL[col], mask=mask_of([e for e in els if pred(e)]))

    paint('meadow', lambda e: tag(e, 'landuse') in ('meadow', 'grass', 'allotments') or tag(e, 'natural') == 'grassland')
    paint('scrub', lambda e: tag(e, 'natural') in ('scrub', 'heath'))
    paint('wetland', lambda e: tag(e, 'natural') == 'wetland')
    forest = mask_of([e for e in els if tag(e, 'landuse') == 'forest' or tag(e, 'natural') == 'wood'])
    img.paste(COL['forest'], mask=forest)

    # roads (collected first: also used to find where the town is)
    lines = {'rail': [], 'minor': [], 'tertiary': [], 'major': [], 'stream': []}
    for el in els:
        t = el.get('tags', {})
        if not el.get('geometry') or el['type'] != 'way': continue
        if t.get('waterway') in ('river', 'stream', 'canal') and t.get('tunnel') not in ('yes', 'culvert'):
            lines['stream'].append(pts(el['geometry']))
        elif t.get('railway') == 'rail' and t.get('tunnel') != 'yes' and t.get('service') not in ('yard', 'siding', 'spur'):
            lines['rail'].append(pts(el['geometry']))
        elif 'highway' in t and t.get('tunnel') != 'yes':
            h = t['highway']
            k = 'major' if h in MAJOR else 'tertiary' if h in TERTIARY else 'minor' if h in MINOR else None
            if k: lines[k].append(pts(el['geometry']))

    # town = mapped residential/commercial areas + anywhere residential streets are dense
    town = mask_of([e for e in els if tag(e, 'landuse') in ('residential', 'commercial', 'retail')])
    streets = Image.new('L', (W, H), 0); ds = ImageDraw.Draw(streets)
    for el in els:
        if el['type'] == 'way' and el.get('geometry') and tag(el, 'highway') in ('residential', 'living_street', 'pedestrian'):
            ds.line(pts(el['geometry']), fill=255, width=1)
    dense = streets.filter(ImageFilter.BoxBlur(4)).point(lambda v: 255 if v > 34 else 0)
    dense = dense.filter(ImageFilter.MaxFilter(3)).convert('1')
    town = ImageChops.logical_or(town, dense)
    img.paste(COL['town'], mask=town)
    paint('industry', lambda e: tag(e, 'landuse') == 'industrial')
    paint('farmyard', lambda e: tag(e, 'landuse') == 'farmyard')
    paint('park', lambda e: tag(e, 'leisure') in ('park', 'garden', 'golf_course', 'pitch') or tag(e, 'landuse') in ('cemetery', 'recreation_ground'))
    paint('water', lambda e: tag(e, 'natural') == 'water')

    # a little texture in the forests
    pix = img.load(); fm = forest.load()
    for y in range(H):
        for x in range(W):
            if fm[x, y] and pix[x, y] == COL['forest'] and (zlib.crc32(bytes([x & 255, y & 255, x >> 8])) % 7) == 0:
                pix[x, y] = COL['forest2']

    for k, width in (('stream', 1), ('rail', 2), ('minor', 1), ('tertiary', 1), ('major', 2)):
        for p in lines[k]:
            if len(p) > 1: d.line(p, fill=COL[k], width=width)
    img = img.convert('P', palette=Image.ADAPTIVE, colors=24)
    img.save(OUT, optimize=True)
    print(f'{OUT.name}: {W}x{H}, {OUT.stat().st_size} bytes')


if __name__ == '__main__':
    main()
