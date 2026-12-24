'use client';

import { ALERT_LABEL, type AlertLevel, type FloodPoint, type Lang, type LoadState } from '@/lib/types';
import { formatNumber, tr } from '@/lib/i18n';
import { PLACES, nameOf } from '@/lib/places';
import { dayMonth } from '@/lib/dates';
import FlowChart, { FlowLegend } from '../FlowChart';

const POINT_COUNT = PLACES.filter((p) => p.type === 'gauge').length;
const LEVEL_RANK: Record<AlertLevel, number> = { warning: 0, watch: 1, normal: 2, nodata: 3 };

interface Props {
  flood: FloodPoint[] | null;
  state: LoadState;
  lang: Lang;
  onShowPlace: (id: string) => void;
}

export default function FloodWatch({ flood, state, lang, onShowPlace }: Props) {
  // Nearest to its own Watch level first, so the points that matter are at the top.
  const closeness = (f: FloodPoint) => (f.peak != null && f.watchAt ? f.peak / f.watchAt : -1);
  const rows = flood ? [...flood].sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || closeness(b) - closeness(a)) : [];
  const label = (f: FloodPoint) => {
    const place = PLACES.find((p) => p.id === f.id);
    return place ? nameOf(place, lang) : f.name;
  };
  const flow = (v: number | null) => (v == null ? '–' : `${formatNumber(v, lang, { maximumFractionDigits: v < 10 ? 1 : 0 })} ${tr(lang, 'm³/s')}`);
  const count = (l: AlertLevel) => rows.filter((f) => f.level === l).length;
  const breakDate = rows[0]?.breakDate;

  return (
    <section className="page">
      <h2>{tr(lang, 'Flood watch')}</h2>
      <p className="lede">{tr(lang, 'River flow now and for the next 7 days at {count} points. These are model estimates from GloFAS, not readings from Kazhydromet stations.').replace('{count}', String(POINT_COUNT))}</p>
      <p className="notice-line">
        {tr(lang, 'This is not an official warning. For warnings, check')}{' '}
        <a href="https://www.kazhydromet.kz" target="_blank" rel="noreferrer">Kazhydromet</a> {tr(lang, 'and the')}{' '}
        <a href="https://global-flood.emergency.copernicus.eu" target="_blank" rel="noreferrer">{tr(lang, 'GloFAS portal')}</a>.
      </p>
      {state === 'loading' && !flood && <p className="muted">{tr(lang, 'Loading river flow…')}</p>}
      {state === 'error' && <p className="error">{tr(lang, 'River flow could not be loaded. Try again in a few minutes.')}</p>}
      {rows.length > 0 && (
        <>
          <div className="flood-top">
            <p className="flood-counts" role="status">
              {(['warning', 'watch', 'normal', 'nodata'] as AlertLevel[]).filter((l) => l !== 'nodata' || count(l)).map((l) => (
                <span key={l} className={`status ${l}`}>{tr(lang, ALERT_LABEL[l])}: {count(l)}</span>
              ))}
            </p>
            <FlowLegend lang={lang} />
          </div>
          <ul className="flood-list">
            {rows.map((f) => (
              <li key={f.id} className="flood-row">
                <div className="flood-name">
                  <button type="button" className="text-link" onClick={() => onShowPlace(f.id)} title={tr(lang, 'Show on map')}>{label(f)}</button>
                  <span className={`status ${f.level}`}>{tr(lang, ALERT_LABEL[f.level])}</span>
                </div>
                <dl>
                  <div><dt>{tr(lang, 'Flow now')}</dt><dd>{flow(f.now)}</dd></div>
                  <div><dt>{tr(lang, '7-day peak')}</dt><dd>{flow(f.peak)}</dd></div>
                  <div><dt>{tr(lang, 'Watch from')}</dt><dd>{flow(f.watchAt)}</dd></div>
                  <div><dt>{tr(lang, 'Warning from')}</dt><dd>{flow(f.warningAt)}</dd></div>
                </dl>
                <FlowChart
                  days={f.history}
                  todayIndex={f.todayIndex}
                  watchAt={f.watchAt}
                  warningAt={f.warningAt}
                  breakDate={f.breakDate}
                  label={label(f)}
                  lang={lang}
                  height={110}
                  legend={false}
                />
              </li>
            ))}
          </ul>
          <h3>{tr(lang, 'How the levels are set')}</h3>
          <p>{tr(lang, 'Watch: the 7-day peak reaches a flow this point sees about every second year. Warning: a flow it sees about one year in five. Both come from the highest flow of each year from 1997 to 2021 in the same model. A flow that doubles in a week also counts as Watch once it is at least half the Watch level.')}</p>
          <p>{tr(lang, 'Checked against the spring 2024 floods: the model passed the Warning level at Aktobe, Kulsary, Atbasar, Torgay, Petropavl, Kostanay, Oral and Atyrau. On the Nura at Temirtau it stayed below Watch.')}</p>
          <p>{tr(lang, 'The model can be wrong about the size of a flow, especially on small or dammed rivers. A Watch or Warning line is drawn on a chart only when the flow is close to it.')}</p>
          {breakDate && (
            <p>{tr(lang, 'The break in the lines on {date} is where the data changes from an older model run to the current one. Flows before and after it do not compare.').replace('{date}', dayMonth(breakDate, lang))}</p>
          )}
        </>
      )}
    </section>
  );
}
