/**
 * Named river and canal lines from OpenStreetMap (ODbL), written to scripts/kz-river-lines.geojson.
 * scripts/build-kz-hydrography.mjs (rivers) and scripts/build-kz-canals.mjs (canals) then put them on the map.
 *
 *   curl -LO https://download.geofabrik.de/asia/kazakhstan-latest.osm.pbf
 *   node scripts/build-kz-river-lines.mjs kazakhstan-latest.osm.pbf
 */
import fs from 'node:fs';
import { readOsm } from './osm-pbf.mjs';

const file = process.argv[2];
if (!file) throw new Error('Give the path of a Geofabrik .osm.pbf file');

// relation: the river's OpenStreetMap relation, checked by place, length and Wikidata record.
// paths: first and last way ids to join by following the channel downstream, where the relation is missing or wrong.
// ways: these way ids only.
// named: every river way with exactly this name.
const RIVERS = {
  'Emba River (Zhem)': { relation: 11887851 },
  'Sagiz River': { relation: 15625670 },
  'Oyil River (Uil)': { relation: 9152319 },
  'Ilek River': { relation: 214563 },
  'Chagan River': { relation: 214553 },
  'Utva River': { relation: 18543314 },
  'Torgay River': { relation: 7711348 },
  'Irgiz River': { relation: 15927575 },
  'Ayat River': { relation: 11697955 },
  'Ubagan River': { relation: 9608078 },
  'Koluton River': { relation: 4458536 },
  'Zhabay River': { relation: 5341558 },
  'Terisakkan River': { relation: 19272111 },
  'Chaglinka River': { relation: 9212555 },
  'Selety River': { relation: 5322468 },
  'Nura River': { relation: 15735355 },
  // The relation starts on the lower Kara-Kengir, which is mislabelled "Сарысу", and lacks the upper river.
  'Sarysu River': { relation: 11929622, without: [877407627, 877407626, 170659369, 371337270, 254321273], paths: [[620613873, 265438354]] },
  // In two parts, above and below the Kengir reservoir. No relation; found from its published source and mouth.
  'Kara-Kengir River': { paths: [[39241348, 371334499], [877407627, 254321273]] },
  'Chu River (Shu)': { relation: 10674492 },
  'Talas River': { relation: 13034734 },
  'Assa River': { relation: 23131062 },
  'Karatal River': { relation: 15778560 },
  'Aksu River (Balkhash)': { relation: 19186384 },
  'Lepsy River': { relation: 15779936 },
  'Ayagoz River': { relation: 19430721 },
  'Charyn River': { relation: 238651 },
  'Tentek River': { relation: 19136320 },
  'Arys River': { relation: 3388066 },
  'Keles River': { named: ['Келес', 'Keles'] },
  'Badam River': { relation: 15344076 },
  'Bukhtarma River': { relation: 3084337 },
  'Uba River': { relation: 6648310 },
  'Ulba River': { relation: 1204369 },
  'Irtysh-Karaganda Canal (Satpayev)': { relation: 11568360 },
  // Used only by scripts/build-kz-canals.mjs.
  'Great Almaty Canal': { relation: 15480125 },
  'Arys-Turkistan Canal': { relation: 8821425 },
  // Unnamed in OpenStreetMap: the 16 km canal from the Syr Darya to the dam mapped as the Koksaray reservoir's.
  'Koksaray Intake Canal': { ways: [164513761] },
};

const TOLERANCE_KM = 0.1;

const ways = new Map();
const relations = new Map();
const wanted = new Set(Object.values(RIVERS).map((r) => r.relation));
readOsm(file, {
  onWay: (w) => { if (w.tags.waterway) ways.set(w.id, w); },
  onRelation: (r) => { if (wanted.has(r.id)) relations.set(r.id, r); },
});

const flowing = [...ways.values()].filter((w) => ['river', 'stream', 'canal'].includes(w.tags.waterway));

/** The fewest ways leading downstream from the first to the last. Ways are drawn in the direction of flow. */
function follow([from, to]) {
  const at = new Map();
  for (const w of flowing) w.refs.forEach((n, i) => { if (i < w.refs.length - 1) (at.get(n) ?? at.set(n, []).get(n)).push([w, i]); });
  const queue = [[ways.get(from), 0, null]];
  const seen = new Set([from]);
  for (const step of queue) {
    const [w, start] = step;
    if (w.id === to) {
      const out = [];
      for (let s = step, end = w.refs.length - 1; s; s = s[2]) { out.unshift(s[0].refs.slice(s[1], end + 1)); end = s[3]; }
      return out;
    }
    for (let i = start; i < w.refs.length; i++) for (const [next, j] of at.get(w.refs[i]) ?? []) {
      if (seen.has(next.id)) continue;
      seen.add(next.id);
      queue.push([next, j, step, i]);
    }
  }
  throw new Error(`No way downstream from ${from} to ${to}`);
}

function refsOf({ relation, without = [], paths = [], ways: only = [], named }) {
  const out = [];
  if (relation) {
    const r = relations.get(relation);
    if (!r) throw new Error(`Relation ${relation} is not in the file`);
    const ids = r.members.filter((m) => m.type === 'way' && ['', 'main_stream'].includes(m.role)).map((m) => m.ref);
    // Ways outside the Kazakhstan extract are missing, which is expected.
    for (const id of new Set(ids)) if (ways.has(id) && !without.includes(id)) out.push(ways.get(id).refs);
  }
  for (const id of only) out.push(ways.get(id).refs);
  if (named) out.push(...flowing.filter((w) => w.tags.waterway === 'river' && named.includes(w.tags.name)).map((w) => w.refs));
  for (const ends of paths) out.push(...follow(ends));
  return out;
}

/** Joins pieces that meet end to start. */
function join(lines) {
  const out = lines.map((l) => [...l]);
  for (let i = 0; i < out.length;) {
    const j = out.findIndex((l, k) => k !== i && l[0] === out[i].at(-1));
    if (j < 0) { i++; continue; }
    out[i].push(...out[j].slice(1));
    out.splice(j, 1);
    i = 0;
  }
  return out;
}

const lines = Object.fromEntries(Object.entries(RIVERS).map(([name, how]) => [name, join(refsOf(how))]));
const nodes = new Map(Object.values(lines).flat(2).map((n) => [n, null]));
readOsm(file, { onNode: (id, lon, lat) => { if (nodes.has(id)) nodes.set(id, [lon, lat]); } });

/** Douglas-Peucker, in kilometres. */
function simplify(pts) {
  const kx = 111.32 * Math.cos(pts[0][1] * Math.PI / 180), ky = 111.32;
  const keep = new Set([0, pts.length - 1]);
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = [pts[a][0] * kx, pts[a][1] * ky];
    const [dx, dy] = [pts[b][0] * kx - ax, pts[b][1] * ky - ay];
    const len2 = dx * dx + dy * dy;
    let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = [pts[i][0] * kx - ax, pts[i][1] * ky - ay];
      const t = len2 ? Math.min(1, Math.max(0, (px * dx + py * dy) / len2)) : 0;
      const d = Math.hypot(px - t * dx, py - t * dy);
      if (d > far) { far = d; at = i; }
    }
    if (far > TOLERANCE_KM) { keep.add(at); stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep.has(i));
}

const km = (pts) => pts.slice(1).reduce((s, b, i) => s + Math.hypot((b[0] - pts[i][0]) * Math.cos(b[1] * Math.PI / 180), b[1] - pts[i][1]) * 111.32, 0);
const features = Object.entries(lines).map(([name, refs]) => {
  const pts = refs.map((l) => l.map((n) => nodes.get(n)));
  if (pts.flat().some((p) => !p)) throw new Error(`${name}: a point is missing from the file`);
  const coordinates = pts.map((l) => simplify(l).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]));
  console.log(`${name}: ${Math.round(pts.reduce((s, l) => s + km(l), 0))} km in ${pts.length} pieces, ${coordinates.flat().length} points`);
  return { type: 'Feature', properties: { name_en: name }, geometry: { type: 'MultiLineString', coordinates } };
});
fs.writeFileSync('scripts/kz-river-lines.geojson', JSON.stringify({ type: 'FeatureCollection', features }));
