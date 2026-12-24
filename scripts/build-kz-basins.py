"""Build public/data/kz-basins.geojson, the 8 water management basins.

Source: Yapiyev, Ongdas, Saidaliyeva, Zhiyenbek (2025), "The watershed boundaries of large river
and water management basins of Kazakhstan", version 2, https://doi.org/10.5281/zenodo.17077776
Licence CC BY 4.0. Changes made here: outlines simplified, names matched to the atlas.

    pip install pyshp
    python scripts/build-kz-basins.py path/to/ver.2.zip
"""
import io
import json
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

import shapefile

LAYER = 'ver.2/01_water_management_basins_kz/water_management_basins_kz'
OUT = Path(__file__).resolve().parent.parent / 'public/data/kz-basins.geojson'
TOLERANCE = 0.004  # degrees, about 300-450 m

# Name in the dataset -> id, English, Kazakh, Russian
NAMES = {
    'Ertis': ('ertis', 'Ertis', 'Ертіс алабы', 'Иртышский бассейн'),
    'Shu-Talas': ('shu-talas', 'Shu-Talas', 'Шу-Талас алабы', 'Шу-Таласский бассейн'),
    'Tobyl-Torgai': ('tobyl-torgay', 'Tobyl-Torgay', 'Тобыл-Торғай алабы', 'Тобол-Торгайский бассейн'),
    'Zhaiyk-Caspian': ('zhayik-caspian', 'Zhayik-Caspian', 'Жайық-Каспий алабы', 'Урало-Каспийский бассейн'),
    'Nura-Sarysu': ('nura-sarysu', 'Nura-Sarysu', 'Нұра-Сарысу алабы', 'Нура-Сарысуский бассейн'),
    'Aral-Syr Darya': ('aral-syrdarya', 'Aral-Syrdarya', 'Арал-Сырдария алабы', 'Арало-Сырдарьинский бассейн'),
    'Yesil': ('esil', 'Esil', 'Есіл алабы', 'Ишимский бассейн'),
    'Balkhash-Alakol': ('balkhash-alakol', 'Balkhash-Alakol', 'Балқаш-Алакөл алабы', 'Балхаш-Алакольский бассейн'),
}


def simplify(line):
    """Douglas-Peucker. Both ends stay."""
    keep = {0, len(line) - 1}
    stack = [(0, len(line) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = line[a], line[b]
        dx, dy = bx - ax, by - ay
        length = dx * dx + dy * dy
        worst, at = 0, None
        for i in range(a + 1, b):
            px, py = line[i][0] - ax, line[i][1] - ay
            t = max(0, min(1, (px * dx + py * dy) / length)) if length else 0
            d = (px - t * dx) ** 2 + (py - t * dy) ** 2
            if d > worst:
                worst, at = d, i
        if at is not None and worst > TOLERANCE ** 2:
            keep.add(at)
            stack += [(a, at), (at, b)]
    return [line[i] for i in sorted(keep)]


def main(path):
    # Read the parts straight from the archive; nothing is unpacked.
    with zipfile.ZipFile(path) as z:
        parts = {ext: io.BytesIO(z.read(f'{LAYER}.{ext}')) for ext in ('shp', 'shx', 'dbf')}
    basins = []
    for item in shapefile.Reader(**parts).iterShapeRecords():
        g = item.shape.__geo_interface__
        polygons = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
        polygons = [[[tuple(p[:2]) for p in ring] for ring in poly] for poly in polygons]
        basins.append((item.record['name'], polygons))

    # Points where borders meet. Lines between them are shared by neighbours, so each is
    # simplified in one fixed direction and comes out the same for both.
    neighbours = defaultdict(set)
    for name, polygons in basins:
        for poly in polygons:
            for ring in poly:
                for a, b in zip(ring, ring[1:]):
                    neighbours[a].add(b)
                    neighbours[b].add(a)
    nodes = {p for p, n in neighbours.items() if len(n) > 2}

    def rebuild(ring):
        pts = ring[:-1]
        cuts = [i for i, p in enumerate(pts) if p in nodes]
        if len(cuts) < 2:  # island: cut at two far points so it cannot collapse
            first = cuts[0] if cuts else 0
            far = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[first][0]) ** 2 + (pts[i][1] - pts[first][1]) ** 2)
            cuts = sorted({first, far})
        out = []
        for k, start in enumerate(cuts):
            end = cuts[(k + 1) % len(cuts)]
            line = pts[start:end + 1] if end > start else pts[start:] + pts[:end + 1]
            flip = line[0] > line[-1]
            line = simplify(line[::-1] if flip else line)
            out += (line[::-1] if flip else line)[:-1]
        return [[round(x, 4), round(y, 4)] for x, y in out + out[:1]]

    features = []
    for name, polygons in sorted(basins, key=lambda b: b[0]):
        key, en, kk, ru = NAMES[name]
        coords = [[r for r in map(rebuild, poly) if len(r) > 3] for poly in polygons]
        coords = [poly for poly in coords if poly]
        features.append({
            'type': 'Feature',
            'properties': {'id': key, 'name': f'{en} Basin', 'name_en': f'{en} Basin', 'name_kk': kk, 'name_ru': ru},
            'geometry': {'type': 'MultiPolygon', 'coordinates': coords},
        })
        xs = [p[0] for poly in coords for ring in poly for p in ring]
        ys = [p[1] for poly in coords for ring in poly for p in ring]
        print(f"  '{en}': [{min(xs):.2f}, {min(ys):.2f}, {max(xs):.2f}, {max(ys):.2f}],")
    assert len(features) == 8
    OUT.write_text(json.dumps({'type': 'FeatureCollection', 'features': features}, ensure_ascii=False, separators=(',', ':')))
    print(OUT.name, OUT.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1])
