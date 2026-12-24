'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl, { type GeoJSONSource, type Map as MLMap } from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import { getInitialMapStyle, nasaTiles, type BasemapId } from '@/lib/basemaps';
import { ENV, wmsTiles, type LayerId } from '@/lib/layers';
import { PAST_FLOODS } from '@/lib/floods';
import { placeProps, placesToGeoJSON, TYPE_META, REGION_BOUNDS, BASIN_BOUNDS, REGION_SHAPE_NAMES, PLACES, nameOf } from '@/lib/places';
import { USE_STEPS } from '@/lib/basinWater';
import { formatNumber, tr } from '@/lib/i18n';
import { featureName, lakeCredit, otherNames, riverCredit, ROAD_CLASS, ROAD_ONEWAY, ROAD_SURFACE } from '@/lib/popupText';
import type { MapViewState } from '@/lib/urlState';
import { ALERT_LABEL, EMPTY_FC, type AlertLevel, type FC, type FloodPoint, type Lang, type Place, type WeatherPoint } from '@/lib/types';

export interface GeoBundle {
  regions: FC;
  rivers: FC;
  lakes: FC;
  canals?: FC;
  border?: FC;
  labels?: FC;
  mask?: FC;
  basins?: FC;
}

interface Props {
  visible: boolean;
  basemap: BasemapId;
  dark?: boolean;
  layers: Set<LayerId>;
  places: Place[];
  lang: Lang;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  region?: string;
  basin?: string;
  geo: GeoBundle;
  weather: WeatherPoint[] | null;
  flood: FloodPoint[] | null;
  onNotice: (msg: string) => void;
  /** View from a shared link; wins over the default framing when the map first loads. */
  initialView?: MapViewState | null;
  /** Called after the person moves the map (not for the automatic first framing). */
  onViewChange?: (view: MapViewState) => void;
  /** "Near me": the person's position plus the point to frame with it. `at` changes on each locate. */
  userLocation?: { lat: number; lon: number; accuracy: number; nearest: { lat: number; lon: number } | null; at: number } | null;
}

/** which map layers belong to each toggle */
const LAYER_MAP: Record<LayerId, string[]> = {
  regions: ['regions-line'],
  rivers: ['rivers-line', 'hydrorivers-line', 'hydrorivers-trace', 'hydrorivers-hit'],
  lakes: ['lakes-fill', 'lakes-line'],
  canals: ['canals-casing', 'canals-line'],
  roads: ['roads-casing', 'roads-primary', 'roads-secondary', 'roads-tertiary', 'roads-trunk', 'roads-expressway', 'roads-hit'],
  hydrorivers: ['hydrorivers-line'],
  hydrolakes: ['lakes-fill', 'lakes-line'],
  basins: ['basins-fill', 'basins-line'],
  surfaceWater: ['gsw'],
  flood100: ['flood100'],
  glofasAlerts: ['alerts-halo', 'alerts-circle'],
  pastFloods: ['floods-circle'],
  aquifers: ['aquifers'],
  whymap: ['whymap'],
  waterStress: ['stress-fill'],
  rainYesterday: ['rain-y'],
  rain3day: ['rain-3d'],
  nasa: ['nasa'],
};
const SOURCE_TO_LAYER: Record<string, { id: LayerId; label: string }> = {
  gsw: { id: 'surfaceWater', label: 'JRC Global Surface Water' },
  flood100: { id: 'flood100', label: 'GloFAS 100-year flood hazard' },
  aquifers: { id: 'aquifers', label: 'IGRAC aquifers' },
  whymap: { id: 'whymap', label: 'WHYMAP groundwater' },
  nasa: { id: 'nasa', label: 'NASA GIBS imagery' },
  hydrorivers: { id: 'rivers', label: 'River network' },
  hydrolakes: { id: 'lakes', label: 'Lakes' },
  'osm-roads': { id: 'roads', label: 'OpenStreetMap roads' },
  hydrobasins: { id: 'basins', label: 'Basins' },
};
const ROAD_INTERACTIVE = ['roads-hit', 'roads-expressway', 'roads-trunk', 'roads-primary', 'roads-secondary', 'roads-tertiary'];
const INTERACTIVE = ['places-circle', 'alerts-circle', 'floods-circle', 'rain-y', 'rain-3d', 'basins-fill', 'stress-fill', 'regions-hit', 'lakes-fill', 'rivers-line', 'hydrorivers-line', 'hydrorivers-hit', ...ROAD_INTERACTIVE];
const TYPE_ZOOM: Record<string, number> = { dam: 9, lake: 7, river: 7, canal: 8, glacier: 11, ramsar: 8, gauge: 8, basinhq: 8 };
const TYPE_COLORS = Object.entries(TYPE_META).flatMap(([k, v]) => [k, v.color]);
type RiverTrace = { direction: 'upstream' | 'downstream'; mainRiver: number; reachId: number };

let protocolReady = false;

function el(tag: string, text?: string, cls?: string): HTMLElement {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function row(root: HTMLElement, k: string, v: string | number | undefined) {
  if (v === undefined || v === '' || v === 0) return;
  const r = el('div', undefined, 'popup-row');
  r.append(el('span', k), el('b', String(v)));
  root.append(r);
}

function popupEl(
  lang: Lang,
  layer: string,
  p: Record<string, any>,
  onTrace: (direction: RiverTrace['direction']) => void,
): HTMLElement {
  const root = el('div', undefined, 'popup');
  if (layer === 'places-circle') {
    root.append(el('strong', p.name));
    if (p.alt) root.append(el('div', p.alt, 'popup-alt'));
    root.append(el('div', `${tr(lang, p.typeLabel)} · ${tr(lang, p.region)}`, 'popup-sub'));
    row(root, tr(lang, 'Size'), p.size);
    row(root, tr(lang, 'Basin'), tr(lang, p.basin));
    row(root, tr(lang, 'Year'), p.year);
    row(root, tr(lang, 'Verification'), p.verification + (p.approx ? ` (${tr(lang, 'location approximate')})` : ''));
    root.append(el('div', `${tr(lang, 'Source:')} ${p.source}`, 'popup-src'));
  } else if (layer === 'floods-circle') {
    root.append(el('strong', tr(lang, p.name)));
    root.append(el('div', `${p.year} · ${tr(lang, p.region)}`, 'popup-sub'));
    root.append(el('p', tr(lang, p.note)));
    root.append(el('div', tr(lang, 'Written up for this atlas from public reporting.'), 'popup-src'));
  } else if (layer === 'alerts-circle') {
    const place = PLACES.find((item) => item.id === p.id);
    root.append(el('strong', place ? nameOf(place, lang) : p.name));
    root.append(el('div', `${tr(lang, 'River flow:')} ${tr(lang, ALERT_LABEL[p.level as AlertLevel] ?? 'No data').toLowerCase()}`, 'popup-sub'));
    row(root, tr(lang, 'Flow now'), p.now != null && p.now !== 'null' ? `${formatNumber(Number(p.now), lang, { maximumFractionDigits: 0 })} ${tr(lang, 'm³/s')}` : undefined);
    row(root, tr(lang, '7-day peak'), p.peak != null && p.peak !== 'null' ? `${formatNumber(Number(p.peak), lang, { maximumFractionDigits: 0 })} ${tr(lang, 'm³/s')}` : undefined);
    row(root, tr(lang, 'Watch from'), p.watchAt != null && p.watchAt !== 'null' ? `${formatNumber(Number(p.watchAt), lang)} ${tr(lang, 'm³/s')}` : undefined);
    row(root, tr(lang, 'Peak vs last week'), p.ratio != null && p.ratio !== 'null' ? `×${formatNumber(Number(p.ratio), lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : undefined);
    root.append(el('div', tr(lang, 'Modelled flow from the Open-Meteo Flood API (GloFAS). Not an official warning.'), 'popup-src'));
  } else if (layer === 'rain-y' || layer === 'rain-3d') {
    root.append(el('strong', tr(lang, p.name)));
    const mm = (v: unknown) => (v == null || v === 'null' ? tr(lang, 'No data') : `${formatNumber(Number(v), lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${tr(lang, 'mm')}`);
    row(root, tr(lang, 'Rain and snow yesterday'), mm(p.y));
    row(root, tr(lang, 'Rain and snow, next 3 days'), mm(p.f3));
    row(root, tr(lang, 'Max temperature today'), p.tmax != null && p.tmax !== 'null' ? `${formatNumber(Number(p.tmax), lang, { maximumFractionDigits: 0 })} °C` : undefined);
  } else if (layer === 'basins-fill' || layer === 'stress-fill') {
    const km3 = (v: unknown) => `${formatNumber(Number(v), lang, { maximumFractionDigits: 1 })} ${tr(lang, 'km³')}`;
    root.append(el('strong', (lang === 'kk' ? p.name_kk : lang === 'ru' ? p.name_ru : p.name) || p.name));
    row(root, tr(lang, 'River water a year'), p.total != null ? km3(p.total) : undefined);
    row(root, tr(lang, 'From abroad'), p.abroad != null ? km3(p.abroad) : undefined);
    row(root, tr(lang, 'Share used'), p.useShare != null ? `${formatNumber(Number(p.useShare), lang)}%` : undefined);
    root.append(el('div', tr(lang, 'Outline: Yapiyev et al. 2025 (CC BY 4.0), simplified. Management basins mostly follow watersheds, but some edges follow region borders. Water figures: government water concept 2023–2029.'), 'popup-src'));
  } else if (layer === 'lakes-fill') {
    root.append(el('strong', featureName(p, lang) ?? tr(lang, 'Unnamed lake')));
    if (otherNames(p, lang)) root.append(el('div', otherNames(p, lang), 'popup-alt'));
    if (p.basin) row(root, tr(lang, 'Basin'), tr(lang, p.basin));
    row(root, tr(lang, 'Area'), p.Lake_area != null ? `${formatNumber(Number(p.Lake_area), lang)} ${tr(lang, 'km²')}` : undefined);
    row(root, tr(lang, 'Average depth'), p.Depth_avg != null ? `${formatNumber(Number(p.Depth_avg), lang)} ${tr(lang, 'm')}` : undefined);
    row(root, tr(lang, 'Volume'), p.Vol_total != null ? `${formatNumber(Number(p.Vol_total), lang)} ${tr(lang, 'km³')}` : undefined);
    row(root, tr(lang, 'Shoreline'), p.Shore_len != null ? `${formatNumber(Number(p.Shore_len), lang)} ${tr(lang, 'km')}` : undefined);
    row(root, tr(lang, 'Elevation'), p.Elevation != null ? `${formatNumber(Number(p.Elevation), lang)} ${tr(lang, 'm')}` : undefined);
    row(root, tr(lang, 'HydroLAKES ID'), p.Hylak_id);
    root.append(el('div', `${tr(lang, 'Source:')} ${tr(lang, lakeCredit(p))}`, 'popup-src'));
  } else if (layer === 'hydrorivers-line' || layer === 'hydrorivers-trace' || layer === 'hydrorivers-hit' || layer === 'rivers-line') {
    root.append(el('strong', featureName(p, lang) ?? tr(lang, 'River network reach')));
    if (otherNames(p, lang)) root.append(el('div', otherNames(p, lang), 'popup-alt'));
    if (p.basin) row(root, tr(lang, 'Basin'), tr(lang, p.basin));
    row(root, tr(lang, 'Reach length'), p.LENGTH_KM != null ? `${formatNumber(Number(p.LENGTH_KM), lang)} ${tr(lang, 'km')}` : undefined);
    row(root, tr(lang, 'River order'), p.ORD_STRA);
    row(root, tr(lang, 'Average flow'), p.DIS_AV_CMS != null ? `${formatNumber(Number(p.DIS_AV_CMS), lang)} ${tr(lang, 'm³/s')}` : undefined);
    row(root, tr(lang, 'Upstream area'), p.UPLAND_SKM != null ? `${formatNumber(Number(p.UPLAND_SKM), lang)} ${tr(lang, 'km²')}` : undefined);
    row(root, tr(lang, 'Distance to outlet'), p.DIST_DN_KM != null ? `${formatNumber(Number(p.DIST_DN_KM), lang)} ${tr(lang, 'km')}` : undefined);
    row(root, tr(lang, 'HydroRIVERS ID'), p.HYRIV_ID);
    if (Number.isFinite(Number(p.MAIN_RIV)) && Number.isFinite(Number(p.DIST_DN_KM))) {
      const actions = el('div', undefined, 'popup-actions');
      const upstream = el('button', tr(lang, 'Trace upstream network')) as HTMLButtonElement;
      upstream.type = 'button';
      upstream.addEventListener('click', () => onTrace('upstream'));
      const downstream = el('button', tr(lang, 'Trace downstream')) as HTMLButtonElement;
      downstream.type = 'button';
      downstream.addEventListener('click', () => onTrace('downstream'));
      actions.append(upstream, downstream);
      root.append(actions);
    } else if (layer === 'rivers-line' && ENV.hydroRivers) {
      root.append(el('div', tr(lang, 'Zoom in and select a detailed river reach to trace its network.'), 'popup-src'));
    }
    root.append(el('div', `${tr(lang, 'Source:')} ${tr(lang, riverCredit(p))}`, 'popup-src'));
  } else if (ROAD_INTERACTIVE.includes(layer)) {
    root.append(el('strong', p.name || p.ref || tr(lang, 'Unnamed road')));
    if (p.name && p.ref) root.append(el('div', tr(lang, 'Route {ref}').replace('{ref}', p.ref), 'popup-sub'));
    row(root, tr(lang, 'Road class'), tr(lang, ROAD_CLASS[p.class] ?? p.class ?? ''));
    row(root, tr(lang, 'Surface'), tr(lang, ROAD_SURFACE[p.surface] ?? p.surface ?? ''));
    row(root, tr(lang, 'One way'), tr(lang, ROAD_ONEWAY[p.oneway] ?? p.oneway ?? ''));
    row(root, tr(lang, 'OSM way ID'), p.osm_id);
    root.append(el('div', 'OpenStreetMap · Geofabrik Kazakhstan', 'popup-src'));
  } else if (layer === 'regions-hit') {
    root.append(el('strong', p.name ? tr(lang, p.name) : tr(lang, 'Region')));
    root.append(el('div', tr(lang, 'Region border from geoBoundaries, before the 2022 changes. Abai, Jetisu, Ulytau and Shymkent are shown inside their former regions.'), 'popup-src'));
  } else {
    root.append(el('strong', p.name || tr(lang, 'Map feature')));
    root.append(el('div', tr(lang, 'Select a mapped feature to inspect its available attributes.'), 'popup-src'));
  }
  return root;
}

function weatherFC(w: WeatherPoint[] | null): FC {
  if (!w) return EMPTY_FC;
  return {
    type: 'FeatureCollection',
    features: w.filter((x) => x.yesterday != null && x.next3 != null).map((x) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [x.lon, x.lat] },
      properties: { name: x.name, y: x.yesterday, f3: x.next3, tmax: x.tmax },
    })),
  };
}
function alertFC(f: FloodPoint[] | null, lang: Lang): FC {
  if (!f) return EMPTY_FC;
  return {
    type: 'FeatureCollection',
    features: f.map((x) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [x.lon, x.lat] },
      properties: { id: x.id, name: PLACES.find((place) => place.id === x.id) ? nameOf(PLACES.find((place) => place.id === x.id)!, lang) : x.name, level: x.level, now: x.now, peak: x.peak, ratio: x.ratio, watchAt: x.watchAt },
    })),
  };
}

export default function MapView(props: Props) {
  const [riverTrace, setRiverTrace] = useState<RiverTrace | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const P = useRef(props);
  P.current = props;
  const applied = useRef<Record<string, unknown>>({});
  const popup = useRef<maplibregl.Popup | null>(null);
  const warned = useRef<Set<string>>(new Set());
  const currentBase = useRef<BasemapId>(props.basemap);
  const ready = useRef(false);

  /** add sources/layers that are missing, then push current data + visibility */
  const sync = useRef(() => {});
  sync.current = () => {
    const map = mapRef.current;
    if (!map || !ready.current) return;
    const p = P.current;
    const isDark = !!p.dark;
    const isImagery = ['satellite', 'nasa', 'terrain'].includes(p.basemap);
    const outline = p.basemap === 'outline';

    const addSource = (id: string, spec: any) => {
      if (!map.getSource(id)) map.addSource(id, spec);
    };
    const addLayer = (spec: any) => {
      if (!map.getLayer(spec.id)) map.addLayer({ ...spec, layout: { visibility: 'none', ...(spec.layout ?? {}) } });
    };
    const geo = (id: string, data: FC, attribution?: string) => {
      addSource(id, { type: 'geojson', data, ...(attribution ? { attribution } : {}) });
      if (applied.current[id] !== data) {
        (map.getSource(id) as GeoJSONSource).setData(data as any);
        applied.current[id] = data;
      }
    };

    // --- raster overlays (bottom) ---
    addSource('nasa', { type: 'raster', tiles: [nasaTiles()], tileSize: 256, maxzoom: 9, attribution: 'NASA GIBS' });
    addLayer({ id: 'nasa', type: 'raster', source: 'nasa', paint: { 'raster-opacity': 0.95 } });
    addSource('gsw', { type: 'raster', tiles: ['https://storage.googleapis.com/global-surface-water/tiles2021/occurrence/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 13, attribution: 'JRC Global Surface Water' });
    addLayer({ id: 'gsw', type: 'raster', source: 'gsw', paint: { 'raster-opacity': 0.85 } });
    addSource('flood100', { type: 'raster', tiles: [wmsTiles(ENV.glofasWms, ENV.glofasLayer)], tileSize: 256, attribution: 'Copernicus EMS GloFAS' });
    addLayer({ id: 'flood100', type: 'raster', source: 'flood100', paint: { 'raster-opacity': 0.75 } });
    if (ENV.igracLayer) {
      addSource('aquifers', { type: 'raster', tiles: [wmsTiles(ENV.igracWms, ENV.igracLayer)], tileSize: 256, attribution: 'IGRAC GGIS' });
      addLayer({ id: 'aquifers', type: 'raster', source: 'aquifers', paint: { 'raster-opacity': 0.7 } });
    }
    if (ENV.whymapLayer) {
      addSource('whymap', { type: 'raster', tiles: [wmsTiles(ENV.whymapWms, ENV.whymapLayer)], tileSize: 256, attribution: 'BGR / WHYMAP' });
      addLayer({ id: 'whymap', type: 'raster', source: 'whymap', paint: { 'raster-opacity': 0.7 } });
    }

    // --- regions: outline-mode fill ---
    geo('regions', p.geo.regions);
    addLayer({ id: 'regions-base', type: 'fill', source: 'regions', paint: { 'fill-color': '#ffffff', 'fill-opacity': 1 } });

    const toPmtilesUrl = (path: string) => {
      if (!path) return '';
      if (path.startsWith('http://') || path.startsWith('https://')) return `pmtiles://${path}`;
      if (typeof window !== 'undefined') {
        const base = window.location.origin;
        const clean = path.startsWith('/') ? path : `/${path}`;
        return `pmtiles://${base}${clean}`;
      }
      return `pmtiles://${path}`;
    };

    // Detailed HydroSHEDS vector tiles complement the smaller, curated
    // national GeoJSON. Add them below the exterior mask so water features
    // outside Kazakhstan stay subdued in every basemap mode.
    const hydroRiversUrl = toPmtilesUrl(ENV.hydroRivers);
    if (hydroRiversUrl) {
      addSource('hydrorivers', { type: 'vector', url: hydroRiversUrl, attribution: 'HydroRIVERS / HydroSHEDS' });
      addLayer({
        id: 'hydrorivers-line',
        type: 'line',
        source: 'hydrorivers',
        'source-layer': 'hydrorivers',
        minzoom: 3,
        paint: {
          'line-color': isImagery ? '#38bdf8' : '#1d5fa6',
          'line-width': [
            'interpolate', ['linear'], ['zoom'],
            3, ['interpolate', ['linear'], ['to-number', ['get', 'ORD_STRA']], 1, 0.35, 8, 0.95],
            5, ['interpolate', ['linear'], ['to-number', ['get', 'ORD_STRA']], 1, 0.65, 8, 1.5],
            9, ['interpolate', ['linear'], ['to-number', ['get', 'ORD_STRA']], 1, 1.0, 8, 2.4],
          ],
          'line-opacity': isImagery ? 0.92 : 0.85,
        },
      });
      addLayer({
        id: 'hydrorivers-trace',
        type: 'line',
        source: 'hydrorivers',
        'source-layer': 'hydrorivers',
        minzoom: 3,
        filter: ['==', ['get', 'HYRIV_ID'], -1],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#f2b705',
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 2.5, 6, 4, 10, 6],
          'line-opacity': 0.98,
        },
      });
      addLayer({
        id: 'hydrorivers-hit',
        type: 'line',
        source: 'hydrorivers',
        'source-layer': 'hydrorivers',
        minzoom: 3,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#ffffff',
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 7, 7, 10, 12, 13],
          'line-opacity': 0.01,
        },
      });
    }

    const hydroLakesUrl = toPmtilesUrl(ENV.hydroLakes);
    if (hydroLakesUrl) {
      addSource('hydrolakes', { type: 'vector', url: hydroLakesUrl, attribution: 'HydroLAKES / HydroSHEDS' });
      addLayer({
        id: 'lakes-fill',
        type: 'fill',
        source: 'hydrolakes',
        'source-layer': 'hydrolakes',
        minzoom: 3,
        paint: { 'fill-color': isImagery ? '#38bdf8' : '#7fb9e0', 'fill-opacity': isImagery ? 0.82 : 0.88 },
      });
      addLayer({
        id: 'lakes-line',
        type: 'line',
        source: 'hydrolakes',
        'source-layer': 'hydrolakes',
        minzoom: 3,
        paint: { 'line-color': isImagery ? '#0284c7' : '#5aa2cf', 'line-width': 0.8 },
      });
    }

    // The detailed OSM road network is bundled as local PMTiles so the
    // overlay works without external vector-tile hosts.
    const roadsUrl = toPmtilesUrl(ENV.roads);
    if (roadsUrl) {
      addSource('osm-roads', {
        type: 'vector',
        url: roadsUrl,
        attribution: '© OpenStreetMap contributors',
      });
      addLayer({
        id: 'roads-casing',
        type: 'line',
        source: 'osm-roads',
        'source-layer': 'roads',
        minzoom: 3,
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#020617' : 'rgba(255, 255, 255, 0.9)',
          'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.8, 7, 4.2, 10, 6],
          'line-opacity': 0.8,
        },
      });
    }
    const roadLayer = (
      id: string,
      roadClass: string,
      color: string,
      width: any,
      opacity = 0.95,
    ) => addLayer({
      id,
      type: 'line',
      source: 'osm-roads',
      'source-layer': 'roads',
      minzoom: 3,
      filter: ['==', ['get', 'class'], roadClass],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': color,
        'line-width': width,
        'line-opacity': opacity,
      },
    });
    roadLayer('roads-expressway', 'motorway', isDark ? '#fb923c' : '#ea580c', ['interpolate', ['linear'], ['zoom'], 4, 1.6, 7, 2.8, 10, 4.5]);
    roadLayer('roads-trunk', 'trunk', isDark ? '#facc15' : '#ca8a04', ['interpolate', ['linear'], ['zoom'], 4, 1.4, 7, 2.5, 10, 4]);
    roadLayer('roads-primary', 'primary', isDark ? '#cbd5e1' : '#475569', ['interpolate', ['linear'], ['zoom'], 4, 1.2, 7, 2.1, 10, 3.5]);
    roadLayer('roads-secondary', 'secondary', isDark ? '#94a3b8' : '#64748b', ['interpolate', ['linear'], ['zoom'], 5, 1, 8, 1.8, 11, 3], 0.88);
    roadLayer('roads-tertiary', 'tertiary', isDark ? '#64748b' : '#94a3b8', ['interpolate', ['linear'], ['zoom'], 7, 0.8, 10, 1.6, 13, 2.6], 0.8);
    addLayer({
      id: 'roads-hit',
      type: 'line',
      source: 'osm-roads',
      'source-layer': 'roads',
      minzoom: 3,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 8, 8, 12, 12, 15], 'line-opacity': 0.01 },
    });

    // --- EXTERIOR MASK (Subdues/darkens the whole world outside Kazakhstan, matching Nigeria Atlas) ---
    if (p.geo.mask) {
      geo('mask', p.geo.mask);
      addLayer({
        id: 'mask-fill',
        type: 'fill',
        source: 'mask',
        paint: {
          'fill-color': isImagery ? '#080e18' : outline ? '#cbd5e1' : '#14202b',
          'fill-opacity': isImagery ? 0.76 : outline ? 1 : 0.70,
        },
      });
    }

    // --- basins: 8 Official Water-Management Basins of Kazakhstan ---
    if (p.geo.basins) {
      geo('basins', p.geo.basins);
      addLayer({
        id: 'stress-fill', type: 'fill', source: 'basins',
        paint: {
          'fill-opacity': 0.7,
          'fill-color': ['step', ['coalesce', ['get', 'useShare'], 0], USE_STEPS[0].color, ...USE_STEPS.slice(1).flatMap((u, i) => [USE_STEPS[i].upTo, u.color])] as any,
        },
      });
      addLayer({
        id: 'basins-fill',
        type: 'fill',
        source: 'basins',
        paint: {
          'fill-color': '#7d6b4f',
          'fill-opacity': isImagery ? 0.16 : 0.12,
        },
      });
      addLayer({
        id: 'basins-line',
        type: 'line',
        source: 'basins',
        paint: {
          'line-color': '#7d6b4f',
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1.8, 7, 2.8],
        },
      });
      addLayer({
        id: 'basin-selected-fill',
        type: 'fill',
        source: 'basins',
        filter: ['==', ['get', 'name'], ''],
        paint: {
          'fill-color': '#7d6b4f',
          'fill-opacity': isDark ? 0.25 : 0.18,
        },
      });
      addLayer({
        id: 'basin-selected-line',
        type: 'line',
        source: 'basins',
        filter: ['==', ['get', 'name'], ''],
        paint: {
          'line-color': '#4d3f28',
          'line-width': 3.5,
        },
      });
    }

    // --- canals: Strategic inter-basin transfer canals of Kazakhstan ---
    if (p.geo.canals) {
      geo('canals', p.geo.canals, '© OpenStreetMap contributors');
      addLayer({
        id: 'canals-casing',
        type: 'line',
        source: 'canals',
        paint: {
          'line-color': isDark ? '#083344' : '#cffafe',
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 3.2, 7, 6.5],
          'line-opacity': 0.85,
        },
      });
      addLayer({
        id: 'canals-line',
        type: 'line',
        source: 'canals',
        paint: {
          'line-color': '#06b6d4',
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1.8, 7, 3.8],
          'line-dasharray': [4, 2],
          'line-opacity': 0.95,
        },
      });
    }

    // --- curated GeoJSON fallback when no HydroLAKES archive is configured ---
    if (!ENV.hydroLakes) {
      geo('lakes', p.geo.lakes);
      addLayer({
        id: 'lakes-fill',
        type: 'fill',
        source: 'lakes',
        paint: {
          'fill-color': isImagery ? '#38bdf8' : '#7fb9e0',
          'fill-opacity': isImagery ? 0.82 : 0.88,
        },
      });
      addLayer({
        id: 'lakes-line',
        type: 'line',
        source: 'lakes',
        paint: {
          'line-color': isImagery ? '#0284c7' : '#5aa2cf',
          'line-width': 0.8,
        },
      });
    }

    // --- rivers: Rich, connected network strictly within Kazakhstan ---
    geo('rivers', p.geo.rivers, '© OpenStreetMap contributors');
    addLayer({
      id: 'rivers-line',
      type: 'line',
      source: 'rivers',
      paint: {
        'line-color': isImagery ? '#38bdf8' : '#1d5fa6',
        'line-width': [
          'interpolate', ['linear'], ['zoom'],
          3, ['interpolate', ['linear'], ['coalesce', ['to-number', ['get', 'stra']], 4], 1, 0.35, 8, 0.95],
          5, ['interpolate', ['linear'], ['coalesce', ['to-number', ['get', 'stra']], 4], 1, 0.65, 8, 1.5],
          9, ['interpolate', ['linear'], ['coalesce', ['to-number', ['get', 'stra']], 4], 1, 1.0, 8, 2.4],
        ] as any,
        'line-opacity': isImagery ? 0.92 : 0.85,
      },
    });

    // Regional internal borders
    // National border drawn like a printed survey map: a firm ink line on a paper halo.
    const casingWidth = ['interpolate', ['linear'], ['zoom'], 3, 5, 6, 7, 10, 10];
    const lineWidth = ['interpolate', ['linear'], ['zoom'], 3, 1.8, 6, 2.4, 10, 3.2];
    const casingColor = isImagery || isDark ? 'rgba(10, 18, 26, 0.85)' : 'rgba(251, 249, 244, 0.95)';
    const borderColor = isImagery || isDark ? '#e8e4da' : '#14202b';

    addLayer({
      id: 'regions-line',
      type: 'line',
      source: 'regions',
      paint: {
        'line-color': isImagery ? 'rgba(255, 255, 255, 0.85)' : outline ? '#c4c9cc' : '#7c8388',
        'line-dasharray': [4, 2],
        'line-width': isImagery ? ['interpolate', ['linear'], ['zoom'], 3, 1.5, 7, 2.4] : ['interpolate', ['linear'], ['zoom'], 3, 1.0, 8, 2.0],
      },
    });
    addLayer({
      id: 'region-selected-fill',
      type: 'fill',
      source: 'regions',
      filter: ['==', ['get', 'name'], ''],
      paint: {
        'fill-color': isDark ? '#38bdf8' : '#0284c7',
        'fill-opacity': isDark ? 0.22 : 0.16,
      },
    });
    addLayer({
      id: 'region-selected-line',
      type: 'line',
      source: 'regions',
      filter: ['==', ['get', 'name'], ''],
      paint: {
        'line-color': isDark ? '#38bdf8' : '#0284c7',
        'line-width': 3,
        'line-dasharray': [3, 1],
      },
    });

    // --- NATIONAL BORDER (extra thick, bold, prominent across Satellite, Terrain, NASA daily) ---
    // Placed above hydrography layers so border is never clipped by lakes or rivers
    const borderData = p.geo.border?.features?.length ? p.geo.border : p.geo.regions;
    geo('border', borderData);
    addLayer({
      id: 'border-glow',
      type: 'line',
      source: 'border',
      paint: {
        'line-color': '#000000',
        'line-width': ['interpolate', ['linear'], ['zoom'], 3, 8, 10, 16],
        'line-blur': 6,
        'line-opacity': 0.12,
      },
      layout: { 'line-cap': 'round', 'line-join': 'round' },
    });
    addLayer({
      id: 'border-casing',
      type: 'line',
      source: 'border',
      paint: {
        'line-color': casingColor,
        'line-width': casingWidth as any,
        'line-opacity': 0.95,
      },
      layout: { 'line-cap': 'round', 'line-join': 'round' },
    });
    addLayer({
      id: 'border-line',
      type: 'line',
      source: 'border',
      paint: {
        'line-color': borderColor,
        'line-width': lineWidth as any,
        'line-opacity': 1,
      },
      layout: { 'line-cap': 'round', 'line-join': 'round' },
    });

    if (p.geo.labels) {
      geo('labels', p.geo.labels);
      addLayer({
        id: 'region-labels',
        type: 'symbol',
        source: 'labels',
        layout: {
          'text-field': ['coalesce', ['get', `name_${p.lang}`], ['get', 'name']],
          'text-font': ['Open Sans Bold', 'Noto Sans Bold', 'Open Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 3, 9, 6, 12, 9, 15],
          'text-letter-spacing': 0.08,
          'text-transform': 'uppercase',
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': isImagery ? '#ffffff' : '#14202b',
          'text-halo-color': isImagery ? 'rgba(0, 0, 0, 0.95)' : '#ffffff',
          'text-halo-width': isImagery ? 2.5 : 2.0,
        },
      });
    }

    // --- point layers ---
    geo('floods', PAST_FLOODS);
    addLayer({ id: 'floods-circle', type: 'circle', source: 'floods', paint: { 'circle-color': '#d86a4a', 'circle-opacity': 0.55, 'circle-radius': ['get', 'r'], 'circle-stroke-color': '#a8432a', 'circle-stroke-width': 1.5 } });
    geo('alerts', alertFC(p.flood, p.lang));
    addLayer({ id: 'alerts-halo', type: 'circle', source: 'alerts', paint: { 'circle-radius': 14, 'circle-opacity': 0.25, 'circle-color': ['match', ['get', 'level'], 'warning', '#b5401c', 'watch', '#c98a12', 'nodata', '#9aa5ab', '#4f8a3b'] } });
    addLayer({ id: 'alerts-circle', type: 'circle', source: 'alerts', paint: { 'circle-radius': 7, 'circle-color': ['match', ['get', 'level'], 'warning', '#b5401c', 'watch', '#c98a12', 'nodata', '#9aa5ab', '#4f8a3b'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
    geo('rain', weatherFC(p.weather));
    addLayer({ id: 'rain-y', type: 'circle', source: 'rain', paint: { 'circle-color': '#3a7bd5', 'circle-opacity': 0.55, 'circle-stroke-color': '#1d4f9c', 'circle-stroke-width': 1, 'circle-radius': ['interpolate', ['linear'], ['get', 'y'], 0, 3, 5, 10, 25, 22] } });
    addLayer({ id: 'rain-3d', type: 'circle', source: 'rain', paint: { 'circle-color': '#7a4fd1', 'circle-opacity': 0.5, 'circle-stroke-color': '#4d2a9c', 'circle-stroke-width': 1, 'circle-radius': ['interpolate', ['linear'], ['get', 'f3'], 0, 3, 10, 11, 40, 24] } });

    geo('places', placesToGeoJSON(p.places, p.lang));
    addLayer({
      id: 'places-circle', type: 'circle', source: 'places',
      paint: {
        'circle-color': ['match', ['get', 'type'], ...TYPE_COLORS, '#888'] as any,
        'circle-radius': ['get', 'r'],
        'circle-opacity': ['case', ['==', ['get', 'approx'], 1], 0.5, 0.9],
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.5,
      },
    });
    addLayer({ id: 'places-selected', type: 'circle', source: 'places', filter: ['==', ['get', 'id'], ''], paint: { 'circle-radius': 17, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#c98a12', 'circle-stroke-width': 3 } });

    // Click hit target for regions
    addLayer({ id: 'regions-hit', type: 'fill', source: 'regions', paint: { 'fill-opacity': 0 } });

    // --- visibility & basemap dynamic styling ---
    // A rendered layer can be shared by a visible toggle and a legacy alias
    // (for example, `rivers` and `hydrorivers`). Combine those toggles before
    // setting visibility so an inactive alias cannot turn an active layer off.
    const visibilityByLayer = new Map<string, boolean>();
    (Object.keys(LAYER_MAP) as LayerId[]).forEach((id) => {
      LAYER_MAP[id].forEach((layerId) => {
        visibilityByLayer.set(layerId, (visibilityByLayer.get(layerId) ?? false) || p.layers.has(id));
      });
    });
    visibilityByLayer.forEach((on, layerId) => {
      if (map.getLayer(layerId)) map.setLayoutProperty(layerId, 'visibility', on ? 'visible' : 'none');
    });

    // Background color
    if (map.getLayer('bg')) {
      map.setPaintProperty('bg', 'background-color', isDark ? '#0a121a' : '#e4ded1');
    }

    // Toggle basemap raster layers (Map mode switches to Esri World Dark Gray Canvas in dark mode - NO API key needed)
    const showMapDark = isDark && p.basemap === 'map';
    const showMapLight = !isDark && p.basemap === 'map';
    if (map.getLayer('base-osm')) map.setLayoutProperty('base-osm', 'visibility', showMapLight ? 'visible' : 'none');
    if (map.getLayer('base-esri-dark')) map.setLayoutProperty('base-esri-dark', 'visibility', showMapDark ? 'visible' : 'none');
    if (map.getLayer('base-satellite')) map.setLayoutProperty('base-satellite', 'visibility', p.basemap === 'satellite' ? 'visible' : 'none');
    if (map.getLayer('base-terrain')) map.setLayoutProperty('base-terrain', 'visibility', p.basemap === 'terrain' ? 'visible' : 'none');
    if (map.getLayer('base-nasa')) map.setLayoutProperty('base-nasa', 'visibility', p.basemap === 'nasa' ? 'visible' : 'none');

    // Outline mode fill: territory for Kazakhstan
    if (map.getLayer('regions-base')) {
      map.setLayoutProperty('regions-base', 'visibility', outline ? 'visible' : 'none');
      map.setPaintProperty('regions-base', 'fill-color', isDark ? '#141e2a' : '#fbf9f4');
    }

    // Exterior mask dynamic styling across basemaps and dark mode
    if (map.getLayer('mask-fill')) {
      const maskColor = isDark ? '#05090e' : isImagery ? '#080e18' : outline ? '#cbd5e1' : '#14202b';
      const maskOpacity = isDark ? 0.82 : isImagery ? 0.76 : outline ? 1 : 0.70;
      map.setPaintProperty('mask-fill', 'fill-color', maskColor);
      map.setPaintProperty('mask-fill', 'fill-opacity', maskOpacity);
    }

    // Rivers line color & opacity (glows luminous cyan in dark mode for maximum contrast)
    if (map.getLayer('rivers-line')) {
      const riverColor = isDark || isImagery ? '#38bdf8' : '#1d5fa6';
      map.setPaintProperty('rivers-line', 'line-color', riverColor);
      map.setPaintProperty('rivers-line', 'line-opacity', isDark || isImagery ? 0.95 : 0.85);
    }
    if (map.getLayer('hydrorivers-line')) {
      map.setPaintProperty('hydrorivers-line', 'line-color', isDark || isImagery ? '#38bdf8' : '#1d5fa6');
      map.setPaintProperty('hydrorivers-line', 'line-opacity', isDark || isImagery ? 0.95 : 0.85);
    }

    // Keep the OSM road overlay legible after basemap and theme changes.
    const roadColors: Record<string, string> = {
      'roads-casing': isDark ? '#020617' : 'rgba(255, 255, 255, 0.9)',
      'roads-expressway': isDark ? '#fb923c' : '#ea580c',
      'roads-trunk': isDark ? '#facc15' : '#ca8a04',
      'roads-primary': isDark ? '#cbd5e1' : '#475569',
      'roads-secondary': isDark ? '#94a3b8' : '#64748b',
      'roads-tertiary': isDark ? '#64748b' : '#94a3b8',
    };
    Object.entries(roadColors).forEach(([id, color]) => {
      if (map.getLayer(id)) map.setPaintProperty(id, 'line-color', color);
    });

    // Lakes fill & line
    if (map.getLayer('lakes-fill')) {
      const lakeColor = isDark ? '#0284c7' : isImagery ? '#38bdf8' : '#7fb9e0';
      map.setPaintProperty('lakes-fill', 'fill-color', lakeColor);
      map.setPaintProperty('lakes-fill', 'fill-opacity', isDark ? 0.85 : isImagery ? 0.82 : 0.88);
    }
    if (map.getLayer('lakes-line')) {
      map.setPaintProperty('lakes-line', 'line-color', isDark || isImagery ? '#38bdf8' : '#5aa2cf');
    }

    // National border outline: ALWAYS visible and extra thick across Satellite, Terrain, NASA daily
    if (map.getLayer('border-glow')) {
      map.setLayoutProperty('border-glow', 'visibility', isImagery || isDark ? 'visible' : 'none');
    }
    if (map.getLayer('border-casing')) {
      map.setLayoutProperty('border-casing', 'visibility', 'visible');
      map.setPaintProperty('border-casing', 'line-color', casingColor);
      map.setPaintProperty('border-casing', 'line-width', casingWidth);
    }
    if (map.getLayer('border-line')) {
      map.setLayoutProperty('border-line', 'visibility', 'visible');
      map.setPaintProperty('border-line', 'line-color', borderColor);
      map.setPaintProperty('border-line', 'line-width', lineWidth);
    }

    // Regional internal borders & labels: visible across all basemaps or when a region is selected
    const showRegions = p.layers.has('regions') || outline || isImagery || !!p.region;
    if (map.getLayer('regions-line')) {
      map.setLayoutProperty('regions-line', 'visibility', showRegions ? 'visible' : 'none');
      map.setPaintProperty(
        'regions-line',
        'line-color',
        isDark ? 'rgba(148, 163, 184, 0.45)' : isImagery ? 'rgba(255, 255, 255, 0.85)' : outline ? '#c4c9cc' : '#7c8388'
      );
      map.setPaintProperty(
        'regions-line',
        'line-width',
        isImagery || isDark ? ['interpolate', ['linear'], ['zoom'], 3, 1.2, 7, 2.2] : ['interpolate', ['linear'], ['zoom'], 3, 1.0, 8, 2.0]
      );
    }
    if (map.getLayer('region-labels')) {
      map.setLayoutProperty('region-labels', 'visibility', showRegions ? 'visible' : 'none');
      map.setPaintProperty('region-labels', 'text-color', isDark || isImagery ? '#ffffff' : '#14202b');
      map.setPaintProperty('region-labels', 'text-halo-color', isDark ? 'rgba(14, 22, 32, 0.95)' : isImagery ? 'rgba(0, 0, 0, 0.95)' : '#fbf9f4');
      map.setPaintProperty('region-labels', 'text-halo-width', isDark || isImagery ? 2.5 : 2.0);
    }

    // Selected region highlight filter & visibility
    if (map.getLayer('region-selected-fill') && map.getLayer('region-selected-line')) {
      if (p.region) {
        const matches = [p.region, `${p.region} Region`, ...(REGION_SHAPE_NAMES[p.region] || [])];
        const matchFilter: any = ['match', ['get', 'name'], matches, true, false];
        map.setFilter('region-selected-fill', matchFilter);
        map.setFilter('region-selected-line', matchFilter);
        map.setLayoutProperty('region-selected-fill', 'visibility', 'visible');
        map.setLayoutProperty('region-selected-line', 'visibility', 'visible');
      } else {
        map.setLayoutProperty('region-selected-fill', 'visibility', 'none');
        map.setLayoutProperty('region-selected-line', 'visibility', 'none');
      }
    }

    // Selected basin highlight filter & visibility
    if (map.getLayer('basin-selected-fill') && map.getLayer('basin-selected-line')) {
      if (p.basin) {
        const basinTarget = `${p.basin} Basin`;
        const matchFilter: any = ['==', ['get', 'name'], basinTarget];
        map.setFilter('basin-selected-fill', matchFilter);
        map.setFilter('basin-selected-line', matchFilter);
        map.setLayoutProperty('basin-selected-fill', 'visibility', 'visible');
        map.setLayoutProperty('basin-selected-line', 'visibility', 'visible');
      } else {
        map.setLayoutProperty('basin-selected-fill', 'visibility', 'none');
        map.setLayoutProperty('basin-selected-line', 'visibility', 'none');
      }
    }

    ['places-circle', 'places-selected'].forEach((l) => map.setLayoutProperty(l, 'visibility', 'visible'));
    if (map.getLayer('regions-hit')) {
      map.setLayoutProperty('regions-hit', 'visibility', p.layers.has('regions') ? 'visible' : 'none');
    }
    map.setFilter('places-selected', ['==', ['get', 'id'], p.selectedId ?? '']);
  };

  // ---- init once ----
  useEffect(() => {
    if (!box.current) return;
    if (!protocolReady) {
      maplibregl.addProtocol('pmtiles', new Protocol().tile);
      protocolReady = true;
    }
    const map = new maplibregl.Map({
      container: box.current,
      style: getInitialMapStyle(P.current.basemap),
      center: [67, 48],
      zoom: 3.9,
      minZoom: 2.5,
      maxZoom: 14,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');

    const onMapReady = () => {
      if (ready.current) return;
      ready.current = true;
      applied.current = {};
      sync.current();

      // First framing, in priority order: a view from a shared link, then a shared
      // place, then a region filter, then the whole country on small screens.
      const iv = P.current.initialView;
      const firstPlace = P.current.selectedId ? P.current.places.find((x) => x.id === P.current.selectedId) : undefined;
      if (iv) {
        map.jumpTo({ center: [iv.lon, iv.lat], zoom: iv.zoom });
      } else if (firstPlace) {
        map.jumpTo({ center: [firstPlace.lon, firstPlace.lat], zoom: TYPE_ZOOM[firstPlace.type] ?? 7 });
      } else if (!P.current.region && window.innerWidth <= 900) {
        map.fitBounds([[46.5, 40.5], [87.3, 55.5]], { padding: { top: 56, bottom: 16, left: 12, right: 12 }, duration: 0 });
      }
      // If initial region is present on map load, zoom to it
      if (!iv && !firstPlace && P.current.region && REGION_BOUNDS[P.current.region]) {
        const b = REGION_BOUNDS[P.current.region];
        const isCity = P.current.region.includes('city') || P.current.region === 'Astana' || P.current.region === 'Almaty';
        map.fitBounds([[b[0], b[1]], [b[2], b[3]]], {
          padding: { top: 60, bottom: 60, left: 60, right: 60 },
          duration: 800,
          maxZoom: isCity ? 11 : 8.5,
        });
      }
    };

    if (map.loaded() || map.isStyleLoaded()) {
      onMapReady();
    } else {
      map.on('load', onMapReady);
      map.on('styledata', () => {
        if (map.isStyleLoaded()) onMapReady();
      });
    }

    // Report the view only once the person has moved the map themselves, so a plain
    // visit keeps a clean URL. After that, every move (including fly-to) is reported.
    let userMoved = false;
    const markUser = (e: any) => { if (e?.originalEvent) userMoved = true; };
    map.on('movestart', markUser);
    map.on('zoomstart', markUser);
    map.on('moveend', (e: any) => {
      markUser(e);
      if (!userMoved) return;
      const c = map.getCenter();
      P.current.onViewChange?.({ lat: c.lat, lon: c.lng, zoom: map.getZoom() });
    });

    map.on('error', (e: any) => {
      const status = e?.error?.status;
      if (status === 404 || status === 204) return;
      const hit = e?.sourceId ? SOURCE_TO_LAYER[e.sourceId] : undefined;
      if (hit && P.current.layers.has(hit.id) && !warned.current.has(hit.id)) {
        warned.current.add(hit.id);
        P.current.onNotice(`${tr(P.current.lang, hit.label)} ${tr(P.current.lang, 'did not load.')}`);
      }
    });

    const visibleInteractiveLayers = () => INTERACTIVE.filter((l) => map.getLayer(l) && map.getLayoutProperty(l, 'visibility') !== 'none');

    map.on('mousemove', (e) => {
      const layers = visibleInteractiveLayers();
      const f = map.queryRenderedFeatures(e.point, { layers }).filter((x) => x.layer.id !== 'regions-hit' && x.layer.id !== 'stress-fill');
      map.getCanvas().style.cursor = f.length ? 'pointer' : '';
    });

    map.on('click', (e) => {
      const layers = visibleInteractiveLayers();
      const hits = map.queryRenderedFeatures(e.point, { layers });
      const f = hits.find((x) => x.layer.id === 'places-circle')
        ?? hits.find((x) => ROAD_INTERACTIVE.includes(x.layer.id))
        ?? hits.find((x) => x.layer.id === 'lakes-fill')
        ?? hits.find((x) => x.layer.id === 'hydrorivers-line' || x.layer.id === 'hydrorivers-hit')
        ?? hits.find((x) => x.layer.id === 'rivers-line')
        ?? hits[0];
      if (!f) return;
      if (f.layer.id === 'places-circle') {
        P.current.onSelect(String(f.properties?.id));
        return;
      }
      P.current.onSelect(null);
      popup.current?.remove();
      const trace = (direction: RiverTrace['direction']) => {
        const properties = f.properties ?? {};
        const mainRiver = Number(properties.MAIN_RIV);
        const reachId = Number(properties.HYRIV_ID);
        const distanceToOutlet = Number(properties.DIST_DN_KM);
        if (!Number.isFinite(mainRiver) || !Number.isFinite(reachId) || !Number.isFinite(distanceToOutlet)) {
          P.current.onNotice(tr(P.current.lang, 'This river line has no HydroRIVERS connectivity data. Select a detailed River network reach to trace it.'));
          return;
        }
        const traceLayer = 'hydrorivers-trace';
        if (!map.getLayer(traceLayer)) return;
        const distanceFilter = direction === 'upstream' ? '>=' : '<=';
        map.setFilter(traceLayer, [
          'all',
          ['==', ['to-number', ['get', 'MAIN_RIV']], mainRiver],
          [distanceFilter, ['to-number', ['get', 'DIST_DN_KM']], distanceToOutlet],
        ] as any);
        map.setPaintProperty(traceLayer, 'line-color', direction === 'upstream' ? '#f2b705' : '#f97316');
        map.setLayoutProperty(traceLayer, 'visibility', 'visible');
        const nextTrace = { direction, mainRiver, reachId };
        setRiverTrace(nextTrace);
        popup.current?.remove();
        map.fitBounds([[46, 40], [88, 56]], {
          padding: { top: 155, bottom: 55, left: 50, right: 50 },
          duration: 900,
          maxZoom: 5.5,
        });
      };
      popup.current = new maplibregl.Popup({ maxWidth: '300px', offset: 10 })
        .setLngLat(e.lngLat)
        .setDOMContent(popupEl(P.current.lang, f.layer.id, f.properties ?? {}, trace))
        .addTo(map);
    });

    return () => {
      popup.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // ---- react to prop changes ----
  useEffect(() => { sync.current(); }, [props.layers, props.places, props.lang, props.geo, props.weather, props.flood, props.selectedId, props.dark, props.region, props.basin]);

  useEffect(() => {
    currentBase.current = props.basemap;
    sync.current();
  }, [props.basemap]);

  useEffect(() => {
    if (props.visible) setTimeout(() => mapRef.current?.resize(), 30);
  }, [props.visible]);

  // ---- fly to region / basin when selected in dropdown ----
  const prevRegion = useRef<string | undefined>(props.region);
  const prevBasin = useRef<string | undefined>(props.basin);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const r = props.region;
    const b = props.basin;

    const regionChanged = prevRegion.current !== r;
    const basinChanged = prevBasin.current !== b;
    prevRegion.current = r;
    prevBasin.current = b;

    if (!regionChanged && !basinChanged) return;

    if (r) {
      const bounds = REGION_BOUNDS[r];
      if (bounds) {
        const isCity = r.includes('city') || r === 'Astana' || r === 'Almaty';
        map.fitBounds(
          [[bounds[0], bounds[1]], [bounds[2], bounds[3]]],
          {
            padding: { top: 60, bottom: 60, left: 60, right: 60 },
            duration: 1200,
            maxZoom: isCity ? 11 : 8.5,
          }
        );
      }
    } else if (b) {
      const bounds = BASIN_BOUNDS[b];
      if (bounds) {
        map.fitBounds(
          [[bounds[0], bounds[1]], [bounds[2], bounds[3]]],
          {
            padding: { top: 60, bottom: 60, left: 60, right: 60 },
            duration: 1200,
            maxZoom: 7.5,
          }
        );
      }
    } else if (regionChanged || basinChanged) {
      map.flyTo({
        center: [67, 48],
        zoom: 3.9,
        speed: 1.0,
      });
    }
  }, [props.region, props.basin]);

  // ---- selection: fly to feature framed beside the detail drawer ----
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    popup.current?.remove();
    if (!props.selectedId) return;
    // Before the first load, onMapReady frames the place (or a shared view) itself.
    if (!ready.current) return;
    const place = props.places.find((x) => x.id === props.selectedId);
    if (!place) return;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 900;
    map.flyTo({
      center: [place.lon, place.lat],
      zoom: Math.max(map.getZoom(), TYPE_ZOOM[place.type] ?? 7),
      speed: 1.2,
      padding: isMobile
        ? { top: 60, bottom: 40, left: 20, right: 20 }
        : { top: 80, bottom: 40, left: 40, right: 460 },
    });
  }, [props.selectedId]);

  // ---- "Near me": you-are-here marker, framed together with the nearest flood-watch point ----
  const userMarker = useRef<maplibregl.Marker | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    const u = props.userLocation;
    if (!map) return;
    if (!u) {
      userMarker.current?.remove();
      userMarker.current = null;
      return;
    }
    if (!userMarker.current) {
      const el = document.createElement('div');
      el.className = 'you-are-here';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', tr(P.current.lang, 'You are here'));
      el.title = tr(P.current.lang, 'You are here');
      userMarker.current = new maplibregl.Marker({ element: el }).setLngLat([u.lon, u.lat]).addTo(map);
    } else {
      userMarker.current.setLngLat([u.lon, u.lat]);
    }
    const isMobile = window.innerWidth <= 900;
    // Leave room for the Near me card: bottom of the map on phones, right side on desktop.
    // Proportional, so it never exceeds a short map (fitBounds gives up if padding is too large).
    const h = map.getContainer().clientHeight;
    const w = map.getContainer().clientWidth;
    const padding = isMobile
      ? { top: Math.round(h * 0.14), bottom: Math.round(h * 0.58), left: Math.round(w * 0.12), right: Math.round(w * 0.12) }
      : { top: 80, bottom: 110, left: 60, right: Math.min(380, Math.round(w * 0.45)) };
    if (u.nearest) {
      const b = new maplibregl.LngLatBounds([u.lon, u.lat], [u.lon, u.lat]).extend([u.nearest.lon, u.nearest.lat]);
      map.fitBounds(b, { padding, maxZoom: 9, duration: 1200 });
    } else {
      map.flyTo({ center: [u.lon, u.lat], zoom: 9, padding });
    }
  }, [props.userLocation?.at, props.userLocation == null]);

  const clearRiverTrace = () => {
    const map = mapRef.current;
    if (map?.getLayer('hydrorivers-trace')) {
      map.setFilter('hydrorivers-trace', ['==', ['get', 'HYRIV_ID'], -1]);
      map.setLayoutProperty('hydrorivers-trace', 'visibility', 'none');
    }
    setRiverTrace(null);
  };

  return (
    <>
      <div ref={box} className="map-canvas" aria-label={tr(props.lang, 'Map of Kazakhstan water resources')} />
      {riverTrace && (
        <div className="river-trace-control" role="status">
          <span className={`river-trace-swatch ${riverTrace.direction}`} />
          <span>{tr(props.lang, riverTrace.direction === 'upstream' ? 'Upstream network' : 'Downstream channel')} · {tr(props.lang, 'reach')} {riverTrace.reachId}</span>
          <button type="button" onClick={clearRiverTrace}>{tr(props.lang, 'Clear trace')}</button>
        </div>
      )}
    </>
  );
}
