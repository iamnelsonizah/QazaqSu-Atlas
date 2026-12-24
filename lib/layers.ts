import { USE_STEPS } from './basinWater';

export type LayerId =
  | 'regions' | 'rivers' | 'lakes' | 'canals' | 'roads' | 'hydrorivers' | 'hydrolakes' | 'basins'
  | 'surfaceWater' | 'flood100' | 'glofasAlerts' | 'pastFloods'
  | 'aquifers' | 'whymap' | 'waterStress'
  | 'rainYesterday' | 'rain3day' | 'nasa';

export const ENV = {
  hydroRivers: process.env.NEXT_PUBLIC_HYDRORIVERS_PMTILES ?? (process.env.NODE_ENV === 'production' ? '' : '/data/hydrorivers.pmtiles'),
  hydroLakes: process.env.NEXT_PUBLIC_HYDROLAKES_PMTILES ?? (process.env.NODE_ENV === 'production' ? '' : '/data/hydrolakes.pmtiles'),
  hydroBasins: process.env.NEXT_PUBLIC_HYDROBASINS_PMTILES || '',
  roads: process.env.NEXT_PUBLIC_ROADS_PMTILES || '/data/kz-roads.pmtiles',
  glofasWms: process.env.NEXT_PUBLIC_GLOFAS_WMS || 'https://ows.globalfloods.eu/glofas-ows/ows.py',
  glofasLayer: process.env.NEXT_PUBLIC_GLOFAS_LAYER || 'FloodHazard100y',
  igracWms: process.env.NEXT_PUBLIC_IGRAC_WMS || 'https://ggis.un-igrac.org/geoserver/ows',
  igracLayer: process.env.NEXT_PUBLIC_IGRAC_LAYER || 'geonode:a__2021_TBA_GGIS_utf8',
  whymapWms: process.env.NEXT_PUBLIC_WHYMAP_WMS || 'https://services.bgr.de/wms/grundwasser/whymap_gwr/',
  whymapLayer: process.env.NEXT_PUBLIC_WHYMAP_LAYER || '0',
};

export function wmsTiles(base: string, layer: string): string {
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}service=WMS&version=1.1.1&request=GetMap&layers=${encodeURIComponent(layer)}&styles=&format=image/png&transparent=true&srs=EPSG:3857&width=256&height=256&bbox={bbox-epsg-3857}`;
}

export interface LegendItem { color: string; label: string; kind?: 'swatch' | 'line' | 'dot' }
export interface LayerDef {
  id: LayerId;
  label: string;
  group: 'Hydrography' | 'Floods' | 'Groundwater' | 'Weather' | 'Context';
  source: string;
  /** set when the layer needs an env var before it can draw */
  needs?: string;
  legend: LegendItem[];
}

export const LAYERS: LayerDef[] = [
  { id: 'rivers', label: 'River network', group: 'Hydrography', source: 'HydroRIVERS, Natural Earth and OpenStreetMap', legend: [{ color: '#1d5fa6', label: 'Rivers and streams', kind: 'line' }] },
  { id: 'lakes', label: 'Lakes', group: 'Hydrography', source: ENV.hydroLakes ? 'HydroSHEDS HydroLAKES' : 'Natural Earth', legend: [{ color: '#7fb9e0', label: 'Lakes, reservoirs and seas' }] },
  {
    id: 'canals',
    label: 'Canals',
    group: 'Hydrography',
    source: 'OpenStreetMap contributors',
    legend: [{ color: '#06b6d4', label: 'Canals', kind: 'line' }],
  },
  {
    id: 'roads',
    label: 'Major roads',
    group: 'Context',
    source: 'OpenStreetMap (Geofabrik Kazakhstan extract)',
    legend: [
      { color: '#f97316', label: 'Expressway', kind: 'line' },
      { color: '#eab308', label: 'Trunk road', kind: 'line' },
      { color: '#64748b', label: 'Primary road', kind: 'line' },
      { color: '#94a3b8', label: 'Secondary and tertiary roads', kind: 'line' },
    ],
  },
  { id: 'basins', label: 'Water management basins', group: 'Hydrography', source: 'Yapiyev et al. 2025, CC BY 4.0', legend: [{ color: '#7d6b4f', label: 'The 8 water management basins', kind: 'line' }] },
  { id: 'regions', label: 'Regions', group: 'Context', source: 'geoBoundaries ADM1', legend: [{ color: '#6b7c85', label: 'Regions and cities of republican significance', kind: 'line' }] },

  { id: 'flood100', label: '100-year flood zone', group: 'Floods', source: 'Copernicus EMS GloFAS', legend: [{ color: '#1f3a93', label: 'Flood depth in a 100-year flood (GloFAS)' }] },
  { id: 'glofasAlerts', label: 'Flood levels', group: 'Floods', source: 'Open-Meteo Flood API', legend: [{ color: '#c98a12', label: 'Watch: high flow expected', kind: 'dot' }, { color: '#b5401c', label: 'Warning: very high flow expected', kind: 'dot' }, { color: '#4f8a3b', label: 'Normal', kind: 'dot' }] },
  { id: 'pastFloods', label: 'Past floods', group: 'Floods', source: 'Six events compiled for this atlas', legend: [{ color: '#d86a4a', label: 'Past large floods (six events)', kind: 'dot' }] },
  { id: 'surfaceWater', label: 'Water 1984–2021', group: 'Floods', source: 'JRC Global Surface Water', legend: [{ color: '#0b4fd6', label: 'Surface water seen in satellite record (JRC)' }] },

  { id: 'aquifers', label: 'Aquifers (IGRAC)', group: 'Groundwater', source: 'IGRAC GGIS WMS', needs: ENV.igracLayer ? undefined : 'NEXT_PUBLIC_IGRAC_LAYER', legend: [{ color: '#8e5a2b', label: 'IGRAC aquifer layer' }] },
  { id: 'whymap', label: 'Groundwater (WHYMAP)', group: 'Groundwater', source: 'BGR WHYMAP WMS', needs: ENV.whymapLayer ? undefined : 'NEXT_PUBLIC_WHYMAP_LAYER', legend: [{ color: '#3c8d7a', label: 'WHYMAP groundwater systems' }] },
  { id: 'waterStress', label: 'Water use by basin', group: 'Hydrography', source: 'Government water concept 2023–2029', legend: USE_STEPS.map((u) => ({ color: u.color, label: u.label })) },

  { id: 'rainYesterday', label: 'Rain and snow yesterday', group: 'Weather', source: 'Open-Meteo', legend: [{ color: '#3a7bd5', label: 'Rain and snow yesterday (mm)', kind: 'dot' }] },
  { id: 'rain3day', label: 'Rain and snow, next 3 days', group: 'Weather', source: 'Open-Meteo', legend: [{ color: '#7a4fd1', label: 'Rain and snow forecast, next 3 days (mm)', kind: 'dot' }] },
  { id: 'nasa', label: 'Satellite yesterday', group: 'Weather', source: 'NASA GIBS (VIIRS)', legend: [{ color: '#556b4a', label: 'NASA true-colour image, yesterday' }] },
];

export const LAYER_GROUPS: LayerDef['group'][] = ['Hydrography', 'Floods', 'Groundwater', 'Weather', 'Context'];
export const DEFAULT_LAYERS: LayerId[] = ['regions', 'rivers', 'lakes'];
