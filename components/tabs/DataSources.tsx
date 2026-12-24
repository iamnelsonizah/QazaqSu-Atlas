'use client';

import { SOURCES } from '@/lib/sources';
import type { FloodPoint, Lang } from '@/lib/types';
import { tr } from '@/lib/i18n';
import Downloads from '../Downloads';

export default function DataSources({ flood, lang }: { flood: FloodPoint[] | null; lang: Lang }) {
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
      <Downloads flood={flood} lang={lang} />
    </section>
  );
}
