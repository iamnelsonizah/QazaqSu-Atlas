import type { AlertLevel } from './types';

/**
 * Flow (m³/s) that counts as high at each flood-watch point.
 * watch   = median of the yearly peaks 1997–2021: reached about every second year.
 * warning = 80th percentile of the same peaks: reached about one year in five.
 * Made from the GloFAS v4 reanalysis (Open-Meteo Flood API, model consolidated_v4) at the
 * same grid cells the app reads, so model is compared with model. Rebuild with
 * `node scripts/flood-levels.mjs`.
 */
export const FLOOD_LEVELS: Record<string, { watch: number; warning: number }> = {
  'g-oskemen': { watch: 1180, warning: 1540 },
  'g-pavlodar': { watch: 2720, warning: 3580 },
  'g-petropavl': { watch: 484, warning: 1080 },
  'g-astana': { watch: 35, warning: 231 },
  'g-kostanay': { watch: 24, warning: 34 },
  'g-oral': { watch: 1090, warning: 2320 },
  'g-atyrau': { watch: 1110, warning: 2310 },
  'g-kyzylorda': { watch: 1650, warning: 2420 },
  'g-kapchagay': { watch: 2850, warning: 3300 },
  'g-temirtau': { watch: 102, warning: 308 },
  'g-taraz': { watch: 477, warning: 596 },
  'g-aktobe': { watch: 68, warning: 134 },
  'g-kulsary': { watch: 32, warning: 513 },
  'g-atbasar': { watch: 185, warning: 412 },
  'g-torgay': { watch: 314, warning: 750 },
};

/** A doubling within a week also counts, once the peak is at least half the watch level. */
export const FAST_RISE = 2;

export function floodLevel(id: string, peak: number | null, ratio: number | null): AlertLevel {
  const at = FLOOD_LEVELS[id];
  if (!at || peak == null || !Number.isFinite(peak)) return 'nodata';
  if (peak >= at.warning) return 'warning';
  if (peak >= at.watch) return 'watch';
  if (ratio != null && ratio >= FAST_RISE && peak >= at.watch / 2) return 'watch';
  return 'normal';
}

/**
 * The API joins an older model run to the current one. On the joining day most points jump
 * at once, by amounts no weather explains. Returns that day, or null.
 */
export function findModelBreak(series: { time: string[]; q: (number | null)[] }[]): string | null {
  const days = series[0]?.time.length ?? 0;
  let found: string | null = null;
  for (let d = 1; d < days; d++) {
    const jumps = series.filter(({ q }) => {
      const a = q[d - 1];
      const b = q[d];
      return a != null && b != null && Math.max(a, b) > 1 && Math.abs(Math.log((b + 0.1) / (a + 0.1))) > Math.log(1.2);
    }).length;
    if (series.length >= 4 && jumps >= series.length * 0.7) found = series[0].time[d];
  }
  return found;
}
