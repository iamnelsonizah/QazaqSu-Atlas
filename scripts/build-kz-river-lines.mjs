/**
 * River and canal lines from OpenStreetMap (ODbL). The named ones below go to scripts/kz-river-lines.geojson,
 * every other mapped river to scripts/kz-small-rivers.geojson (not kept in git; its lines end up in kz-rivers.geojson).
 * scripts/build-kz-hydrography.mjs (rivers) and scripts/build-kz-canals.mjs (canals) then put them on the map.
 *
 *   curl -LO https://download.geofabrik.de/asia/kazakhstan-latest.osm.pbf
 *   node scripts/build-kz-river-lines.mjs kazakhstan-latest.osm.pbf
 */
import fs from 'node:fs';
import { readOsm } from './osm-pbf.mjs';

const file = process.argv[2];
if (!file) throw new Error('Give the path of a Geofabrik .osm.pbf file');

// relation: the river's OpenStreetMap relation (or relations), checked by place, length and Wikidata record.
// paths: first and last way ids to join by following the channel downstream, where the relation is missing or wrong.
// ways: these way ids only.
// named: every river way with exactly this name.
const RIVERS = {
  // Checked against the Wikidata records in lib/places.ts.
  'Ural River (Zhayik)': { relation: 214415 },
  'Syr Darya River': { relation: 1206456 },
  'Tobol River (Tobyl)': { relation: 180407 },
  // The second relation is the upper river, the Black Irtysh.
  'Irtysh River (Ertis)': { relation: [2098340, 9394151] },
  'Ili River (Ile)': { relation: 238679 },
  'Ishim River (Esil)': { relation: 157622 },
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
const wanted = new Set(Object.values(RIVERS).flatMap((r) => r.relation ?? []));
readOsm(file, {
  onWay: (w) => { if (w.tags.waterway) ways.set(w.id, w); },
  onRelation: (r) => { if (wanted.has(r.id)) relations.set(r.id, r); },
});

const flowing = [...ways.values()].filter((w) => ['river', 'stream', 'canal'].includes(w.tags.waterway));

/** Ways already on one of the lines above. */
const used = new Set();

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
      for (let s = step, end = w.refs.length - 1; s; s = s[2]) { used.add(s[0].id); out.unshift(s[0].refs.slice(s[1], end + 1)); end = s[3]; }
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

function refsOf({ relation = [], without = [], paths = [], ways: only = [], named }) {
  const out = [];
  const take = (w) => { used.add(w.id); out.push(w.refs); };
  for (const id of [relation].flat()) {
    const r = relations.get(id);
    if (!r) throw new Error(`Relation ${id} is not in the file`);
    const ids = r.members.filter((m) => m.type === 'way' && ['', 'main_stream'].includes(m.role)).map((m) => m.ref);
    // Ways outside the Kazakhstan extract are missing, which is expected.
    for (const id of new Set(ids)) if (ways.has(id) && !without.includes(id)) take(ways.get(id));
  }
  for (const id of only) take(ways.get(id));
  if (named) flowing.filter((w) => w.tags.waterway === 'river' && named.includes(w.tags.name)).forEach(take);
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

// Every other mapped river, with the pieces that share a name joined. Streams, drains and ditches are left out.
const LOOKALIKES = Object.fromEntries([...'aceiopxyABCEHIKMOPTX'].map((c, i) => [c, [...'асеіорхуАВСЕНІКМОРТХ'][i]]));
const LATIN = Object.fromEntries(Object.entries(LOOKALIKES).map(([latin, cyrillic]) => [cyrillic, latin]));
/** Mends a word typed in two alphabets: "Ciлетi" becomes Cyrillic, "Kіshі" becomes Latin. */
function oneScript(w) {
  const cyrillic = w.replace(/[A-Za-z]/g, (c) => LOOKALIKES[c] ?? c);
  if (!/\p{Script=Cyrillic}/u.test(w)) return w;
  return /[A-Za-z]/.test(cyrillic) ? [...w].map((c) => LATIN[c] ?? c).join('') : cyrillic;
}
/** Drops Chinese names and labels of borders. */
function clean(t) {
  if (!t || /шекарасы|граница/i.test(t)) return undefined;
  return t.replace(/[\u200b\ufeff\u0301]/g, '').replace(/\s*\p{Script=Han}+\s*/gu, '').replace(/^[\s/–-]+|[\s/–-]+$/g, '')
    .replace(/[\p{L}]+/gu, oneScript) || undefined;
}
const groups = new Map();
for (const w of flowing) {
  if (w.tags.waterway !== 'river' || used.has(w.id) || w.refs.length < 2) continue;
  const names = { name: clean(w.tags.name), name_en: clean(w.tags['name:en']), name_kk: clean(w.tags['name:kk']), name_ru: clean(w.tags['name:ru']) };
  const key = JSON.stringify(names);
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(w.refs);
}
/** The same as join(), for thousands of pieces. */
function chain(pieces) {
  const from = new Map();
  for (const l of pieces) (from.get(l[0]) ?? from.set(l[0], []).get(l[0])).push(l);
  const ends = new Set(pieces.map((l) => l.at(-1)));
  const left = new Set(pieces);
  const out = [];
  for (const first of [...pieces.filter((l) => !ends.has(l[0])), ...pieces]) {
    if (!left.delete(first)) continue;
    const line = [...first];
    for (let next; (next = from.get(line.at(-1))?.find((l) => left.has(l)));) { left.delete(next); line.push(...next.slice(1)); }
    out.push(line);
  }
  return out;
}
const small = [...groups].flatMap(([key, pieces]) => chain(pieces).map((refs) => ({ names: JSON.parse(key), refs })));

const nodes = new Map([...Object.values(lines).flat(2), ...small.flatMap((r) => r.refs)].map((n) => [n, null]));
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

const smallFeatures = small.map(({ names, refs }) => {
  const pts = refs.map((n) => nodes.get(n)).filter(Boolean);
  const length = pts.length > 1 ? km(pts) : 0;
  // 5 draws a little wider than 4. OpenStreetMap has no river order, so length stands in for it.
  return { length, type: 'Feature', properties: { ...names, stra: length >= 100 ? 5 : 4, class: 'tributary', drawn: 'osm' }, pts };
}).filter((f) => f.length >= 0.5).map(({ length, pts, ...f }) => ({ ...f, geometry: { type: 'LineString', coordinates: simplify(pts).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]) } }));
fs.writeFileSync('scripts/kz-small-rivers.geojson', JSON.stringify({ type: 'FeatureCollection', features: smallFeatures }));
console.log(`Other rivers: ${smallFeatures.length} lines`);
