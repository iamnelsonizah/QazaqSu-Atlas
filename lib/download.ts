// Builds the files on the "Data and sources" page. Column names stay in English in every
// language, so a file opens the same way whoever made it.
import { BASIN_WATER, BASIN_WATER_URL } from './basinWater';
import { PLACES } from './places';
import type { FC, FloodPoint } from './types';

export const SITE_URL = 'https://qazaqsu.nelsonizah.com';
export type Row = Record<string, string | number | boolean | null | undefined>;

const cell = (v: Row[string]) => {
  const s = v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
/** The leading mark makes Excel read Kazakh and Russian letters correctly. */
export function toCsv(rows: Row[]): string {
  const cols = Object.keys(rows[0] ?? {});
  return '\uFEFF' + [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n') + '\r\n';
}

export const placeRows = (): Row[] => PLACES.map((p) => ({
  id: p.id,
  type: p.type,
  name_en: p.name.en,
  name_kk: p.name.kk,
  name_ru: p.name.ru,
  latitude: p.lat,
  longitude: p.lon,
  location_approximate: Boolean(p.approx),
  region: p.region,
  basin: p.basin,
  grade: p.verification,
  size: p.size,
  size_unit: p.size == null ? null : p.sizeUnit,
  year_built_or_listed: p.year,
  length_km: p.lengthKm,
  length_in_kazakhstan_km: p.lengthKzKm,
  canal_capacity_m3s: p.canalCapacityM3s,
  elevation_m: p.elevationM,
  source: p.source,
  references: p.references?.map((r) => r.url).join(' '),
  wikidata_id: p.wikidataId,
  atlas_page: `${SITE_URL}/?place=${p.id}`,
}));

export const placesGeojson = (): FC => ({
  type: 'FeatureCollection',
  features: placeRows().map((r) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [r.longitude as number, r.latitude as number] },
    properties: Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'latitude' && k !== 'longitude').map(([k, v]) => [k, v ?? null])),
  })),
});

const FLOW_SOURCE = 'GloFAS v4 model via Open-Meteo Flood API (CC BY 4.0). Model estimate, not a station reading';
export const flowRows = (flood: FloodPoint[]): Row[] => flood.flatMap((f) => {
  const place = PLACES.find((p) => p.id === f.id);
  return f.history.map((d, i) => ({
    point_id: f.id,
    point: f.name,
    basin: place?.basin,
    latitude: f.lat,
    longitude: f.lon,
    date: d.date,
    kind: i < f.todayIndex ? 'past' : i === f.todayIndex ? 'today' : 'forecast',
    flow_m3s: d.q,
    forecast_range_low_m3s: d.p25,
    forecast_range_high_m3s: d.p75,
    // Flows from the two model runs do not compare.
    model_run: f.breakDate && d.date < f.breakDate ? 'older' : 'current',
    watch_from_m3s: f.watchAt,
    warning_from_m3s: f.warningAt,
    source: FLOW_SOURCE,
  }));
});

const WATER_SOURCE = `Government of Kazakhstan, water concept 2023–2029: ${BASIN_WATER_URL}`;
export const basinRows = (): Row[] => BASIN_WATER.map((b) => ({
  basin: b.basin,
  river_water_km3_per_year: b.total,
  from_abroad_km3_per_year: b.abroad,
  formed_in_kazakhstan_km3_per_year: b.local,
  withdrawal_km3_per_year: b.withdrawal,
  share_used_percent: b.useShare,
  source: WATER_SOURCE,
}));

/** Basin outlines from the map file, with the water figures joined on. */
export function basinsGeojson(outlines: FC): FC {
  const rows = basinRows();
  return {
    type: 'FeatureCollection',
    features: outlines.features.map((f) => {
      const { name_en, name_kk, name_ru } = (f.properties ?? {}) as Record<string, string>;
      const { source, ...water } = rows.find((r) => `${r.basin} Basin` === name_en) ?? {};
      return {
        type: 'Feature',
        geometry: f.geometry,
        properties: { name_en, name_kk, name_ru, ...water, water_source: source, outline_source: 'Yapiyev et al. 2025, https://doi.org/10.5281/zenodo.17077776 (CC BY 4.0), simplified for the web' },
      };
    }),
  };
}

export const fileName = (what: string, ext: string, date: string) => `qazaqsu-${what}-${date}.${ext}`;
/** The reader's own date as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString('en-CA');
