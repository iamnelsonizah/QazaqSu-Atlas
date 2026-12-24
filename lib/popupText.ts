import type { Lang } from './types';

type Props = Record<string, any>;

/** The name of a mapped lake or river in the chosen language. */
export function featureName(p: Props, lang: Lang): string | undefined {
  return (lang === 'kk' ? p.name_kk : lang === 'ru' ? p.name_ru : p.name_en) || p.name || p.Lake_name || undefined;
}

/** The same name in the other two languages. Reaches without a name of their own have none. */
export function otherNames(p: Props, lang: Lang): string {
  if (!p.basin) return '';
  const shown = featureName(p, lang);
  const others = lang === 'en' ? [p.name_kk, p.name_ru] : lang === 'kk' ? [p.name_ru, p.name_en] : [p.name_kk, p.name_en];
  return others.filter((n) => n && n !== shown).join(' · ');
}

/** Where the outline of a lake comes from. */
export const lakeCredit = (p: Props) => (p.Hylak_id ? 'HydroSHEDS HydroLAKES' : 'Natural Earth');

/** Where a river line comes from. `drawn` is set by scripts/build-kz-hydrography.mjs. */
export function riverCredit(p: Props): string {
  if (p.drawn === 'osm') return 'OpenStreetMap contributors';
  return p.drawn === 'naturalearth' ? 'Natural Earth' : 'HydroSHEDS HydroRIVERS';
}

/** OpenStreetMap road values, in words. */
export const ROAD_CLASS: Record<string, string> = {
  motorway: 'Motorway', trunk: 'Trunk road', primary: 'Primary road', secondary: 'Secondary road', tertiary: 'Tertiary road',
};
export const ROAD_SURFACE: Record<string, string> = {
  asphalt: 'Asphalt', bad: 'Poor', compacted: 'Compacted', concrete: 'Concrete', 'concrete:plates': 'Concrete slabs', dirt: 'Dirt',
  fine_gravel: 'Fine gravel', grass: 'Grass', gravel: 'Gravel', ground: 'Bare ground', 'ground;grass': 'Ground and grass', metal: 'Metal',
  paved: 'Paved', paving_stones: 'Paving stones', sand: 'Sand', unpaved: 'Unpaved',
};
export const ROAD_ONEWAY: Record<string, string> = { yes: 'Yes', no: 'No', alternating: 'Alternating' };
