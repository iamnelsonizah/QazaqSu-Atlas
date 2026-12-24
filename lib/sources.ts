export type Status = 'Live' | 'Sample data' | 'Needs setup' | 'Link only' | 'Confirm endpoint';
export interface Source { name: string; use: string; url: string; status: Status; how: string }

export const SOURCES: Source[] = [
  { name: 'Global Dam Watch (GRanD, GeoDAR)', use: 'Dams and reservoirs', url: 'https://www.globaldamwatch.org', status: 'Live', how: '24 reservoirs. Capacities and years have not been re-checked against this source; see the level on each place.' },
  { name: 'HydroSHEDS HydroRIVERS', use: 'River network', url: 'https://www.hydrosheds.org', status: 'Live', how: 'River lines south of 51.5° N and east of 58° E only. Elsewhere the map shows only the named rivers from Natural Earth and OpenStreetMap. River tracing needs the detailed network, which is not on the public site yet.' },
  { name: 'HydroSHEDS HydroLAKES', use: 'Lakes and reservoirs', url: 'https://www.hydrosheds.org', status: 'Needs setup', how: 'Detailed lakes. Not on the public site yet, which shows Natural Earth lakes instead.' },
  { name: 'OpenStreetMap contributors / Geofabrik', use: 'Major roads, named rivers and canals', url: 'https://download.geofabrik.de/asia/kazakhstan.html', status: 'Live', how: 'Motorways down to local connecting roads, 33 named rivers and four canals, cut to the national border. Open Database License (ODbL).' },
  { name: 'Government of Kazakhstan, water concept 2023–2029', use: 'River water and water use by basin', url: 'https://www.gov.kz', status: 'Live', how: 'Average yearly figures for the 8 basins, copied from the published document.' },
  { name: 'Yapiyev, Ongdas, Saidaliyeva, Zhiyenbek (2025)', use: 'Basin outlines', url: 'https://doi.org/10.5281/zenodo.17077776', status: 'Live', how: 'Outlines of the 8 water management basins, simplified for the web. CC BY 4.0. Most edges follow watersheds; some follow region borders.' },
  { name: 'Natural Earth', use: 'Lakes and six main rivers', url: 'https://www.naturalearthdata.com', status: 'Live', how: '44 lakes, and the Irtysh, Syr Darya, Ural, Ishim, Tobol and Ili. Names checked against Wikidata and OpenStreetMap where possible.' },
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

/** Exhibit B of the HydroSHEDS version 1 licence. Shown word for word, so it is not translated. */
export const HYDROSHEDS_NOTICE = 'This product QazaqSu Atlas incorporates data from the HydroSHEDS version 1 database which is © World Wildlife Fund, Inc. (2006-2022) and has been used herein under license. WWF has not evaluated the data as altered and incorporated within QazaqSu Atlas, and therefore gives no warranty regarding its accuracy, completeness, currency or suitability for any particular purpose. Portions of the HydroSHEDS v1 database incorporate data which are the intellectual property rights of © USGS (2006-2008), NASA (2000-2005), ESRI (1992-1998), CIAT (2004-2006), UNEP-WCMC (1993), WWF (2004), Commonwealth of Australia (2007), and Her Royal Majesty and the British Crown and are used under license. The HydroSHEDS v1 database and more information are available at https://www.hydrosheds.org.';
export const HYDROSHEDS_CITATIONS = [
  'Lehner, B., Verdin, K., Jarvis, A. (2008): New global hydrography derived from spaceborne elevation data. Eos, Transactions, AGU, 89(10): 93-94.',
  'Lehner, B., Grill G. (2013): Global river hydrography and network routing: baseline data and new approaches to study the world’s large river systems. Hydrological Processes, 27(15): 2171–2186.',
];
