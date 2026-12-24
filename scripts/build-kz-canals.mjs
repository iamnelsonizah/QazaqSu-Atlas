import fs from 'node:fs';
import path from 'node:path';

/** A route from OpenStreetMap (ODbL), prepared by scripts/build-kz-river-lines.mjs. */
function osmRoute(name) {
  const line = JSON.parse(fs.readFileSync('scripts/kz-river-lines.geojson')).features.find((f) => f.properties.name_en === name);
  if (!line) throw new Error(`${name} is not in scripts/kz-river-lines.geojson`);
  return line.geometry;
}

// The pipeline from the Satpayev canal towards Astana is left out: no mapped route was found (December 2026).
// Kazakhstan's main transfer canals.
const canals = [
  {
    type: 'Feature',
    properties: {
      id: 'canal-satpayev',
      name: 'Kanysh Satpayev Canal (Irtysh–Karaganda)',
      name_kk: 'Қаныш Сәтбаев атындағы канал',
      name_ru: 'Канал имени Каныша Сатпаева',
      lengthKm: 458,
      capacityM3s: 75,
      pumpingStations: 22,
      source: 'Irtysh River (Aksu)',
      destination: 'Nura River, Karaganda & Astana',
      purpose: 'Inter-basin municipal and metallurgical water transfer',
      drawn: 'osm',
    },
    geometry: osmRoute('Irtysh-Karaganda Canal (Satpayev)'),
  },
  {
    type: 'Feature',
    properties: {
      id: 'canal-bak',
      name: 'Great Almaty Canal (BAK named after D. Kunayev)',
      name_kk: 'Д. Қонаев атындағы Үлкен Алматы каналы (ҮАК)',
      name_ru: 'Большой Алматинский канал имени Д. Кунаева (БАК)',
      lengthKm: 168,
      capacityM3s: 30,
      source: 'Bartogay Reservoir (Chilik River)',
      destination: 'Kurty River / Almaty piedmont irrigation',
      purpose: 'Tian Shan foothill irrigation and Almaty urban buffer',
      drawn: 'osm',
    },
    geometry: osmRoute('Great Almaty Canal'),
  },
  {
    type: 'Feature',
    properties: {
      id: 'canal-koksaray',
      name: 'Koksaray Flood Regulator',
      name_kk: 'Көксарай су реттегіші',
      name_ru: 'Коксарайский контррегулятор',
      lengthKm: 16,
      capacityM3s: 500,
      source: 'Syr Darya (downstream of Shardara)',
      destination: 'Koksaray off-stream reservoir (3.0 km³)',
      purpose: 'Winter flood diversion and summer irrigation storage',
      drawn: 'osm',
    },
    geometry: osmRoute('Koksaray Intake Canal'),
  },
  {
    type: 'Feature',
    properties: {
      id: 'canal-arys-turkistan',
      name: 'Arys–Turkistan Irrigation Canal',
      name_kk: 'Арыс–Түркістан каналы',
      name_ru: 'Арыс-Туркестанский канал',
      lengthKm: 195,
      capacityM3s: 45,
      source: 'Arys River',
      destination: 'Bogen Reservoir & Turkistan oasis',
      purpose: 'Oasis agriculture and Syr Darya sub-basin regulation',
      drawn: 'osm',
    },
    geometry: osmRoute('Arys-Turkistan Canal'),
  },
];

const fc = {
  type: 'FeatureCollection',
  features: canals,
};

const outPath = path.resolve(process.cwd(), 'public/data/kz-canals.geojson');
fs.writeFileSync(outPath, JSON.stringify(fc, null, 2), 'utf-8');
console.log(`Saved ${canals.length} strategic canal corridors to ${outPath}`);
