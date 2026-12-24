import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT, contains, geojson, lib, points, read } from './helpers/load.mjs';

const { PLACES, BASIN_BOUNDS, REGION_SHAPE_NAMES, RIVER_FEATURES } = lib('places');
const { BASINS } = lib('types');
const { BASIN_WATER, NATIONAL_WATER, USE_STEPS } = lib('basinWater');
const { PLACE_TEXT } = lib('placeText');
const { WATER_LINKS } = lib('placeLinks');
const list = (problems) => assert.deepEqual(problems, []);
const ids = new Set(PLACES.map((p) => p.id));
const near = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance + 1e-9, `${what}: ${a} is not ${b}`);

// These two points are not inside the outlines, and that is right.
const OUTSIDE = new Set(['lake-caspian' /* the sea is not part of any outline */, 'glacier-khan-tengri' /* on the border itself */]);

// Lake Sasykkol lies across the Jetisu-Abai border; the record names only Jetisu.
// The Ishim's point is in Astana, a city of its own inside Akmola.
const ALSO_IN = { 'lake-sasykkol': ['Abai'], 'river-ishim': ['Astana'] };

test('places have unique ids and complete records', () => {
  assert.equal(ids.size, PLACES.length);
  list(PLACES.filter((p) => !p.source || !p.region || !BASINS.includes(p.basin) || !['A', 'B', 'C'].includes(p.verification)).map((p) => p.id));
  list(PLACES.filter((p) => (p.size != null) !== (p.sizeUnit != null)).map((p) => p.id));
  list(PLACES.filter((p) => [p.size, p.lengthKm, p.lengthKzKm, p.canalCapacityM3s].some((v) => v != null && !(v > 0))).map((p) => p.id));
  list(PLACES.filter((p) => p.lengthKzKm > p.lengthKm).map((p) => p.id));
  list(PLACES.filter((p) => p.year != null && !(p.year > 1900 && p.year <= new Date().getFullYear())).map((p) => p.id));
});

test('grade A is only given with a reference to open', () =>
  list(PLACES.filter((p) => p.verification === 'A' && !p.references?.length).map((p) => p.id)));

test('every place lies in the region it names', () => {
  const regions = geojson('kz-adm1').features;
  list(PLACES.filter((p) => !OUTSIDE.has(p.id)).flatMap((p) => {
    const here = regions.filter((f) => contains(f, p)).map((f) => f.properties.shapeName);
    // Rivers, canals and some lakes cross several regions; the point may be in any of them.
    const named = [p.region, ...(p.regionsCrossed?.split('; ') ?? []), ...(ALSO_IN[p.id] ?? [])].flatMap((r) => [r, ...(REGION_SHAPE_NAMES[r] ?? [])]);
    return here.some((r) => named.includes(r)) ? [] : [`${p.id}: says ${p.region}, is in ${here.join() || 'no region'}`];
  }));
});

test('every place lies in the basin it names', () => {
  const basins = geojson('kz-basins').features;
  list(PLACES.filter((p) => !OUTSIDE.has(p.id)).flatMap((p) => {
    const here = basins.filter((f) => contains(f, p)).map((f) => f.properties.name);
    return here.length === 1 && here[0] === `${p.basin} Basin` ? [] : [`${p.id}: says ${p.basin}, is in ${here.join() || 'no basin'}`];
  }));
});

test('there are eight basin outlines and the zoom boxes fit them', () => {
  const { features } = geojson('kz-basins');
  assert.deepEqual(features.map((f) => f.properties.name).sort(), BASINS.map((b) => `${b} Basin`).sort());
  for (const f of features) {
    const xs = points(f).map((p) => p[0]);
    const ys = points(f).map((p) => p[1]);
    [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
      .forEach((v, i) => near(BASIN_BOUNDS[f.properties.name.replace(' Basin', '')][i], v, 0.02, f.properties.name));
  }
});

test('basin water adds up to the national totals', () => {
  assert.deepEqual(BASIN_WATER.map((b) => b.basin).sort(), [...BASINS].sort());
  for (const key of ['total', 'abroad', 'local']) near(BASIN_WATER.reduce((s, b) => s + b[key], 0), NATIONAL_WATER[key], 0.05, key);
  for (const b of BASIN_WATER) {
    // The published total is a little lower, because some return water leaves the country.
    const parts = b.abroad + b.local;
    assert.ok(b.total <= parts + 0.01 && b.total >= parts * 0.9, `${b.basin}: total ${b.total}, parts ${parts}`);
    // Withdrawal is published to one decimal, so allow for its rounding.
    near(b.useShare, (100 * b.withdrawal) / b.total, 5 / b.total, `${b.basin} share used`);
  }
  assert.deepEqual(USE_STEPS.map((s) => s.upTo), USE_STEPS.map((s) => s.upTo).sort((a, b) => a - b));
});

// Site numbers from the Ramsar register, https://rsis.ramsar.org (checked December 2026).
const RAMSAR = {
  'ramsar-korgalzhyn': 107, 'ramsar-irgiz-turgay': 108, 'ramsar-ural-delta': 1856, 'ramsar-koibagar': 1862, 'ramsar-kulykol': 1863,
  'ramsar-naurzum': 1872, 'ramsar-zharsor-urkash': 1873, 'ramsar-alakol-sasykkol': 1892, 'ramsar-ili-delta': 2020, 'ramsar-lesser-aral': 2083,
};
test('Ramsar site numbers match the register', () => {
  assert.deepEqual(PLACES.filter((p) => p.type === 'ramsar').map((p) => p.id).sort(), Object.keys(RAMSAR).sort());
  for (const [id, number] of Object.entries(RAMSAR)) assert.match(PLACE_TEXT[id].en, new RegExp(`Ramsar site ${number},`), id);
});

test('descriptions and links point at places that exist', () => {
  list([...Object.keys(PLACE_TEXT), ...Object.keys(WATER_LINKS)].filter((id) => !ids.has(id)));
  list(PLACES.filter((p) => p.type !== 'gauge' && !PLACE_TEXT[p.id]).map((p) => `${p.id} has no description`));
  list(Object.entries(RIVER_FEATURES).flatMap(([river, items]) => [river, ...items]).filter((id) => !ids.has(id)));
});

test('canal lines and place records agree', () => {
  const canals = PLACES.filter((p) => p.type === 'canal');
  const lines = geojson('kz-canals').features;
  assert.ok(lines.length > 0);
  list(canals.filter((c) => !lines.some((f) => f.properties.id === c.id)).map((c) => `${c.id} has no line`));
  for (const { properties: f } of lines) {
    const canal = canals.find((c) => f.id === c.id);
    assert.ok(canal, `${f.id} has no place record`);
    assert.deepEqual([f.lengthKm, f.capacityM3s], [canal.lengthKm, canal.canalCapacityM3s], f.id);
    assert.equal(canal.lineDrawnFrom, 'OpenStreetMap contributors', f.id);
    assert.equal(f.drawn, 'osm', f.id);
  }
});

test('the Irtysh–Karaganda canal has the same route in both layers, and every canal marker is on its canal', () => {
  const canal = geojson('kz-canals').features.find((f) => f.properties.id === 'canal-satpayev').geometry.coordinates.flat();
  const inRivers = geojson('kz-rivers').features.filter((f) => f.properties.name_en === 'Irtysh-Karaganda Canal (Satpayev)').flatMap((f) => f.geometry.coordinates);
  assert.ok(canal.length > 100);
  assert.deepEqual(canal, inRivers);
  for (const f of geojson('kz-canals').features) {
    const { lon, lat } = PLACES.find((p) => p.id === f.properties.id);
    assert.ok(f.geometry.coordinates.flat().some(([x, y]) => Math.abs(x - lon) < 0.05 && Math.abs(y - lat) < 0.05), `${f.properties.id}: marker is off the canal`);
  }
});

test('mapped lakes name the basin they lie in and have all three names or none', () => {
  const basins = geojson('kz-basins').features;
  list(geojson('kz-lakes').features.flatMap((f) => {
    const p = f.properties;
    const all = points(f);
    const inside = all.filter(([lon, lat]) => contains(basins.find((b) => b.properties.name === `${p.basin} Basin`), { lon, lat })).length;
    const names = [p.name_en, p.name_kk, p.name_ru];
    const named = names.every(Boolean) && /\p{Script=Cyrillic}/u.test(p.name_kk) && /\p{Script=Cyrillic}/u.test(p.name_ru) && !/[A-Za-z]/.test(p.name_kk + p.name_ru);
    return inside > all.length / 2 && (named || names.every((n) => n == null)) ? [] : [`${p.ne_id} ${p.name_en}: ${p.basin}, ${inside} of ${all.length} points inside`];
  }));
});

test('every river line comes from OpenStreetMap, and place records say so', () => {
  const lines = geojson('kz-rivers').features.map((f) => f.properties);
  list(lines.filter((p) => p.drawn !== 'osm').map((p) => p.name));
  for (const p of PLACES.filter((x) => x.type === 'river')) {
    assert.ok(lines.some((l) => l.name_en === p.name.en), `${p.id} has no line`);
    assert.equal(p.lineDrawnFrom, 'OpenStreetMap contributors', p.id);
  }
});

test('smaller rivers reach every region, and their names are readable', () => {
  const small = geojson('kz-rivers').features.filter((f) => f.properties.class === 'tributary');
  assert.ok(small.length > 3000, `only ${small.length} lines`);
  const cities = ['Almaty', 'Astana'];
  list(geojson('kz-adm1').features.filter((r) => !cities.includes(r.properties.shapeName)
    && !small.some((f) => contains(r, { lon: f.geometry.coordinates[0][0], lat: f.geometry.coordinates[0][1] }))).map((r) => r.properties.shapeName));
  const mixed = (w) => /\p{Script=Cyrillic}/u.test(w) && /[A-Za-z]/.test(w);
  list(small.flatMap(({ properties: p }) => [p.name, p.name_en, p.name_kk, p.name_ru])
    .filter((n) => n != null && (!n.trim() || /\p{Script=Han}/u.test(n) || (n.match(/\p{L}+/gu) ?? []).some(mixed))));
});

test('named rivers follow a mapped course, and river places sit on their own river', () => {
  const lines = geojson('kz-rivers').features;
  const osm = lines.filter((f) => f.properties.class !== 'tributary');
  assert.equal(new Set(osm.map((f) => f.properties.name_en)).size, 40);
  // A sketch has a point every 50 km or so; a mapped river has one at least every few kilometres.
  const km = (a, b) => Math.hypot((a[0] - b[0]) * Math.cos((a[1] * Math.PI) / 180), a[1] - b[1]) * 111.3;
  list([...new Set(osm.map((f) => f.properties.name_en))].flatMap((name) => {
    const steps = osm.filter((f) => f.properties.name_en === name).flatMap(({ geometry: { coordinates: c } }) => c.slice(1).map((b, i) => km(c[i], b)));
    const mean = steps.reduce((s, d) => s + d, 0) / steps.length;
    return mean < 3 ? [] : [`${name}: ${mean.toFixed(1)} km between points`];
  }));
  list(PLACES.filter((p) => p.type === 'river').flatMap((p) => {
    const pts = lines.filter((f) => f.properties.name_en === p.name.en).flatMap((f) => f.geometry.coordinates);
    const off = Math.min(...pts.map((c) => km([p.lon, p.lat], c)));
    return off < 10 ? [] : [`${p.id}: marker is ${off.toFixed(0)} km from the river`];
  }));
});

test('no HydroSHEDS river or basin data is published', () => {
  // Their licence does not allow sharing them as stand-alone files.
  const ignored = read('.gitignore').split('\n');
  list(fs.readdirSync(path.join(ROOT, 'public/data')).filter((f) => /^hydro/.test(f) && !ignored.includes(`public/data/${f}`)));
  assert.ok(!/HYRIV_ID|HYBAS_ID/.test(read('public/data/kz-rivers.geojson') + read('public/data/kz-basins.geojson')));
});

test('web links are complete https addresses', () => {
  const urls = [...lib('sources').SOURCES.map((s) => s.url), ...PLACES.flatMap((p) => [p.wikipediaUrl, ...(p.references ?? []).map((r) => r.url)])];
  list(urls.filter(Boolean).filter((u) => { try { return new URL(u).protocol !== 'https:'; } catch { return true; } }));
  list(PLACES.filter((p) => p.wikidataId && !/^Q\d+$/.test(p.wikidataId)).map((p) => p.id));
});

test('map files are valid and small enough for Cloudflare Pages (25 MB)', () => {
  const dir = path.join(ROOT, 'public/data');
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.geojson'))) assert.ok(JSON.parse(read(`public/data/${f}`)).features.length, f);
  const tracked = execFileSync('git', ['ls-files', 'public/data'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n');
  list(tracked.filter((f) => fs.existsSync(path.join(ROOT, f)) && fs.statSync(path.join(ROOT, f)).size > 25 * 1024 * 1024));
});
