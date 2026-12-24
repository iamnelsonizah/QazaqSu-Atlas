import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { geojson, lib } from './helpers/load.mjs';

const { FLOOD_LEVELS, floodLevel, findModelBreak } = lib('floodLevel');
const { fetchFlood, fetchWeather, fetchPlaceFlow, fetchPlaceWeather } = lib('openmeteo');
const gauges = lib('places').PLACES.filter((p) => p.type === 'gauge');

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
/** Answer the app's request with made-up data; nothing goes to the network. */
const reply = (body, ok = true) => { globalThis.fetch = async () => ({ ok, status: ok ? 200 : 429, json: async () => body }); };
const days = (n, start = '2026-03-01') => Array.from({ length: n }, (_, i) => new Date(Date.parse(start) + i * 864e5).toISOString().slice(0, 10));
/** One answer per gauge. flow(i, gauge) is the flow on day i; day 30 is today. */
const flood = (flow) => reply(gauges.map((g) => ({
  daily: { time: days(37), river_discharge: days(37).map((_, i) => flow(i, g)), river_discharge_p25: days(37).map(() => 1), river_discharge_p75: days(37).map(() => 2) },
})));
const one = async (id) => (await fetchFlood()).find((p) => p.id === id);

test('every flood-watch point has levels, and Warning is above Watch', () => {
  assert.deepEqual(Object.keys(FLOOD_LEVELS).sort(), gauges.map((g) => g.id).sort());
  for (const [id, l] of Object.entries(FLOOD_LEVELS)) assert.ok(l.watch > 0 && l.warning > l.watch, id);
});

test('points added for the 2024 floods sit on their own mapped river', () => {
  const rivers = geojson('kz-rivers').features;
  const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.32 * Math.cos((a[1] * Math.PI) / 180), (a[1] - b[1]) * 110.57);
  for (const [id, river] of Object.entries({ 'g-aktobe': 'Ilek River', 'g-kulsary': 'Emba River (Zhem)', 'g-atbasar': 'Zhabay River', 'g-torgay': 'Torgay River' })) {
    const g = gauges.find((x) => x.id === id);
    const line = rivers.filter((f) => f.properties.name_en === river).flatMap((f) => f.geometry.coordinates);
    assert.ok(Math.min(...line.map((c) => km([g.lon, g.lat], c))) < 1, id);
    assert.ok(g.references?.length, `${id} has no report of the flood`);
  }
});

test('levels switch exactly at their limits', () => {
  for (const [id, { watch, warning }] of Object.entries(FLOOD_LEVELS)) {
    assert.equal(floodLevel(id, warning, 1), 'warning', id);
    assert.equal(floodLevel(id, warning - 0.01, 1), 'watch', id);
    assert.equal(floodLevel(id, watch, 1), 'watch', id);
    assert.equal(floodLevel(id, watch - 0.01, 1), 'normal', id);
  }
});

test('a fast rise counts only when the flow is already sizeable', () => {
  assert.equal(floodLevel('g-oral', 1090 / 2, 2), 'watch');
  assert.equal(floodLevel('g-oral', 1090 / 2 - 1, 5), 'normal');
  assert.equal(floodLevel('g-oral', 1090 / 2, 1.99), 'normal');
  assert.equal(floodLevel('g-oral', 900, null), 'normal');
});

test('missing data is never shown as Normal', () => {
  for (const peak of [null, NaN, Infinity]) assert.equal(floodLevel('g-oral', peak, null), 'nodata');
  assert.equal(floodLevel('unknown', 9999, 9), 'nodata');
});

test('a model break is found only when most points jump on the same day', () => {
  const time = days(6);
  const series = (jumping) => Array.from({ length: 10 }, (_, k) => ({ time, q: k < jumping ? [50, 50, 50, 20, 20, 20] : [50, 50, 50, 50, 50, 50] }));
  assert.equal(findModelBreak(series(10)), time[3]);
  assert.equal(findModelBreak(series(6)), null);
  assert.equal(findModelBreak([]), null);
});

test('now, 7-day peak and rise are read from the right days', async () => {
  // Only Oral changes. If every point jumped at once it would be a model break.
  flood((i, g) => (g.id !== 'g-oral' ? 10 : i === 33 ? 1200 : i > 33 ? 700 : i === 30 ? 650 : i < 23 ? 5000 : 600));
  const p = await one('g-oral');
  assert.deepEqual([p.now, p.peak, p.base, p.ratio, p.level], [650, 1200, 600, 2, 'watch']); // the 5000 before last week is ignored
  assert.equal(p.series.length, 14);
  assert.equal(p.series[7].date, p.history[30].date);
  assert.equal(p.history[29].p75, null); // the forecast range starts today
  assert.equal(p.history[30].p75, 2);
});

test('the week before a model break is not used to judge a rise', async () => {
  flood((i) => (i < 26 ? 100 : 600)); // the older run ends on day 25
  const p = await one('g-oral');
  assert.equal(p.breakDate, days(37)[26]);
  assert.deepEqual([p.base, p.ratio, p.level], [600, 1, 'normal']);

  flood((i) => (i < 28 ? 100 : 600)); // too few days left to compare
  assert.deepEqual([(await one('g-oral')).base, (await one('g-oral')).level], [null, 'normal']);
});

test('a point with no forecast says "no data"', async () => {
  flood((i, g) => (g.id === 'g-taraz' ? null : 10));
  const p = await one('g-taraz');
  assert.deepEqual([p.now, p.peak, p.level], [null, null, 'nodata']);
});

test('a failed request is an error, not an empty result', async () => {
  reply({}, false);
  await assert.rejects(fetchFlood());
  await assert.rejects(fetchWeather());
  assert.equal((await fetchPlaceFlow(50, 70)).status, 'failed');
});

test('place flow separates "no river" from data, and rounds the grid cell', async () => {
  const time = days(90);
  const daily = (v) => ({ time, river_discharge: time.map(() => v), river_discharge_median: time.map(() => v), river_discharge_p25: [], river_discharge_p75: [] });
  reply({ latitude: 50.02501, longitude: 80.02502, daily: daily(0) });
  assert.equal((await fetchPlaceFlow(50, 80)).status, 'none');
  reply({ latitude: 50.02501, longitude: 80.02502, daily: daily(12) });
  const f = await fetchPlaceFlow(50, 80);
  assert.deepEqual([f.status, f.nearestLat, f.nearestLon, f.todayIndex], ['ok', 50.03, 80.03, 60]);
  assert.deepEqual([f.series[59].median, f.series[60].actual, f.series[61].actual], [null, 12, null]);
});

test('a missing rain value is not counted as a dry day', async () => {
  const cities = lib('openmeteo').CITIES;
  reply(cities.map((_, i) => ({ daily: { precipitation_sum: i ? [1, 2, 3, 4] : [null, 2, null, 4], temperature_2m_max: [9, -0.3, 5, 5] } })));
  const [first, second] = await fetchWeather();
  assert.deepEqual([first.yesterday, first.next3], [null, null]);
  assert.deepEqual([second.yesterday, second.next3, second.tmax], [1, 9, -0.3]);
});

test('temperatures never show as "-0"', async () => {
  const time = days(7);
  reply({ daily: { time, temperature_2m_max: time.map(() => -0.3), temperature_2m_min: time.map(() => null), precipitation_sum: time.map(() => 1.26) } });
  const [d] = await fetchPlaceWeather(50, 70);
  assert.ok(Object.is(d.tMax, 0));
  assert.deepEqual([d.tMin, d.precipMm], [null, 1.3]);
});
