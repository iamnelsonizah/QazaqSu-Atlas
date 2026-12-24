'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { FloodPoint, Lang, Place } from '@/lib/types';
import { formatNumber, tr } from '@/lib/i18n';
import { TYPE_META, getAssociatedFeatures, nameOf, placeNamed } from '@/lib/places';
import { WATER_LINKS } from '@/lib/placeLinks';
import { PLACE_TEXT } from '@/lib/placeText';
import {
  fetchPlaceFlow,
  fetchPlaceWeather,
  type PlaceFlowData,
  type PlaceWeatherDay,
} from '@/lib/openmeteo';
import FlowChart from './FlowChart';
import Icon from './Icon';
import { weekday } from '@/lib/dates';

interface Props {
  place: Place;
  allPlaces?: Place[];
  floodPoints?: FloodPoint[] | null;
  lang: Lang;
  onClose: () => void;
  onSelectPlace?: (id: string) => void;
}

export default function DetailDrawer({
  place,
  allPlaces = [],
  floodPoints = null,
  lang,
  onClose,
  onSelectPlace,
}: Props) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isWatched, setIsWatched] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCitation, setShowCitation] = useState(false);

  // Live real-time flow and weather states
  const [flowData, setFlowData] = useState<PlaceFlowData | null>(null);
  const [flowLoading, setFlowLoading] = useState(true);
  const [weatherDays, setWeatherDays] = useState<PlaceWeatherDay[] | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);

  // Sync active photo index & watchlist status on place change
  useEffect(() => {
    setActivePhotoIdx(0);
    setShowCitation(false);
    try {
      const watched = localStorage.getItem(`kz_water_watch_${place.id}`);
      setIsWatched(watched === 'true');
    } catch {}
  }, [place.id]);

  // Fetch real-time GloFAS flow and 7-day weather forecast for the selected place
  useEffect(() => {
    let alive = true;
    const ac = new AbortController();
    setFlowLoading(true);
    setWeatherLoading(true);

    fetchPlaceFlow(place.lat, place.lon, ac.signal)
      .then((data) => {
        if (!alive) return;
        setFlowData(data);
        setFlowLoading(false);
      })
      .catch((err) => {
        if (!alive || ac.signal.aborted) return;
        console.warn('Flow fetch warning:', err);
        setFlowLoading(false);
      });

    fetchPlaceWeather(place.lat, place.lon, ac.signal)
      .then((days) => {
        if (!alive) return;
        setWeatherDays(days);
        setWeatherLoading(false);
      })
      .catch((err) => {
        if (!alive || ac.signal.aborted) return;
        console.warn('Weather fetch warning:', err);
        setWeatherLoading(false);
      });

    return () => {
      alive = false;
      ac.abort();
    };
  }, [place.id, place.lat, place.lon]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const toggleWatch = () => {
    const next = !isWatched;
    setIsWatched(next);
    try {
      localStorage.setItem(`kz_water_watch_${place.id}`, String(next));
    } catch {}
  };

  const copyPermalink = async () => {
    try {
      // The address bar already holds this place plus the map view and layers (lib/urlState).
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {}
  };

  const meta = TYPE_META[place.type] || { label: place.type, color: '#0a8fae' };
  const photos = place.photos && place.photos.length > 0 ? place.photos : [];
  const activePhoto = photos[activePhotoIdx];

  // Associated features (dams and gauges on this river, or parent river for dams)
  const associated = useMemo(
    () => getAssociatedFeatures(place, allPlaces, lang, floodPoints),
    [place, allPlaces, lang, floodPoints]
  );

  // Localized text resolution
  const title = nameOf(place, lang);
  const altNames = [
    lang !== 'kk' ? place.name.kk : null,
    lang !== 'ru' ? place.name.ru : null,
    lang !== 'en' ? place.name.en : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const aboutText = PLACE_TEXT[place.id]?.[lang] ?? '';

  const verificationText =
    place.verification === 'A'
      ? 'Verification level A. Location and figures were checked against the primary source.'
      : place.verification === 'B'
      ? 'Verification level B. The location or the main figure matches a public source. Other details have not been checked against the primary source.'
      : 'Verification level C. Not confirmed, or sources disagree. Check the figures and location before using them.';
  const translatedVerification = tr(lang, verificationText);

  const citationString = tr(lang, 'QazaqSu Atlas: Kazakhstan Water Atlas. "{name}". {url} (accessed {date}).')
    .replace('{name}', title)
    .replace('{url}', typeof window !== 'undefined' ? window.location.href : 'https://qazaqsu.nelsonizah.com')
    .replace('{date}', new Date().toLocaleDateString('en-CA'));

  const floodPoint = floodPoints?.find((f) => f.id === place.id);
  // A model cell in the middle of a lake, wetland or canal says nothing about that place.
  const showsFlow = ['dam', 'river', 'gauge'].includes(place.type);
  const almostDry = place.type !== 'gauge' && flowData?.status === 'ok'
    && flowData.series.every((d) => (d.actual ?? d.median ?? 0) < 0.5);
  const isLine = place.type === 'river' || place.type === 'canal';
  const facts: [string, ReactNode][] = [];
  const fact = (label: string, value: ReactNode) => { if (value != null && value !== '') facts.push([tr(lang, label), value]); };
  fact(place.regionsCrossed ? 'Regions crossed' : 'Region', (place.regionsCrossed ?? place.region).split('; ').map((r) => tr(lang, r)).join(', '));
  fact('River basin', tr(lang, place.basin));
  if (place.lengthKm != null) {
    const inside = place.lengthKzKm && place.lengthKzKm !== place.lengthKm ? ` (${formatNumber(place.lengthKzKm, lang)} ${tr(lang, 'km in KZ')})` : '';
    fact('Length', `${formatNumber(place.lengthKm, lang)} ${tr(lang, 'km')}${inside}`);
  } else if (place.size != null) {
    fact(place.type === 'dam' ? 'Design capacity' : 'Surface area', `${formatNumber(place.size, lang, { maximumFractionDigits: 3 })} ${tr(lang, place.sizeUnit ?? '')}`);
  }
  if (place.year) fact(place.type === 'ramsar' ? 'Listed' : 'Built', place.year);
  if (place.canalCapacityM3s != null) fact('Capacity', `${formatNumber(place.canalCapacityM3s, lang)} ${tr(lang, 'm³/s')}`);
  if (place.pumpingStations != null) fact('Pumping stations', place.pumpingStations);
  if (place.elevationM != null) fact('Elevation', `${formatNumber(place.elevationM, lang)}${place.elevationTopM ? `–${formatNumber(place.elevationTopM, lang)}` : ''} ${tr(lang, 'm')}`);
  if (place.wgmsId) fact('WGMS glacier ID', place.wgmsId);
  if (place.drainageType && WATER_LINKS[place.id]?.to !== 'none') fact('Drains to', tr(lang, place.drainageType === 'exorheic' ? 'Arctic Ocean, through the Ob' : 'Inland, with no outlet to the ocean'));
  const linked = (names: string[]) => names.map((name, i) => {
    const target = placeNamed(name);
    return (
      <span key={name}>
        {i > 0 && ', '}
        {target && target.id !== place.id
          ? <button type="button" className="text-link" onClick={() => onSelectPlace?.(target.id)}>{nameOf(target, lang)}</button>
          : target ? nameOf(target, lang) : tr(lang, name)}
      </span>
    );
  });
  const water = WATER_LINKS[place.id];
  if (water?.from) fact('Fed by', linked(water.from));
  if (water?.to) fact('Flows to', water.to === 'none' ? tr(lang, 'No outlet; water leaves by evaporation') : linked(water.to));
  fact('Coordinates', `${place.lat.toFixed(3)}° N, ${place.lon.toFixed(3)}° E${place.approx ? ` (${tr(lang, 'location approximate')})` : ''}`);

  return (
    <aside className="detail-drawer" role="dialog" aria-modal="true" aria-label={tr(lang, 'Details for {name}').replace('{name}', title)}>
      {/* Drawer Header */}
      <div className="drawer-header">
        <div className="drawer-top-row">
          <div className="drawer-type-pill">
            <span className="drawer-dot" style={{ background: meta.color }} />
            <span className="drawer-type-text">{tr(lang, meta.label)}</span>
          </div>
          <button
            className="drawer-close-btn"
            onClick={onClose}
            aria-label={tr(lang, 'Close details panel')}
            title={tr(lang, 'Close (Esc)')}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <h2 className="drawer-title">{title}</h2>
        {altNames && <div className="drawer-alt-names">{altNames}</div>}

        {/* Action Buttons Toolbar */}
        <div className="drawer-actions" role="toolbar" aria-label={tr(lang, 'Place actions')}>
          <button
            className={`drawer-action-btn ${isWatched ? 'active' : ''}`}
            onClick={toggleWatch}
            title={tr(lang, isWatched ? 'Remove from watched list' : 'Add to watched list')}
          >
            <Icon name="star" filled={isWatched} className="action-icon" />
            <span>{tr(lang, isWatched ? 'Watching' : 'Watch')}</span>
          </button>

          <button
            className="drawer-action-btn"
            onClick={copyPermalink}
            title={tr(lang, 'Copy direct link to this water body')}
          >
            <Icon name="link" className="action-icon" />
            <span>{tr(lang, copied ? 'Copied!' : 'Copy link')}</span>
          </button>

          <button
            className={`drawer-action-btn ${showCitation ? 'active' : ''}`}
            onClick={() => setShowCitation(!showCitation)}
            title={tr(lang, 'Show citation for research and reports')}
          >
            <Icon name="quote" className="action-icon" />
            <span>{tr(lang, 'Cite')}</span>
          </button>

          <a
            className="drawer-action-btn"
            href={`https://github.com/iamnelsonizah/QazaqSu-Atlas/issues/new?title=${encodeURIComponent(
              `Field report: ${place.name.en} (${place.id})`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            title={tr(lang, 'Report a correction or field observation on GitHub (needs a GitHub account)')}
          >
            <Icon name="flag" className="action-icon" />
            <span>{tr(lang, 'Report an error')}</span>
          </a>
        </div>

        {showCitation && (
          <div className="drawer-citation-box">
            <div className="citation-text">{citationString}</div>
            <button
              className="citation-copy-btn"
              onClick={async () => {
                await navigator.clipboard.writeText(citationString);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {tr(lang, 'Copy Citation')}
            </button>
          </div>
        )}
      </div>

      {/* Drawer Scrollable Content */}
      <div className="drawer-body">
        {/* Media Gallery / Photo Carousel */}
        {photos.length > 0 && (
          <div className="drawer-gallery">
            <div className="drawer-hero-img-wrap">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || title}
                className="drawer-hero-img"
                loading="lazy"
              />
            </div>

            {activePhoto.caption && (
              <div className="drawer-photo-caption">
                <span>{activePhoto.caption}</span>
                {activePhoto.author && (
                  <span className="photo-credit">
                    {' · '}
                    {activePhoto.sourceUrl ? (
                      <a href={activePhoto.sourceUrl} target="_blank" rel="noopener noreferrer">
                        {activePhoto.author}
                      </a>
                    ) : (
                      activePhoto.author
                    )}
                    {activePhoto.license && ` (${activePhoto.license})`}
                  </span>
                )}
              </div>
            )}

            {/* Thumbnail Strip */}
            {photos.length > 1 && (
              <div className="drawer-thumb-strip" role="tablist" aria-label={tr(lang, 'Photo gallery')}>
                {photos.map((photo, idx) => (
                  <button
                    key={idx}
                    className={`drawer-thumb-btn ${idx === activePhotoIdx ? 'active' : ''}`}
                    onClick={() => setActivePhotoIdx(idx)}
                    role="tab"
                    aria-selected={idx === activePhotoIdx}
                    aria-label={`View photo ${idx + 1}: ${photo.caption || title}`}
                  >
                    <img src={photo.thumbnail || photo.url} alt="" className="drawer-thumb-img" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {aboutText && (
          <div className="about-prose">
            {aboutText.split('\n\n').map((para) => <p key={para}>{para}</p>)}
          </div>
        )}

        <dl className="facts">
          {facts.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <p className="grade-line">{translatedVerification}</p>

        {associated.length > 0 && (
          <section className="drawer-section">
            <h3>{tr(lang, place.type === 'river' ? 'On this river' : 'River')}</h3>
            <ul className="linked-places">
              {associated.map((item) => (
                <li key={item.id}>
                  <button type="button" className="text-link" onClick={() => onSelectPlace?.(item.id)}>{item.name}</button>
                  <span>{item.metricValue}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {showsFlow && <section className="drawer-section">
          <h3>{tr(lang, 'River flow nearby')}</h3>
          {flowLoading ? (
            <p className="muted small">{tr(lang, 'Loading river flow…')}</p>
          ) : flowData?.status === 'ok' && !almostDry ? (
            <>
              <FlowChart
                days={flowData.series.map((d, i) => ({
                  date: d.date,
                  q: i <= flowData.todayIndex ? d.actual : d.median ?? d.actual,
                  p25: d.p25,
                  p75: d.p75,
                }))}
                todayIndex={flowData.todayIndex}
                watchAt={floodPoint?.watchAt}
                warningAt={floodPoint?.warningAt}
                breakDate={floodPoints?.[0]?.breakDate}
                label={nameOf(place, lang)}
                forecastLabel="Forecast (ensemble median)"
                lang={lang}
                height={160}
              />
              <p className="muted small">
                {tr(lang, 'Model estimate in m³/s for the grid cell at')} {flowData.nearestLat.toFixed(2)}° N, {flowData.nearestLon.toFixed(2)}° E (GloFAS, Open-Meteo).
                {place.type === 'dam' ? ` ${tr(lang, 'At a reservoir this is not the outflow from the dam.')}` : ''}
              </p>
            </>
          ) : (
            <p className="muted small">{tr(lang, almostDry ? 'No usable flow figure here. The nearest model grid cell probably misses the river.' : flowData?.status === 'none' ? 'The flow model has no river at this spot.' : 'River flow could not be loaded. Try again in a few minutes.')}</p>
          )}
        </section>}

        <section className="drawer-section">
          <h3>{tr(lang, 'Weather this week')}</h3>
          {weatherLoading ? (
            <p className="muted small">{tr(lang, 'Loading weather…')}</p>
          ) : weatherDays && weatherDays.length > 0 ? (
            <table className="week-table">
              <thead><tr><th><span className="sr-only">{tr(lang, 'Day')}</span></th>{weatherDays.map((w) => <th key={w.date}>{weekday(w.date, lang, 'short')}</th>)}</tr></thead>
              <tbody>
                <tr><th scope="row">{tr(lang, 'High')}</th>{weatherDays.map((w) => <td key={w.date}>{w.tMax != null ? `${w.tMax}°` : '–'}</td>)}</tr>
                <tr><th scope="row">{tr(lang, 'Low')}</th>{weatherDays.map((w) => <td key={w.date}>{w.tMin != null ? `${w.tMin}°` : '–'}</td>)}</tr>
                <tr><th scope="row">{tr(lang, 'mm')}</th>{weatherDays.map((w) => <td key={w.date}>{w.precipMm != null ? formatNumber(w.precipMm, lang) : '–'}</td>)}</tr>
              </tbody>
            </table>
          ) : (
            <p className="muted small">{tr(lang, 'Weather could not be loaded. Try again in a few minutes.')}</p>
          )}
        </section>

        {/* Sources Section */}
        <section className="drawer-section">
          <h3>{tr(lang, 'Sources and links')}</h3>
          <ul className="sources-list">
            <li>
              {isLine
                ? `${tr(lang, 'Line on the map:')} ${tr(lang, place.lineDrawnFrom ?? 'Natural Earth 1:10m rivers (public domain)')}`
                : tr(lang, place.source)}
            </li>
            {place.references?.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noopener noreferrer">
                  {ref.title}{ref.year ? ` (${ref.year})` : ''}
                </a>
              </li>
            ))}
            {place.wikipediaUrl && (
              <li>
                <a href={place.wikipediaUrl} target="_blank" rel="noopener noreferrer">
                  {tr(lang, 'Wikipedia')}
                </a>
              </li>
            )}
            {place.wikidataId && (
              <li>
                <a
                  href={`https://www.wikidata.org/wiki/${place.wikidataId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Wikidata {place.wikidataId}
                </a>
              </li>
            )}
            <li><a href={`https://www.openstreetmap.org/#map=12/${place.lat}/${place.lon}`} target="_blank" rel="noopener noreferrer">OpenStreetMap</a></li>
            <li><a href={`https://www.google.com/maps/@${place.lat},${place.lon},12z/data=!3m1!1e3`} target="_blank" rel="noopener noreferrer">{tr(lang, 'Satellite view')}</a></li>
          </ul>
        </section>
      </div>
    </aside>
  );
}
