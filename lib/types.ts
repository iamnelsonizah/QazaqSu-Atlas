export type Lang = 'en' | 'kk' | 'ru';
export type PlaceType = 'dam' | 'lake' | 'river' | 'canal' | 'glacier' | 'ramsar' | 'gauge' | 'basinhq';
/**
 * A = location and figures checked against the primary source itself
 * B = location or main figure matches a public source; the primary source was not checked
 * C = not confirmed, or sources disagree; confirm before publishing
 */
export type Verification = 'A' | 'B' | 'C';

export const BASINS = [
  'Aral-Syrdarya',
  'Balkhash-Alakol',
  'Ertis',
  'Esil',
  'Nura-Sarysu',
  'Tobyl-Torgay',
  'Zhayik-Caspian',
  'Shu-Talas',
] as const;
export type Basin = (typeof BASINS)[number];

export interface PlacePhoto {
  url: string;
  thumbnail: string;
  caption: string;
  author?: string;
  license?: string;
  sourceUrl?: string;
}

export interface PlaceReference {
  title: string;
  url: string;
  source?: string;
  year?: string | number;
}

export interface Place {
  id: string;
  type: PlaceType;
  name: Record<Lang, string>;
  lat: number;
  lon: number;
  region: string;
  basin: Basin;
  verification: Verification;
  size?: number;
  sizeUnit?: string;
  year?: number;
  source: string;
  approx?: boolean;

  // Rich encyclopedic metadata for slider drawer
  lengthKm?: number;
  lengthKzKm?: number;
  regionsCrossed?: string;
  lineDrawnFrom?: string;
  wikipediaUrl?: string;
  wikidataId?: string;
  photos?: PlacePhoto[];
  references?: PlaceReference[];

  // Hydrological Network & Connectivity (Physical & Basin Relations)
  drainageType?: 'endorheic' | 'exorheic';

  // Canals & hydraulic infrastructure
  canalCapacityM3s?: number;
  pumpingStations?: number;

  // Glacial & alpine monitoring
  elevationM?: number;
  wgmsId?: string;
  elevationTopM?: number;
}

export type FC = GeoJSON.FeatureCollection;
export const EMPTY_FC: FC = { type: 'FeatureCollection', features: [] };

export interface WeatherPoint {
  name: string;
  lat: number;
  lon: number;
  yesterday: number | null;
  next3: number | null;
  tmax: number | null;
}

export type AlertLevel = 'normal' | 'watch' | 'warning' | 'nodata';
export const ALERT_LABEL: Record<AlertLevel, string> = { normal: 'Normal', watch: 'Watch', warning: 'Warning', nodata: 'No data' };
export interface FloodPoint {
  id: string;
  name: string;
  lat: number;
  lon: number;
  now: number | null;
  peak: number | null;
  base: number | null;
  ratio: number | null;
  level: AlertLevel;
  /** Flow at which this point turns Watch / Warning (lib/floodLevel.ts). */
  watchAt: number | null;
  warningAt: number | null;
  /** First day of the current model run, when the series jumps from the older run. */
  breakDate: string | null;
  /** 14 days: 7 past + today + 6 forecast (series[7] is today). */
  series: { date: string; q: number | null }[];
  /** 30 past days + 7 forecast days with the ensemble 25–75% range; history[todayIndex] is today. */
  history: FlowDay[];
  todayIndex: number;
}
export interface FlowDay { date: string; q: number | null; p25: number | null; p75: number | null }

export type LoadState = 'idle' | 'loading' | 'ok' | 'error';
