'use client';

import type { FloodPoint, Lang, LoadState } from '@/lib/types';
import { BASINS } from '@/lib/types';
import { PLACES, nameOf } from '@/lib/places';
import { formatNumber, tr } from '@/lib/i18n';
import { clockTime, dayMonth } from '@/lib/dates';

interface Props {
  flood: FloodPoint[] | null;
  state: LoadState;
  updatedAt: Date | null;
  refreshing: boolean;
  lang: Lang;
  onRefresh: () => void;
  onShowPlace: (id: string) => void;
}

function Sparkline({ series, name, lang }: { series: FloodPoint['series']; name: string; lang: Lang }) {
  const valid = series.map((d) => d.q).filter((v): v is number => v != null && Number.isFinite(v));
  if (valid.length < 2) return <span className="muted">{tr(lang, 'No data')}</span>;
  // Scale from zero: a small wobble should not look like a flood.
  const max = Math.max(...valid) || 1;
  const xy = (i: number, v: number) => `${(i / Math.max(1, series.length - 1)) * 120},${31 - (v / max) * 27}`;
  const line = (from: number, to: number) => series.slice(from, to).map((d, i) => (d.q == null ? null : xy(i + from, d.q))).filter(Boolean).join(' ');
  return (
    <svg className="sparkline" viewBox="0 0 120 34" role="img" aria-label={`${name}: ${tr(lang, 'seven past days and seven forecast days')}`}>
      <line x1="0" x2="120" y1="31" y2="31" className="spark-axis" />
      <polyline points={line(0, 8)} className="spark-past" />
      <polyline points={line(7, series.length)} className="spark-future" />
    </svg>
  );
}

const CANALS_DATA = [
  { id: 'canal-satpayev', path: 'Irtysh at Aksu, Ekibastuz, Karaganda, with a pipeline to Astana', use: 'Towns and industry' },
  { id: 'canal-bak', path: 'Bartogay Reservoir, past Almaty, towards Kurty Reservoir', use: 'Irrigation' },
  { id: 'canal-koksaray', path: 'Syr Darya below Shardara to the Koksaray reservoir and back', use: 'Winter flood control, summer irrigation' },
  { id: 'canal-arys-turkistan', path: 'Arys River to Bogen Reservoir and Turkistan', use: 'Irrigation' },
];

const MOUNTAIN_SITES = [
  { id: 'glacier-tuyuksu', elevation: '3,478–4,219 m', what: 'Yearly gain and loss of ice, measured since 1957' },
  { id: 'glacier-mynzhylki', elevation: '3,017 m', what: 'Mountain weather' },
  { id: 'glacier-khan-tengri', elevation: '7,010 m', what: 'Peak and glacier on the border with Kyrgyzstan' },
];

const placeOf = (id: string) => PLACES.find((p) => p.id === id)!;

export default function BasinsAndCanals({ flood, state, updatedAt, refreshing, onRefresh, onShowPlace, lang }: Props) {
  const flow = (v: number | null) => (v == null || !Number.isFinite(v) ? '–' : formatNumber(v, lang, { maximumFractionDigits: v < 10 ? 1 : 0 }));
  const groups = BASINS.map((basin) => ({ basin, points: (flood ?? []).filter((p) => placeOf(p.id)?.basin === basin) }));
  const link = (id: string) => <button type="button" className="text-link" onClick={() => onShowPlace(id)} title={tr(lang, 'Show on map')}>{nameOf(placeOf(id), lang)}</button>;

  return (
    <section className="page">
      <h2>{tr(lang, 'Basins and canals')}</h2>
      <p className="lede">{tr(lang, 'Kazakhstan manages its water in eight river basins. The Statistics page shows how much water each one has.')}</p>

      <div className="section-head">
        <h3>{tr(lang, 'River flow by basin')}</h3>
        <span className="muted small" aria-live="polite">{updatedAt ? tr(lang, 'Retrieved {time}').replace('{time}', clockTime(updatedAt)) : ''}</span>
        <button type="button" className="text-link" onClick={onRefresh} disabled={refreshing}>{tr(lang, refreshing ? 'Refreshing…' : 'Refresh')}</button>
      </div>
      {state === 'error' && <p className="error" role="status">{tr(lang, updatedAt ? 'Refresh failed. Showing the last figures that loaded.' : 'River flow could not be loaded. Try again in a few minutes.')}</p>}
      {state === 'loading' && !flood && <p className="muted">{tr(lang, 'Loading river flow…')}</p>}
      {flood && (
        <div className="table-wrap">
          <table className="basin-table">
            <thead>
              <tr>
                <th>{tr(lang, 'River basin')}</th>
                <th>{tr(lang, 'Place')}</th>
                <th className="num">{tr(lang, 'Flow now')}, {tr(lang, 'm³/s')}</th>
                <th className="num">{tr(lang, '7-day peak')}, {tr(lang, 'm³/s')}</th>
                <th className="num">{tr(lang, 'Peak vs last week')}</th>
                <th>{tr(lang, 'Last 7 and next 7 days')}</th>
              </tr>
            </thead>
            <tbody>
              {groups.flatMap(({ basin, points }) => points.map((p, i) => {
                const peakDay = p.series.slice(7).find((d) => d.q === p.peak)?.date;
                return (
                  <tr key={p.id} className={i === 0 ? 'group-start' : undefined}>
                    {i === 0 && <th scope="rowgroup" rowSpan={points.length}>{tr(lang, basin)}</th>}
                    <td>{link(p.id)}</td>
                    <td className="num">{flow(p.now)}</td>
                    <td className="num">{flow(p.peak)}{peakDay && <small>{dayMonth(peakDay, lang)}</small>}</td>
                    <td className="num">{p.ratio == null ? '–' : `×${formatNumber(p.ratio, lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</td>
                    <td><Sparkline series={p.series} name={nameOf(placeOf(p.id), lang)} lang={lang} /></td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted small">
        {tr(lang, 'Daily model estimates (GloFAS), not station readings. Each covers a grid cell about 5 km wide, so it may not match the river exactly, and zero does not prove the river is dry. For station readings see the')}{' '}
        <a href="https://www.kazhydromet.kz/en/hydrological-monitoring/interaktivnaya-karta-gidrologicheskogo-monitoringa" target="_blank" rel="noreferrer">{tr(lang, 'Kazhydromet station map')}</a>.
      </p>

      <h3>{tr(lang, 'Canals and water projects')}</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{tr(lang, 'Canal')}</th><th className="num">{tr(lang, 'Length')}</th><th className="num">{tr(lang, 'Capacity')}</th><th>{tr(lang, 'Route')}</th><th>{tr(lang, 'Use')}</th></tr></thead>
          <tbody>
            {CANALS_DATA.map((c) => (
              <tr key={c.id}>
                <td>{link(c.id)}</td>
                <td className="num">{formatNumber(placeOf(c.id).lengthKm!, lang)} {tr(lang, 'km')}</td>
                <td className="num">{formatNumber(placeOf(c.id).canalCapacityM3s!, lang)} {tr(lang, 'm³/s')}</td>
                <td>{tr(lang, c.path)}</td>
                <td>{tr(lang, c.use)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">{tr(lang, 'No second source was found for the capacity of the Arys–Turkistan canal.')}</p>

      <h3>{tr(lang, 'Glaciers and mountain stations')}</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{tr(lang, 'Site')}</th><th className="num">{tr(lang, 'Elevation')}</th><th>{tr(lang, 'What it is')}</th></tr></thead>
          <tbody>
            {MOUNTAIN_SITES.map((g) => <tr key={g.id}><td>{link(g.id)}</td><td className="num">{tr(lang, g.elevation)}</td><td>{tr(lang, g.what)}</td></tr>)}
          </tbody>
        </table>
      </div>
    </section>
  );
}
