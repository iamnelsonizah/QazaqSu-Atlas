// Rebuild the Watch and Warning flows in lib/floodLevel.ts.
// Yearly peaks 1997–2021 from the GloFAS v4 reanalysis, at the same points the app reads.
// Usage: node scripts/flood-levels.mjs
import fs from 'node:fs';

const src = fs.readFileSync('lib/places.ts', 'utf8');
const points = [...src.matchAll(/mk\('gauge', '([\w-]+)', \[.*?\], ([\d.]+), ([\d.]+),/g)].map(([, id, lat, lon]) => ({ id, lat, lon }));
const join = (k) => points.map((p) => p[k]).join(',');
const spans = [['1997-01-01', '2009-12-31'], ['2010-01-01', '2021-12-31']];
const parts = await Promise.all(spans.map(async ([a, b]) => {
  const r = await fetch(`https://flood-api.open-meteo.com/v1/flood?latitude=${join('lat')}&longitude=${join('lon')}&daily=river_discharge&start_date=${a}&end_date=${b}&models=consolidated_v4`, { signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(`Flood API ${r.status}`);
  return r.json();
}));
const quantile = (sorted, p) => {
  const h = (sorted.length - 1) * p;
  const lo = Math.floor(h);
  return sorted[lo] + (h - lo) * ((sorted[lo + 1] ?? sorted[lo]) - sorted[lo]);
};
const round = (v) => (v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v));
points.forEach((p, i) => {
  const peaks = {};
  for (const part of parts) part[i].daily.time.forEach((t, d) => {
    const q = part[i].daily.river_discharge[d];
    if (q != null) peaks[t.slice(0, 4)] = Math.max(peaks[t.slice(0, 4)] ?? 0, q);
  });
  const sorted = Object.values(peaks).sort((a, b) => a - b);
  console.log(`  '${p.id}': { watch: ${round(quantile(sorted, 0.5))}, warning: ${round(quantile(sorted, 0.8))} }, // ${sorted.length} years`);
});
