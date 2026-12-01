"""Builds src/assets/kbh-map.png (the pixel map of central København) from
OpenStreetMap data exported with overpass-turbo (tools/kbh-osm.json).

Run:  python3 tools/make_kbh_map.py
Map data © OpenStreetMap contributors (ODbL).
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools' / 'kbh-osm.json'
OUT = ROOT / 'src' / 'assets' / 'kbh-map.png'

# Same frame as the 'kbh' view in src/mapscreen.js
LON0, LON1, LAT0, LAT1 = 12.500, 12.615, 55.650, 55.715
W = 330
import math
H = round(W * (LAT1 - LAT0) / ((LON1 - LON0) * math.cos(math.radians((LAT0 + LAT1) / 2))))

COL = {
    'block':    (0x2c, 0x30, 0x38),
    'park':     (0x2f, 0x5a, 0x3b),
    'water':    (0x1b, 0x3f, 0x62),
    'rail':     (0x45, 0x4a, 0x55),
    'minor':    (0x7c, 0x7e, 0x84),
    'tertiary': (0xa4, 0xa4, 0xa2),
    'major':    (0xcf, 0xcc, 0xc3),
}
MAJOR = {'motorway', 'trunk', 'primary', 'secondary', 'motorway_link', 'trunk_link', 'primary_link', 'secondary_link'}
TERTIARY = {'tertiary', 'tertiary_link'}
MINOR = {'residential', 'unclassified', 'living_street', 'pedestrian'}
PARK_LEISURE = {'park', 'garden'}
PARK_LANDUSE = {'grass', 'cemetery', 'recreation_ground', 'forest'}
# points known to be open water, used to flood-fill the sea/harbour inside the coastline
SEA_SEEDS = [(12.5970, 55.6840), (12.6020, 55.6980), (12.5575, 55.6530), (12.6130, 55.7080)]


def px(lon, lat):
    return ((lon - LON0) / (LON1 - LON0) * W, (LAT1 - lat) / (LAT1 - LAT0) * H)


def pts(geom):
    return [px(g['lon'], g['lat']) for g in geom if g]


def join_rings(parts):
    """Join way fragments (lists of points) that share endpoints into closed rings."""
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


def main():
    data = json.load(open(SRC))
    els = data['elements']
    park = Image.new('1', (W, H), 0); dp = ImageDraw.Draw(park)
    water = Image.new('1', (W, H), 0); dw = ImageDraw.Draw(water)
    coast = Image.new('1', (W, H), 0); dc = ImageDraw.Draw(coast)
    lines = {'rail': [], 'minor': [], 'tertiary': [], 'major': []}

    def area(draw, el):
        if el['type'] == 'way' and el.get('geometry'):
            p = pts(el['geometry'])
            if len(p) > 2: draw.polygon(p, fill=1)
        elif el['type'] == 'relation':
            outer = [pts(m['geometry']) for m in el.get('members', []) if m.get('geometry') and m.get('role') != 'inner']
            inner = [pts(m['geometry']) for m in el.get('members', []) if m.get('geometry') and m.get('role') == 'inner']
            for r in join_rings(outer):
                if len(r) > 2: draw.polygon(r, fill=1)
            for r in join_rings(inner):
                if len(r) > 2: draw.polygon(r, fill=0)

    for el in els:
        t = el.get('tags', {})
        if t.get('leisure') in PARK_LEISURE or t.get('landuse') in PARK_LANDUSE:
            area(dp, el)
        elif t.get('natural') == 'water':
            area(dw, el)
        elif t.get('natural') == 'coastline' and el.get('geometry'):
            dc.line(pts(el['geometry']), fill=1, width=1)
        elif t.get('railway') == 'rail' and el.get('geometry') and t.get('tunnel') != 'yes' and t.get('service') not in ('yard', 'siding', 'spur'):
            lines['rail'].append(pts(el['geometry']))
        elif 'highway' in t and el.get('geometry') and t.get('tunnel') != 'yes':
            h = t['highway']
            k = 'major' if h in MAJOR else 'tertiary' if h in TERTIARY else 'minor' if h in MINOR else None
            if k: lines[k].append(pts(el['geometry']))

    # sea: flood-fill from the seeds, bounded by the coastline
    sea = Image.new('L', (W, H), 0)
    sea.paste(255, mask=coast)
    for lon, lat in SEA_SEEDS:
        x, y = map(int, px(lon, lat))
        if 0 <= x < W and 0 <= y < H and sea.getpixel((x, y)) == 0:
            ImageDraw.floodfill(sea, (x, y), 128)
    sea_mask = sea.point(lambda v: 255 if v == 128 else 0).convert('1')
    sea_frac = sum(1 for v in sea_mask.getdata() if v) / (W * H)

    img = Image.new('RGB', (W, H), COL['block'])
    img.paste(COL['park'], mask=park)
    img.paste(COL['water'], mask=water)
    img.paste(COL['water'], mask=sea_mask)
    d = ImageDraw.Draw(img)
    for k, width in (('rail', 2), ('minor', 1), ('tertiary', 1), ('major', 2)):
        for p in lines[k]:
            if len(p) > 1: d.line(p, fill=COL[k], width=width)
    img = img.convert('P', palette=Image.ADAPTIVE, colors=16)
    img.save(OUT, optimize=True)
    print(f'{OUT.name}: {W}x{H}, sea {sea_frac:.1%}, {sum(len(v) for v in lines.values())} lines, {OUT.stat().st_size} bytes')


if __name__ == '__main__':
    main()
