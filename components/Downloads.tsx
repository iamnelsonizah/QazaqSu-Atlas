'use client';

import { useState } from 'react';
import { loadBasins } from '@/lib/data';
import { SITE_URL, basinRows, basinsGeojson, fileName, flowRows, placeRows, placesGeojson, toCsv, today } from '@/lib/download';
import { tr } from '@/lib/i18n';
import type { FloodPoint, Lang } from '@/lib/types';

function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const saveCsv = (what: string, csv: string) => save(fileName(what, 'csv', today()), csv, 'text/csv;charset=utf-8');
const saveGeojson = (what: string, fc: GeoJSON.FeatureCollection) => save(fileName(what, 'geojson', today()), JSON.stringify(fc), 'application/geo+json');

export default function Downloads({ flood, lang }: { flood: FloodPoint[] | null; lang: Lang }) {
  const [message, setMessage] = useState<'copied' | 'copy-failed' | 'basins-failed' | null>(null);
  const citation = tr(lang, 'Nelson Izah (2026). QazaqSu Atlas: Kazakhstan Water Atlas. {url} (accessed {date}).')
    .replace('{url}', SITE_URL)
    .replace('{date}', today());

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setMessage('copied');
    } catch {
      setMessage('copy-failed');
    }
  };
  const basins = async () => {
    const outlines = await loadBasins();
    if (!outlines.features.length) return setMessage('basins-failed');
    setMessage(null);
    saveGeojson('basins', basinsGeojson(outlines));
  };

  return (
    <>
      <h3>{tr(lang, 'Download the data')}</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{tr(lang, 'Data')}</th><th>{tr(lang, 'What is in it')}</th><th>{tr(lang, 'File')}</th></tr></thead>
          <tbody>
            <tr>
              <td>{tr(lang, 'Places')}</td>
              <td>{tr(lang, 'Every place in the atlas with its position, main figures, grade and source.')}</td>
              <td className="file-links">
                <button type="button" className="text-link" onClick={() => saveCsv('places', toCsv(placeRows()))} aria-label={`${tr(lang, 'Places')}, CSV`}>CSV</button>{' '}
                <button type="button" className="text-link" onClick={() => saveGeojson('places', placesGeojson())} aria-label={`${tr(lang, 'Places')}, GeoJSON`}>GeoJSON</button>
              </td>
            </tr>
            <tr>
              <td>{tr(lang, 'River flow')}</td>
              <td>{tr(lang, 'Daily flow at each flood-watch point for the past 30 days and the next 7, with its Watch and Warning levels. Model estimates, not station readings.')}</td>
              <td className="file-links">
                {flood
                  ? <button type="button" className="text-link" onClick={() => saveCsv('river-flow', toCsv(flowRows(flood)))} aria-label={`${tr(lang, 'River flow')}, CSV`}>CSV</button>
                  : <span className="muted">{tr(lang, 'Not loaded')}</span>}
              </td>
            </tr>
            <tr>
              <td>{tr(lang, 'River basins')}</td>
              <td>{tr(lang, 'River water and water use in the 8 basins. The GeoJSON file also has their outlines.')}</td>
              <td className="file-links">
                <button type="button" className="text-link" onClick={() => saveCsv('basins', toCsv(basinRows()))} aria-label={`${tr(lang, 'River basins')}, CSV`}>CSV</button>{' '}
                <button type="button" className="text-link" onClick={() => { void basins(); }} aria-label={`${tr(lang, 'River basins')}, GeoJSON`}>GeoJSON</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      {message === 'basins-failed' && <p className="error" role="status">{tr(lang, 'The basin outlines could not be loaded. Try again.')}</p>}
      <p className="muted small">{tr(lang, 'CSV opens in Excel. GeoJSON opens in mapping programs such as QGIS. Column names are in English.')}</p>

      <h3>{tr(lang, 'How to cite')}</h3>
      <div className="cite-box">
        <p>{citation}</p>
        <button type="button" className="text-link" onClick={() => { void copy(); }}>{tr(lang, 'Copy Citation')}</button>{' '}
        <span className="muted small" role="status">
          {message === 'copied' && tr(lang, 'Copied!')}
          {message === 'copy-failed' && tr(lang, 'Could not copy. Select the text and copy it.')}
        </span>
      </div>
      <p>{tr(lang, 'Please also credit the original source given in each file. Basin outlines and river flow are under CC BY 4.0, which requires it.')}</p>
    </>
  );
}
