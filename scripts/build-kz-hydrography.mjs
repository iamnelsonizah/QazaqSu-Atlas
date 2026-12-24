import fs from 'node:fs';
import zlib from 'node:zlib';
import { PMTiles } from 'pmtiles';
import Pbf from 'pbf';
import { VectorTile } from '@mapbox/vector-tile';
import { LAKE_NAMES } from './kz-lake-names.mjs';

console.log('=== Building Kazakhstan Atlas Hydrography ===');

// 1. Boundary & In-Polygon Geometry
const border = JSON.parse(fs.readFileSync('public/data/kz-border.geojson'));
const rings = border.features[0].geometry.coordinates;
const mainRing = rings[0];

function inPoly(x, y, poly = mainRing) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function inKazakhstan(x, y) {
  for (const r of rings) if (inPoly(x, y, r)) return true;
  return false;
}

function clipLine(coords) {
  const segments = [];
  let current = [];
  for (const pt of coords) {
    if (inKazakhstan(pt[0], pt[1])) {
      current.push([Math.round(pt[0] * 10000) / 10000, Math.round(pt[1] * 10000) / 10000]);
    } else {
      if (current.length >= 2) segments.push(current);
      current = [];
    }
  }
  if (current.length >= 2) segments.push(current);
  return segments;
}

// 2. Build kz-mask.geojson (World polygon with Kazakhstan cut out)
console.log('1. Building kz-mask.geojson...');
const worldOuter = [
  [-180.0, -89.9],
  [180.0, -89.9],
  [180.0, 89.9],
  [-180.0, 89.9],
  [-180.0, -89.9]
];
const maskFC = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    properties: { name: 'Kazakhstan Mask' },
    geometry: {
      type: 'Polygon',
      coordinates: [worldOuter, ...rings]
    }
  }]
};
fs.writeFileSync('public/data/kz-mask.geojson', JSON.stringify(maskFC));
console.log('   Done: kz-mask.geojson created.');

// 3. kz-basins.geojson is built by scripts/build-kz-basins.py

// 4. Build kz-lakes.geojson
console.log('3. Building kz-lakes.geojson...');
const rawLakes = JSON.parse(fs.readFileSync('public/data/kz-lakes.geojson'));
const foreignNames = new Set([
  'Lake Chany', 'Bosten Hu', 'Ozero Kulundinskoye', 'Ubinskoye Lake',
  'Ozero Teletskoye', 'Ebinur Hu', "Ozero Bol'shoye Topol'noye",
  'Ozero Kuchukskoye', 'Ozero Gorkoye', 'Ozero Tandovo', 'Ebeyty Lake',
  'Ozero Sartlan', 'Mingevir Reservoir', 'Novosibirsk Reservoir',
  'Saratov Reservoir', 'Samara Reservoir', 'Toktogul Suu Saktagychy',
  'Volgograd Reservoir', 'Obanbori Qayroqum', 'Issyk-Kul', 'Sarygamysh Köli',
  'Aydar Ko‘l', 'South Aral Sea'
]);

// The basin that holds most of the lake's outline.
const basins = JSON.parse(fs.readFileSync('public/data/kz-basins.geojson')).features;
function basinOf(geom) {
  const pts = (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates).flatMap((rings) => rings[0]);
  const count = (b) => pts.filter(([x, y]) => (b.geometry.type === 'Polygon' ? [b.geometry.coordinates] : b.geometry.coordinates).some((rings) => inPoly(x, y, rings[0]))).length;
  const [best, hits] = basins.map((b) => [b, count(b)]).sort((a, b) => b[1] - a[1])[0];
  return hits ? best.properties.name.replace(' Basin', '') : null;
}

const cleanLakes = [];
for (const f of rawLakes.features) {
  const p = f.properties || {};
  const name = p.name || p.name_en || '';
  if (foreignNames.has(name)) continue;

  const geom = f.geometry;
  if (!geom || !geom.coordinates) continue;
  let pt = null;
  if (geom.type === 'Polygon' && geom.coordinates[0]?.length) pt = geom.coordinates[0][0];
  else if (geom.type === 'MultiPolygon' && geom.coordinates[0]?.[0]?.length) pt = geom.coordinates[0][0][0];
  if (!pt) continue;

  if (inKazakhstan(pt[0], pt[1])) {
    const [name_en = null, name_kk = null, name_ru = null] = LAKE_NAMES[p.ne_id] ?? [];
    f.properties = { ne_id: p.ne_id, name: name_en, name_en, name_kk, name_ru, basin: basinOf(geom) };
    cleanLakes.push(f);
  }
}

const cleanLakesFC = { type: 'FeatureCollection', features: cleanLakes };
fs.writeFileSync('public/data/kz-lakes.geojson', JSON.stringify(cleanLakesFC));
console.log(`   Done: kz-lakes.geojson created with ${cleanLakes.length} lakes.`);

// 5. Build kz-rivers.geojson
console.log('4. Building kz-rivers.geojson...');
const riverFeatures = [];

// A. Extract and clip major stems from existing Natural Earth dataset
const rawRivers = JSON.parse(fs.readFileSync('public/data/kz-rivers.geojson'));
const MAJOR_KZ_STEMS = {
  'Ural': { en: 'Ural River (Zhayik)', kk: 'Жайық өзені', ru: 'Река Урал (Жайык)', basin: 'Zhayik-Caspian', stra: 8 },
  'Syr  Darya': { en: 'Syr Darya River', kk: 'Сырдария өзені', ru: 'Река Сырдарья', basin: 'Aral-Syrdarya', stra: 8 },
  'Tobol': { en: 'Tobol River (Tobyl)', kk: 'Тобыл өзені', ru: 'Река Тобол', basin: 'Tobyl-Torgay', stra: 7 },
  'Ertis': { en: 'Irtysh River (Ertis)', kk: 'Ертіс өзені', ru: 'Река Иртыш', basin: 'Ertis', stra: 8 },
  'Ile': { en: 'Ili River (Ile)', kk: 'Іле өзені', ru: 'Река Или', basin: 'Balkhash-Alakol', stra: 7 },
  'Esil': { en: 'Ishim River (Esil)', kk: 'Есіл өзені', ru: 'Река Ишим (Есиль)', basin: 'Esil', stra: 7 },
  'Ishim': { en: 'Ishim River (Esil)', kk: 'Есіл өзені', ru: 'Река Ишим (Есиль)', basin: 'Esil', stra: 7 }
};

for (const f of rawRivers.features) {
  const name = f.properties.name || f.properties.name_en || '';
  // The file read here may be this script's own earlier output, where the names are already changed.
  const meta = MAJOR_KZ_STEMS[name] ?? (f.properties.drawn === 'naturalearth' ? Object.values(MAJOR_KZ_STEMS).find((m) => m.en === name) : undefined);
  if (!meta) continue;

  const geom = f.geometry;
  const rawLines = geom.type === 'LineString' ? [geom.coordinates] : geom.type === 'MultiLineString' ? geom.coordinates : [];
  for (const line of rawLines) {
    const clipped = clipLine(line);
    for (const seg of clipped) {
      riverFeatures.push({
        type: 'Feature',
        properties: {
          name: meta.en,
          name_en: meta.en,
          name_kk: meta.kk,
          name_ru: meta.ru,
          basin: meta.basin,
          stra: meta.stra,
          class: 'major',
          drawn: 'naturalearth'
        },
        geometry: { type: 'LineString', coordinates: seg }
      });
    }
  }
}
console.log(`   Added ${riverFeatures.length} clipped major stem segments.`);

// B. Extract high-density tributaries from HydroRIVERS PMTiles (Strahler >= 4)
function decompressTile(buf) {
  try { return zlib.gunzipSync(buf); } catch (e) {}
  try { return zlib.inflateSync(buf); } catch (e) {}
  try { return zlib.unzipSync(buf); } catch (e) {}
  return buf;
}

const fd = fs.openSync('public/data/hydrorivers.pmtiles', 'r');
const source = {
  getBytes: async (offset, length) => {
    const buf = Buffer.alloc(length);
    fs.readSync(fd, buf, 0, length, offset);
    return { data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
  },
  getKey: () => 'hydrorivers'
};
const pmtiles = new PMTiles(source);

const z = 6;
const n = Math.pow(2, z);
const minX = 42, maxX = 47, minY = 20, maxY = 24;

const seen = new Set();
let hydroCount = 0;

for (let x = minX; x <= maxX; x++) {
  for (let y = minY; y <= maxY; y++) {
    const resp = await pmtiles.getZxy(z, x, y);
    if (!resp) continue;
    const buf = decompressTile(Buffer.from(resp.data));
    try {
      const vt = new VectorTile(new Pbf(buf));
      const layer = vt.layers['hydrorivers'];
      if (!layer) continue;
      for (let i = 0; i < layer.length; i++) {
        const feat = layer.feature(i);
        const stra = feat.properties.ORD_STRA || 1;
        // Keep Strahler order >= 4 for crisp network representation
        if (stra < 4) continue;
        const id = feat.properties.HYRIV_ID;
        if (id && seen.has(id)) continue;
        if (id) seen.add(id);

        const lines = feat.loadGeometry();
        for (const line of lines) {
          const rawCoords = [];
          for (const pt of line) {
            const lon = (x + pt.x / 4096) / n * 360 - 180;
            const latRad = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + pt.y / 4096) / n)));
            const lat = latRad * 180 / Math.PI;
            rawCoords.push([lon, lat]);
          }
          const clipped = clipLine(rawCoords);
          for (const seg of clipped) {
            hydroCount++;
            riverFeatures.push({
              type: 'Feature',
              properties: {
                name: stra >= 6 ? 'Major River Reach' : 'River Reach',
                name_en: stra >= 6 ? 'Major River Reach' : 'River Reach',
                name_kk: 'Өзен арнасы',
                name_ru: 'Русло реки',
                stra,
                class: stra >= 6 ? 'major' : stra >= 5 ? 'medium' : 'tributary'
              },
              geometry: { type: 'LineString', coordinates: seg }
            });
          }
        }
      }
    } catch (err) {}
  }
}
fs.closeSync(fd);
console.log(`   Added ${hydroCount} clipped HydroRIVERS reaches inside Kazakhstan.`);

// C. Named rivers. Their lines come from OpenStreetMap through scripts/build-kz-river-lines.mjs (drawn: 'osm').
const osmLines = new Map(JSON.parse(fs.readFileSync('scripts/kz-river-lines.geojson')).features.map((f) => [f.properties.name_en, f.geometry.coordinates]));
const NAMED_KZ_RIVERS = [
  // Zhayik-Caspian Basin
  {
    name: 'Emba River (Zhem)', name_en: 'Emba River (Zhem)', name_kk: 'Жем өзені', name_ru: 'Река Эмба (Жем)',
    basin: 'Zhayik-Caspian', stra: 6, class: 'major'
  },
  {
    name: 'Sagiz River', name_en: 'Sagiz River', name_kk: 'Сағыз өзені', name_ru: 'Река Сагиз',
    basin: 'Zhayik-Caspian', stra: 5, class: 'medium'
  },
  {
    name: 'Oyil River (Uil)', name_en: 'Oyil River (Uil)', name_kk: 'Ойыл өзені', name_ru: 'Река Ойыл (Уил)',
    basin: 'Zhayik-Caspian', stra: 5, class: 'medium'
  },
  {
    name: 'Ilek River', name_en: 'Ilek River', name_kk: 'Елек өзені', name_ru: 'Река Илек',
    basin: 'Zhayik-Caspian', stra: 6, class: 'major'
  },
  {
    name: 'Chagan River', name_en: 'Chagan River', name_kk: 'Шаған өзені', name_ru: 'Река Чаган',
    basin: 'Zhayik-Caspian', stra: 5, class: 'medium'
  },
  {
    name: 'Utva River', name_en: 'Utva River', name_kk: 'Шыңғырлау өзені', name_ru: 'Река Утва (Шингирлау)',
    basin: 'Zhayik-Caspian', stra: 5, class: 'medium'
  },

  // Tobyl-Torgay Basin
  {
    name: 'Torgay River', name_en: 'Torgay River', name_kk: 'Торғай өзені', name_ru: 'Река Торгай',
    basin: 'Tobyl-Torgay', stra: 6, class: 'major'
  },
  {
    name: 'Irgiz River', name_en: 'Irgiz River', name_kk: 'Ырғыз өзені', name_ru: 'Река Иргиз',
    basin: 'Tobyl-Torgay', stra: 6, class: 'major'
  },
  {
    name: 'Ayat River', name_en: 'Ayat River', name_kk: 'Аят өзені', name_ru: 'Река Аят',
    basin: 'Tobyl-Torgay', stra: 5, class: 'medium'
  },
  {
    name: 'Ubagan River', name_en: 'Ubagan River', name_kk: 'Обаған өзені', name_ru: 'Река Обаган',
    basin: 'Tobyl-Torgay', stra: 5, class: 'medium'
  },

  // Esil Basin
  {
    name: 'Koluton River', name_en: 'Koluton River', name_kk: 'Қалқұтан өзені', name_ru: 'Река Колутон',
    basin: 'Esil', stra: 5, class: 'medium'
  },
  {
    name: 'Zhabay River', name_en: 'Zhabay River', name_kk: 'Жабай өзені', name_ru: 'Река Жабай',
    basin: 'Esil', stra: 5, class: 'medium'
  },
  {
    name: 'Terisakkan River', name_en: 'Terisakkan River', name_kk: 'Терісаққан өзені', name_ru: 'Река Терсаккан',
    basin: 'Esil', stra: 5, class: 'medium'
  },
  {
    name: 'Chaglinka River', name_en: 'Chaglinka River', name_kk: 'Шағалалы өзені', name_ru: 'Река Чаглинка (Шагалалы)',
    basin: 'Esil', stra: 5, class: 'medium'
  },
  {
    name: 'Selety River', name_en: 'Selety River', name_kk: 'Сілеті өзені', name_ru: 'Река Селеты',
    basin: 'Esil', stra: 5, class: 'medium'
  },

  // Nura-Sarysu Basin
  {
    name: 'Nura River', name_en: 'Nura River', name_kk: 'Нұра өзені', name_ru: 'Река Нура',
    basin: 'Nura-Sarysu', stra: 6, class: 'major'
  },
  {
    name: 'Sarysu River', name_en: 'Sarysu River', name_kk: 'Сарысу өзені', name_ru: 'Река Сарысу',
    basin: 'Nura-Sarysu', stra: 6, class: 'major'
  },
  {
    name: 'Kara-Kengir River', name_en: 'Kara-Kengir River', name_kk: 'Қаракеңгір өзені', name_ru: 'Река Кара-Кенгир',
    basin: 'Nura-Sarysu', stra: 5, class: 'medium'
  },

  // Shu-Talas Basin
  {
    name: 'Chu River (Shu)', name_en: 'Chu River (Shu)', name_kk: 'Шу өзені', name_ru: 'Река Чу (Шу)',
    basin: 'Shu-Talas', stra: 6, class: 'major'
  },
  {
    name: 'Talas River', name_en: 'Talas River', name_kk: 'Талас өзені', name_ru: 'Река Талас',
    basin: 'Shu-Talas', stra: 6, class: 'major'
  },
  {
    name: 'Assa River', name_en: 'Assa River', name_kk: 'Аса өзені', name_ru: 'Река Аса',
    basin: 'Shu-Talas', stra: 5, class: 'medium'
  },

  // Balkhash-Alakol Basin
  {
    name: 'Karatal River', name_en: 'Karatal River', name_kk: 'Қаратал өзені', name_ru: 'Река Каратал',
    basin: 'Balkhash-Alakol', stra: 6, class: 'major'
  },
  {
    name: 'Aksu River (Balkhash)', name_en: 'Aksu River (Balkhash)', name_kk: 'Ақсу өзені', name_ru: 'Река Аксу (Балхаш)',
    basin: 'Balkhash-Alakol', stra: 6, class: 'major'
  },
  {
    name: 'Lepsy River', name_en: 'Lepsy River', name_kk: 'Лепсі өзені', name_ru: 'Река Лепсы',
    basin: 'Balkhash-Alakol', stra: 6, class: 'major'
  },
  {
    name: 'Ayagoz River', name_en: 'Ayagoz River', name_kk: 'Аягөз өзені', name_ru: 'Река Аягоз',
    basin: 'Balkhash-Alakol', stra: 5, class: 'medium'
  },
  {
    name: 'Charyn River', name_en: 'Charyn River', name_kk: 'Шарын өзені', name_ru: 'Река Чарын',
    basin: 'Balkhash-Alakol', stra: 6, class: 'major'
  },
  {
    name: 'Tentek River', name_en: 'Tentek River', name_kk: 'Тентек өзені', name_ru: 'Река Тентек',
    basin: 'Balkhash-Alakol', stra: 5, class: 'medium'
  },

  // Aral-Syrdarya Basin
  {
    name: 'Arys River', name_en: 'Arys River', name_kk: 'Арыс өзені', name_ru: 'Река Арысь',
    basin: 'Aral-Syrdarya', stra: 6, class: 'major'
  },
  {
    name: 'Keles River', name_en: 'Keles River', name_kk: 'Келес өзені', name_ru: 'Река Келес',
    basin: 'Aral-Syrdarya', stra: 5, class: 'medium'
  },
  {
    name: 'Badam River', name_en: 'Badam River', name_kk: 'Бадам өзені', name_ru: 'Река Бадам',
    basin: 'Aral-Syrdarya', stra: 5, class: 'medium'
  },

  // Ertis Basin & Canals
  {
    name: 'Bukhtarma River', name_en: 'Bukhtarma River', name_kk: 'Бұқтырма өзені', name_ru: 'Река Бухтарма',
    basin: 'Ertis', stra: 6, class: 'major'
  },
  {
    name: 'Uba River', name_en: 'Uba River', name_kk: 'Уба өзені', name_ru: 'Река Уба',
    basin: 'Ertis', stra: 6, class: 'major'
  },
  {
    name: 'Ulba River', name_en: 'Ulba River', name_kk: 'Үлбі өзені', name_ru: 'Река Ульба',
    basin: 'Ertis', stra: 5, class: 'medium'
  },
  {
    name: 'Irtysh-Karaganda Canal', name_en: 'Irtysh-Karaganda Canal (Satpayev)', name_kk: 'Ертіс-Қарағанды каналы', name_ru: 'Канал Иртыш — Караганда',
    basin: 'Ertis', stra: 6, class: 'major'
  }
];

for (const riv of NAMED_KZ_RIVERS) {
  const lines = osmLines.get(riv.name_en);
  if (!lines) throw new Error(`${riv.name_en} is not in scripts/kz-river-lines.geojson`);
  const clipped = lines.flatMap(clipLine);
  for (const seg of clipped) {
    riverFeatures.push({
      type: 'Feature',
      properties: {
        name: riv.name_en,
        name_en: riv.name_en,
        name_kk: riv.name_kk,
        name_ru: riv.name_ru,
        basin: riv.basin,
        stra: riv.stra,
        class: riv.class,
        drawn: 'osm'
      },
      geometry: { type: 'LineString', coordinates: seg }
    });
  }
}

console.log(`   Total combined clipped river features: ${riverFeatures.length}`);

// Strict verification: Ensure 100% of all vertices in all features are inside Kazakhstan!
let outsideCount = 0;
for (const feat of riverFeatures) {
  for (const pt of feat.geometry.coordinates) {
    if (!inKazakhstan(pt[0], pt[1])) {
      outsideCount++;
    }
  }
}
console.log(`   Outside vertices check: ${outsideCount} (MUST BE 0!)`);

const riversFC = { type: 'FeatureCollection', features: riverFeatures };
fs.writeFileSync('public/data/kz-rivers.geojson', JSON.stringify(riversFC));
console.log(`   Done: kz-rivers.geojson written (${(fs.statSync('public/data/kz-rivers.geojson').size / 1024 / 1024).toFixed(2)} MB).`);

console.log('=== Hydrography build complete! ===');
