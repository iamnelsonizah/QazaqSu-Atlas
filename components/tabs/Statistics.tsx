'use client';

import { PLACES, nameOf } from '@/lib/places';
import type { Lang, PlaceType } from '@/lib/types';
import { BASIN_WATER, BASIN_WATER_URL, NATIONAL_WATER } from '@/lib/basinWater';
import { formatNumber, tr } from '@/lib/i18n';

function Ranking({ title, unit, type, lang, note, skip }: { title: string; unit: string; type: PlaceType; lang: Lang; note?: string; skip?: string }) {
  const value = (p: (typeof PLACES)[number]) => (type === 'river' ? p.lengthKm : p.size) ?? 0;
  const items = PLACES.filter((p) => p.type === type && p.id !== skip && value(p) > 0).sort((a, b) => value(b) - value(a)).slice(0, 8);
  const max = value(items[0]);
  return (
    <div className="ranking">
      <h3>{tr(lang, title)}</h3>
      <table className="bars">
        <tbody>
          {items.map((p) => (
            <tr key={p.id}>
              <th scope="row">{nameOf(p, lang)}</th>
              <td className="bars-track"><span style={{ width: `${(value(p) / max) * 100}%` }} /></td>
              <td className="num">{formatNumber(value(p), lang, { maximumFractionDigits: value(p) < 10 ? 2 : value(p) < 100 ? 1 : 0 })} {tr(lang, unit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {note && <p className="muted small">{tr(lang, note)}</p>}
    </div>
  );
}

export default function Statistics({ lang }: { lang: Lang }) {
  const n = (v: number, digits = 1) => formatNumber(v, lang, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const widest = Math.max(...BASIN_WATER.map((b) => b.abroad + b.local));

  return (
    <section className="page">
      <h2>{tr(lang, 'Statistics')}</h2>

      <h3>{tr(lang, 'Where the river water comes from')}</h3>
      <p className="lede">
        {tr(lang, 'Kazakhstan has about {total} km³ of river water in an average year. Around half of it, {abroad} km³, flows in from neighbouring countries.')
          .replace('{total}', n(NATIONAL_WATER.total)).replace('{abroad}', n(NATIONAL_WATER.abroad))}
      </p>
      <p className="key-line">
        <span><i className="key abroad" />{tr(lang, 'From abroad')}</span>
        <span><i className="key local" />{tr(lang, 'Formed in Kazakhstan')}</span>
      </p>
      <div className="table-wrap">
        <table className="water-table">
          <thead>
            <tr>
              <th>{tr(lang, 'River basin')}</th>
              <th className="wide">{tr(lang, 'km³ a year')}</th>
              <th className="num">{tr(lang, 'From abroad')}</th>
              <th className="num">{tr(lang, 'Total')}</th>
              <th className="num">{tr(lang, 'Withdrawn')}</th>
              <th className="num">{tr(lang, 'Share used')}</th>
            </tr>
          </thead>
          <tbody>
            {BASIN_WATER.map((b) => (
              <tr key={b.basin}>
                <th scope="row">{tr(lang, b.basin)}{b.basin === 'Nura-Sarysu' ? ' *' : ''}</th>
                <td className="wide">
                  <span className="stack" style={{ width: `${((b.abroad + b.local) / widest) * 100}%` }}>
                    {b.abroad > 0 && <i className="abroad" style={{ flexGrow: b.abroad }} />}
                    <i className="local" style={{ flexGrow: b.local }} />
                  </span>
                </td>
                <td className="num">{n(b.abroad)}</td>
                <td className="num">{n(b.total)}</td>
                <td className="num">{n(b.withdrawal)}</td>
                <td className="num">{n(b.useShare)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        {tr(lang, 'Total is a little less than the two parts added together, because some return water flows out of the country.')}{' '}
        {tr(lang, '* No border river enters this basin. The source lists 0.7 km³ in this column without explaining it.')}{' '}
        {tr(lang, 'Source:')} <a href={BASIN_WATER_URL} target="_blank" rel="noreferrer">{tr(lang, 'Concept for the development of the water resources management system of Kazakhstan 2023–2029')}</a>.
      </p>

      <Ranking title="Largest reservoirs" unit="km³" type="dam" lang={lang} note="Design capacity. The water held on a given day is usually lower." />
      <Ranking title="Largest lakes" unit="km²" type="lake" lang={lang} skip="lake-caspian" note="The Caspian Sea (371,000 km² in all five countries) is left out so that the lakes can be compared." />
      <Ranking title="Longest rivers" unit="km" type="river" lang={lang} note="Whole length, including the parts outside Kazakhstan." />
    </section>
  );
}
