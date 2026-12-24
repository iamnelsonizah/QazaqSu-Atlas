import type { FC } from './types';

/**
 * Six past floods, written up for this atlas from public reporting. Not an archive extract.
 * Dot sizes are only for legibility; they do not measure extent.
 */
export const PAST_FLOODS: FC = {
  type: 'FeatureCollection',
  features: [
    f('2024 spring floods: Ural at Oral', 51.23, 51.37, 2024, 'West Kazakhstan', 'Snowmelt flooding across northern and western Kazakhstan. Tens of thousands of people were evacuated.', 'B', 14),
    f('2024 spring floods: Aktobe region', 50.28, 57.2, 2024, 'Aktobe', 'Part of the same 2024 spring snowmelt event.', 'B', 11),
    f('2024 spring floods: Tobol at Kostanay', 53.2, 63.6, 2024, 'Kostanay', 'Part of the same 2024 spring snowmelt event.', 'B', 12),
    f('2024 spring floods: Ishim at Petropavl', 54.87, 69.15, 2024, 'North Kazakhstan', 'Part of the same 2024 spring snowmelt event.', 'B', 12),
    f('2010 Kyzylagash dam failure', 45.4, 79.3, 2010, 'Jetisu', 'An earth dam failed during the spring melt. People died and homes were destroyed. The location is approximate.', 'C', 9, true),
    f('1973 Kishi Almaty mudflow', 43.16, 77.06, 1973, 'Almaty city', 'A mudflow from a glacial lake above Almaty, stopped by the Medeu dam.', 'B', 10),
  ],
};

function f(name: string, lat: number, lon: number, year: number, region: string, note: string, verification: string, r: number, approx = false): GeoJSON.Feature {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [lon, lat] },
    properties: { name, year, region, note, verification, r, approx: approx ? 1 : 0 },
  };
}
