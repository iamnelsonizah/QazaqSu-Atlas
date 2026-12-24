import assert from 'node:assert/strict';
import test from 'node:test';
import { geojson, lib } from './helpers/load.mjs';

const { basinRows, basinsGeojson, flowRows, placeRows, placesGeojson, toCsv } = lib('download');
const { PLACES } = lib('places');

/** Read a CSV back the way a spreadsheet does. */
function parse(csv) {
  const rows = [[]];
  let text = '';
  let quoted = false;
  const body = csv.replace(/^\uFEFF/, '');
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quoted) {
      if (c === '"' && body[i + 1] === '"') { text += '"'; i++; } else if (c === '"') quoted = false; else text += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(text); text = ''; }
    else if (c === '\n') { rows.at(-1).push(text); text = ''; rows.push([]); }
    else if (c !== '\r') text += c;
  }
  rows.pop();
  const [head, ...rest] = rows;
  return rest.map((r) => { assert.equal(r.length, head.length); return Object.fromEntries(head.map((h, i) => [h, r[i]])); });
}

test('CSV survives commas, quotes, line breaks and gaps', () => {
  const back = parse(toCsv([{ a: 'x, "y"\nz', b: null, c: 0 }, { a: 'Қ', b: false, c: undefined }]));
  assert.deepEqual(back, [{ a: 'x, "y"\nz', b: '', c: '0' }, { a: 'Қ', b: 'false', c: '' }]);
});

test('the places files hold every place with its own values', () => {
  const rows = parse(toCsv(placeRows()));
  assert.equal(rows.length, PLACES.length);
  PLACES.forEach((p, i) => {
    assert.deepEqual([rows[i].id, rows[i].name_kk, rows[i].grade, rows[i].source], [p.id, p.name.kk, p.verification, p.source]);
    assert.deepEqual([+rows[i].latitude, +rows[i].longitude], [p.lat, p.lon]);
    assert.equal(rows[i].size, p.size == null ? '' : String(p.size), p.id);
  });
  const fc = JSON.parse(JSON.stringify(placesGeojson()));
  PLACES.forEach((p, i) => assert.deepEqual(fc.features[i].geometry.coordinates, [p.lon, p.lat], p.id));
});

test('the flow file marks past, today and forecast, and the older model run', () => {
  const history = ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-04'].map((date, i) => ({ date, q: i || null, p25: null, p75: i > 1 ? 9 : null }));
  const rows = parse(toCsv(flowRows([{ id: 'g-oral', name: 'Ural at Oral', lat: 51.2, lon: 51.38, history, todayIndex: 2, breakDate: '2026-03-02', watchAt: 1090, warningAt: 2320 }])));
  assert.deepEqual(rows.map((r) => r.kind), ['past', 'past', 'today', 'forecast']);
  assert.deepEqual(rows.map((r) => r.model_run), ['older', 'current', 'current', 'current']);
  assert.deepEqual(rows.map((r) => r.flow_m3s), ['', '1', '2', '3']); // a gap stays empty, never 0
  assert.deepEqual([rows[0].basin, rows[0].watch_from_m3s, rows[0].warning_from_m3s], ['Zhayik-Caspian', '1090', '2320']);
  assert.match(rows[0].source, /CC BY 4\.0/);
});

test('each basin outline carries its own water figures and both credits', () => {
  const rows = basinRows();
  assert.equal(rows.length, 8);
  const { features } = basinsGeojson(geojson('kz-basins'));
  assert.deepEqual(features.map((f) => f.properties.basin).sort(), rows.map((r) => r.basin).sort());
  for (const { properties: p } of features) {
    assert.equal(p.name_en, `${p.basin} Basin`);
    assert.equal(p.river_water_km3_per_year, rows.find((r) => r.basin === p.basin).river_water_km3_per_year);
    assert.match(p.outline_source, /Yapiyev.*CC BY 4\.0/);
    assert.match(p.water_source, /gov\.kz/);
  }
});
