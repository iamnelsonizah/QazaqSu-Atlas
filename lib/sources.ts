export type Status = 'Live' | 'Sample data' | 'Needs setup' | 'Link only' | 'Confirm endpoint';
export interface Source { name: string; use: string; url: string; status: Status; how: string }

export const SOURCES: Source[] = [
  { name: 'Global Dam Watch (GRanD, GeoDAR)', use: 'Dams and reservoirs', url: 'https://www.globaldamwatch.org', status: 'Live', how: '24 reservoirs. Capacities and years have not been re-checked against this source; see the level on each place.' },
  { name: 'HydroSHEDS HydroLAKES', use: 'Lakes and reservoirs', url: 'https://www.hydrosheds.org', status: 'Needs setup', how: 'Detailed lakes. Not on the public site yet, which shows Natural Earth lakes instead.' },
  { name: 'OpenStreetMap contributors / Geofabrik', use: 'Major roads, rivers and canals', url: 'https://download.geofabrik.de/asia/kazakhstan.html', status: 'Live', how: 'Motorways down to local connecting roads, rivers and four canals, cut to the national border. Streams are left out. Open Database License (ODbL).' },
  { name: 'Government of Kazakhstan, water concept 2023–2029', use: 'River water and water use by basin', url: 'https://www.gov.kz', status: 'Live', how: 'Average yearly figures for the 8 basins, copied from the published document.' },
  { name: 'Yapiyev, Ongdas, Saidaliyeva, Zhiyenbek (2025)', use: 'Basin outlines', url: 'https://doi.org/10.5281/zenodo.17077776', status: 'Live', how: 'Outlines of the 8 water management basins, simplified for the web. CC BY 4.0. Most edges follow watersheds; some follow region borders.' },
  { name: 'Natural Earth', use: 'Lakes', url: 'https://www.naturalearthdata.com', status: 'Live', how: '44 lakes. Names checked against Wikidata and OpenStreetMap where possible.' },
  { name: 'Basin councils of Kazakhstan', use: 'Basin council offices', url: 'https://www.gov.kz', status: 'Live', how: 'The city where each of the 8 basin inspections has its office.' },
  { name: 'Copernicus EMS GloFAS', use: '100-year flood hazard', url: 'https://global-flood.emergency.copernicus.eu', status: 'Live', how: 'Map tiles drawn by the GloFAS server, layer FloodHazard100y.' },
  { name: 'JRC Global Surface Water', use: 'Water 1984–2021', url: 'https://global-surface-water.appspot.com', status: 'Live', how: 'Map tiles from the JRC server.' },
  { name: 'Compiled for this atlas', use: 'Past large floods', url: 'https://floodobservatory.colorado.edu', status: 'Sample data', how: 'Six events written up from public reporting. The link goes to the Dartmouth Flood Observatory, whose full archive is not loaded yet.' },
  { name: 'IGRAC GGIS', use: 'Aquifers (transboundary)', url: 'https://ggis.un-igrac.org', status: 'Live', how: 'Map tiles drawn by the IGRAC server, 2021 map of transboundary aquifers.' },
  { name: 'BGR WHYMAP', use: 'Groundwater systems', url: 'https://www.whymap.org', status: 'Live', how: 'Map tiles drawn by the BGR server, layer whymap_gwr.' },
  { name: 'Ramsar Sites Information Service', use: 'Wetlands of international importance', url: 'https://rsis.ramsar.org', status: 'Live', how: '10 sites. Site numbers match the register; each position is one point inside a much larger area.' },
  { name: 'NASA GIBS', use: 'Daily satellite imagery', url: 'https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api', status: 'Live', how: 'VIIRS NOAA-20 true colour, yesterday (UTC). No key needed.' },
  { name: 'Open-Meteo Flood API (GloFAS v4)', use: 'Daily modelled river discharge and forecast', url: 'https://open-meteo.com/en/docs/flood-api', status: 'Live', how: 'Loaded when the atlas opens and when Refresh is clicked. Model output, not station readings. Flood levels come from the same model, 1997–2021.' },
  { name: 'Open-Meteo Forecast API', use: 'Rain, snow and temperature', url: 'https://open-meteo.com/en/docs', status: 'Live', how: 'Weather model output for 19 cities and for each place you open. Not rain-gauge readings.' },
  { name: 'Kazhydromet', use: 'Official station observations and warnings', url: 'https://www.kazhydromet.kz/en/hydrological-monitoring/interaktivnaya-karta-gidrologicheskogo-monitoringa', status: 'Link only', how: 'Linked for real station readings. There is no open data feed to load into the atlas.' },
  { name: 'geoBoundaries', use: 'Region boundaries (ADM1)', url: 'https://www.geoboundaries.org', status: 'Live', how: 'Borders from before 2022, so Abai, Jetisu and Ulytau are not drawn separately.' },
  { name: 'MapTiler, Stadia Maps, Protomaps, OpenStreetMap', use: 'Basemaps', url: 'https://www.maptiler.com', status: 'Live', how: 'Background maps. Without a map key the atlas uses OpenStreetMap and Esri tiles.' },
];
