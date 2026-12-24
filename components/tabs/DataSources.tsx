'use client';

import { HYDROSHEDS_CITATIONS, HYDROSHEDS_NOTICE, SOURCES } from '@/lib/sources';
import type { Lang } from '@/lib/types';
import { tr } from '@/lib/i18n';

export default function DataSources({ lang }: { lang: Lang }) {
  return (
    <section className="page">
      <h2>{tr(lang, 'Data and sources')}</h2>
      <p className="lede">{tr(lang, 'Where each layer comes from. Places are graded B when the location or main figure matches a public source, and C when it is not confirmed or sources disagree. No place has been checked against its primary source yet, so none is graded A.')}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{tr(lang, 'Source')}</th><th>{tr(lang, 'Used for')}</th><th>{tr(lang, 'Status')}</th><th>{tr(lang, 'Details')}</th></tr></thead>
          <tbody>
            {SOURCES.map((s) => (
              <tr key={s.name}>
                <td><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></td>
                <td>{tr(lang, s.use)}</td>
                <td>{tr(lang, s.status)}</td>
                <td>{tr(lang, s.how)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>{tr(lang, 'HydroSHEDS licence notice')}</h3>
      <p>{tr(lang, 'The river network uses HydroSHEDS data. Its licence requires the statement below, shown here in its original English.')}</p>
      <div lang="en">
        <p className="small">{HYDROSHEDS_NOTICE}</p>
        {HYDROSHEDS_CITATIONS.map((c) => <p key={c} className="small">{c}</p>)}
      </div>
    </section>
  );
}
