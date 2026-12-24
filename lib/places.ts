import type { Basin, FloodPoint, Lang, Place, PlaceType, Verification } from './types';
import { formatNumber, tr } from './i18n';

export const TYPE_META: Record<PlaceType, { label: string; plural: string; color: string }> = {
  dam: { label: 'Dam or reservoir', plural: 'Dams and reservoirs', color: '#1d4e89' },
  lake: { label: 'Lake or sea', plural: 'Lakes and seas', color: '#2a8c8c' },
  river: { label: 'River', plural: 'Rivers', color: '#4a8fd0' },
  canal: { label: 'Canal', plural: 'Canals', color: '#6f97ab' },
  glacier: { label: 'Glacier or mountain station', plural: 'Glaciers and mountain stations', color: '#8fb6d6' },
  ramsar: { label: 'Ramsar wetland', plural: 'Ramsar wetlands', color: '#a8527a' },
  gauge: { label: 'Flood-watch point', plural: 'Flood-watch points', color: '#c26b1a' },
  basinhq: { label: 'Basin council HQ', plural: 'Basin councils (HQ)', color: '#3b4650' },
};
export const TYPE_ORDER: PlaceType[] = ['dam', 'lake', 'river', 'canal', 'glacier', 'ramsar', 'gauge', 'basinhq'];

const mk = (
  type: PlaceType,
  id: string,
  names: [string, string, string],
  lat: number,
  lon: number,
  region: string,
  basin: Basin,
  verification: Verification,
  source: string,
  extra: Partial<Place> = {},
): Place => ({
  id,
  type,
  name: { en: names[0], kk: names[1], ru: names[2] },
  lat,
  lon,
  region,
  basin,
  verification,
  source,
  ...extra,
});

const GDW = 'Global Dam Watch (GRanD/GeoDAR), Ministry of Water Resources and Irrigation';
const NE = 'Natural Earth, HydroSHEDS';
const RSIS = 'Ramsar Sites Information Service (RSIS)';
const OM = 'Open-Meteo Flood API (GloFAS-based)';
/** Positions of these dams and lakes follow OpenStreetMap (checked December 2026): Astana, Bogen, Kurty, Bestobe, Badam, Kokaral, Seletyteniz, Tengiz. */
const BAS = 'Ministry of Water Resources and Irrigation (basin councils)';

export const PLACES: Place[] = [
  // =========================================================================
  // ---- Dams and reservoirs (capacity in km³) ----
  // =========================================================================
  mk('dam', 'dam-bukhtarma', ['Bukhtarma Reservoir', 'Бұқтырма су қоймасы', 'Бухтарминское водохранилище'], 49.656, 83.348, 'East Kazakhstan', 'Ertis', 'B', GDW, {
    size: 49.8,
    sizeUnit: 'km³',
    year: 1960,
    drainageType: 'exorheic',
  }),
  mk('dam', 'dam-kapchagay', ['Kapchagay Reservoir', 'Қапшағай су қоймасы', 'Капшагайское водохранилище'], 43.922, 77.104, 'Almaty', 'Balkhash-Alakol', 'B', GDW, {
    size: 28.1,
    sizeUnit: 'km³',
    year: 1970,
    drainageType: 'endorheic',
  }),
  mk('dam', 'dam-shardara', ['Shardara Reservoir', 'Шардара су қоймасы', 'Шардаринское водохранилище'], 41.243, 67.960, 'Turkistan', 'Aral-Syrdarya', 'B', GDW, {
    size: 5.2,
    sizeUnit: 'km³',
    year: 1965,
    drainageType: 'endorheic',
  }),
  mk('dam', 'dam-shulbinsk', ['Shulbinsk Reservoir', 'Шүлбі су қоймасы', 'Шульбинское водохранилище'], 50.400, 81.070, 'Abai', 'Ertis', 'B', GDW, {
    size: 2.39,
    sizeUnit: 'km³',
    year: 1987,
    drainageType: 'exorheic',
  }),
  mk('dam', 'dam-karatomar', ['Karatomar Reservoir', 'Қаратомар су қоймасы', 'Каратомарское водохранилище'], 52.909, 63.051, 'Kostanay', 'Tobyl-Torgay', 'B', GDW, {
    size: 1.38,
    sizeUnit: 'km³',
    year: 1965,
    drainageType: 'exorheic',
  }),
  mk('dam', 'dam-verkhne-tobol', ['Upper Tobol Reservoir', 'Жоғарғы Тобыл су қоймасы', 'Верхнетобольское водохранилище'], 52.519, 62.334, 'Kostanay', 'Tobyl-Torgay', 'B', GDW, {
    size: 0.82,
    sizeUnit: 'km³',
    year: 1977,
    drainageType: 'exorheic',
  }),
  mk('dam', 'dam-sergeevka', ['Sergeyevka Reservoir', 'Сергеевка су қоймасы', 'Сергеевское водохранилище'], 53.872, 67.435, 'North Kazakhstan', 'Esil', 'B', GDW, {
    size: 0.693,
    sizeUnit: 'km³',
    year: 1969,
    drainageType: 'exorheic',
  }),
  mk('dam', 'dam-ustkam', ['Ust-Kamenogorsk Reservoir', 'Өскемен су қоймасы', 'Усть-Каменогорское водохранилище'], 49.903, 82.719, 'East Kazakhstan', 'Ertis', 'B', GDW, {
    size: 0.655,
    sizeUnit: 'km³',
    year: 1952,
    drainageType: 'exorheic',
  }),
  mk('dam', 'dam-tashotkel', ['Tashotkel Reservoir', 'Тасөткел су қоймасы', 'Ташуткульское водохранилище'], 43.381, 73.877, 'Jambyl', 'Shu-Talas', 'B', GDW, {
    size: 0.62,
    sizeUnit: 'km³',
    year: 1974,
    drainageType: 'endorheic',
  }),
  mk('dam', 'dam-astana', ['Astana (Vyacheslavskoye) Reservoir', 'Астана (Вячеслав) су қоймасы', 'Астанинское (Вячеславское) водохранилище'], 50.964, 72.222, 'Akmola', 'Esil', 'B', GDW, {
    size: 0.411,
    sizeUnit: 'km³',
    year: 1970,
    drainageType: 'exorheic',
  }),
  mk('dam', 'dam-bogen', ['Bogen Reservoir', 'Бөген су қоймасы', 'Богенское водохранилище'], 42.739, 69.065, 'Turkistan', 'Aral-Syrdarya', 'B', GDW, {
    size: 0.37,
    sizeUnit: 'km³',
    year: 1967,
    drainageType: 'endorheic',
  }),
  mk('dam', 'dam-bartogay', ['Bartogay Reservoir', 'Бартоғай су қоймасы', 'Бартогайское водохранилище'], 43.368, 78.495, 'Almaty', 'Balkhash-Alakol', 'B', GDW, {
    size: 0.32,
    sizeUnit: 'km³',
    year: 1983,
  }),
  mk('dam', 'dam-kengir', ['Kengir Reservoir', 'Кеңгір су қоймасы', 'Кенгирское водохранилище'], 47.794, 67.739, 'Ulytau', 'Nura-Sarysu', 'B', GDW, {
    size: 0.319,
    sizeUnit: 'km³',
    year: 1952,
  }),
  mk('dam', 'dam-kargaly', ['Kargaly Reservoir', 'Қарғалы су қоймасы', 'Каргалинское водохранилище'], 50.642, 57.803, 'Aktobe', 'Zhayik-Caspian', 'B', GDW, {
    size: 0.28,
    sizeUnit: 'km³',
    year: 1975,
  }),
  mk('dam', 'dam-samarkand', ['Samarkand Reservoir', 'Самарқанд су қоймасы', 'Самаркандское водохранилище'], 50.070, 72.930, 'Karaganda', 'Nura-Sarysu', 'B', GDW, {
    size: 0.254,
    sizeUnit: 'km³',
    year: 1941,
  }),
  mk('dam', 'dam-aktobe', ['Aktobe Reservoir', 'Ақтөбе су қоймасы', 'Актюбинское водохранилище'], 50.234, 57.298, 'Aktobe', 'Zhayik-Caspian', 'B', GDW, {
    size: 0.245,
    sizeUnit: 'km³',
    year: 1988,
  }),
  mk('dam', 'dam-selety', ['Selety Reservoir', 'Сілеті су қоймасы', 'Селетинское водохранилище'], 52.148, 72.735, 'Akmola', 'Esil', 'B', GDW, {
    size: 0.23,
    sizeUnit: 'km³',
    year: 1965,
  }),
  mk('dam', 'dam-ters', ['Ters-Ashchibulak Reservoir', 'Теріс-Ащыбұлақ су қоймасы', 'Терс-Ащибулакское водохранилище'], 42.680, 70.956, 'Jambyl', 'Shu-Talas', 'B', GDW, {
    size: 0.158,
    sizeUnit: 'km³',
    year: 1963,
  }),
  // C: no second source found for the location or capacity
  mk('dam', 'dam-yntymak', ['Yntymak Reservoir', 'Ынтымақ су қоймасы', 'Интумакское водохранилище'], 50.102, 72.920, 'Karaganda', 'Nura-Sarysu', 'C', GDW, {
    approx: true,
    size: 0.14,
    sizeUnit: 'km³',
    year: 1987,
  }),
  mk('dam', 'dam-kurty', ['Kurty Reservoir', 'Күрті су қоймасы', 'Куртинское водохранилище'], 43.824, 76.355, 'Almaty', 'Balkhash-Alakol', 'B', GDW, {
    size: 0.12,
    sizeUnit: 'km³',
    year: 1967,
  }),
  mk('dam', 'dam-bestobe', ['Bestobe (Moinak HPP) Reservoir', 'Бестөбе су қоймасы (Мойнақ СЭС)', 'Бестобинское водохранилище (Мойнакская ГЭС)'], 43.015, 78.863, 'Almaty', 'Balkhash-Alakol', 'B', GDW, {
    size: 0.09,
    sizeUnit: 'km³',
    year: 2012,
  }),
  mk('dam', 'dam-badam', ['Badam Reservoir', 'Бадам су қоймасы', 'Бадамское водохранилище'], 42.217, 69.765, 'Turkistan', 'Aral-Syrdarya', 'B', GDW, {
    size: 0.0615,
    sizeUnit: 'km³',
    year: 1974,
  }),
  // C: no second source found for the location or capacity
  mk('dam', 'dam-kyzylagash', ['Kyzylagash Dam (Reconstructed)', 'Қызылағаш бөгеті (қайта салынған)', 'Кызылагашская плотина (восстановленная)'], 45.340, 78.895, 'Jetisu', 'Balkhash-Alakol', 'C', GDW, {
    approx: true,
    size: 0.042,
    sizeUnit: 'km³',
    year: 2019,
  }),
  mk('dam', 'dam-kokaral', ['Kokaral Dam', 'Көкарал бөгеті', 'Кокаральская плотина'], 46.109, 60.763, 'Kyzylorda', 'Aral-Syrdarya', 'B', GDW, {
    year: 2005,
    drainageType: 'endorheic',
  }),

  // =========================================================================
  // ---- Lakes and seas (surface area in km²) ----
  // =========================================================================
  mk('lake', 'lake-caspian', ['Caspian Sea', 'Каспий теңізі', 'Каспийское море'], 44.0, 50.8, 'Mangystau', 'Zhayik-Caspian', 'B', NE, {
    size: 371000,
    sizeUnit: 'km²',
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-balkhash', ['Lake Balkhash', 'Балқаш көлі', 'озеро Балхаш'], 46.5, 74.5, 'Karaganda', 'Balkhash-Alakol', 'B', NE, {
    size: 16400,
    sizeUnit: 'km²',
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-aral', ['North Aral Sea', 'Солтүстік Арал теңізі (Кіші Арал)', 'Северное Аральское море'], 46.5, 61.0, 'Kyzylorda', 'Aral-Syrdarya', 'B', NE, {
    size: 3300,
    sizeUnit: 'km²',
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-alakol', ['Lake Alakol', 'Алакөл', 'озеро Алаколь'], 46.1, 81.8, 'Jetisu', 'Balkhash-Alakol', 'B', NE, {
    size: 2650,
    sizeUnit: 'km²',
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-zaysan', ['Lake Zaysan', 'Зайсан көлі', 'озеро Зайсан'], 48.0, 84.0, 'East Kazakhstan', 'Ertis', 'B', NE, {
    size: 1810,
    sizeUnit: 'km²',
    drainageType: 'exorheic',
  }),
  mk('lake', 'lake-tengiz', ['Lake Tengiz', 'Теңіз көлі', 'озеро Тенгиз'], 50.445, 68.910, 'Akmola', 'Nura-Sarysu', 'B', NE, {
    size: 1590,
    sizeUnit: 'km²',
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-sasykkol', ['Lake Sasykkol', 'Сасықкөл', 'озеро Сасыколь'], 46.58, 80.95, 'Jetisu', 'Balkhash-Alakol', 'B', NE, {
    size: 736,
    sizeUnit: 'km²',
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-seletyteniz', ['Lake Seletyteniz', 'Сілетітеңіз', 'озеро Селетытениз'], 53.250, 73.247, 'North Kazakhstan', 'Esil', 'B', NE, {
    size: 780,
    sizeUnit: 'km²',
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-markakol', ['Lake Markakol', 'Марқакөл', 'озеро Маркаколь'], 48.75, 85.75, 'East Kazakhstan', 'Ertis', 'B', NE, {
    size: 455,
    sizeUnit: 'km²',
    drainageType: 'exorheic',
  }),
  mk('lake', 'lake-burabay', ['Lake Burabay (Borovoe)', 'Бурабай көлі', 'озеро Боровое'], 53.08, 70.3, 'Akmola', 'Esil', 'B', NE, {
    size: 10.5,
    sizeUnit: 'km²',
    drainageType: 'exorheic',
  }),
  // C: no second source checked
  mk('lake', 'lake-kolsai', ['Kolsai Lakes', 'Қөлсай көлдері', 'озёра Кольсай'], 42.98, 78.33, 'Almaty', 'Balkhash-Alakol', 'C', NE, {
    drainageType: 'endorheic',
  }),
  mk('lake', 'lake-bao', ['Big Almaty Lake', 'Үлкен Алматы көлі', 'Большое Алматинское озеро'], 43.05, 76.99, 'Almaty city', 'Balkhash-Alakol', 'B', NE, {
    drainageType: 'endorheic',
  }),

  // =========================================================================
  // ---- Rivers (total length in km) ----
  // =========================================================================
  mk('river', 'river-irtysh', ['Irtysh River (Ertis)', 'Ертіс өзені', 'река Иртыш'], 52.3, 76.95, 'Pavlodar', 'Ertis', 'B', NE, {
    size: 4248,
    sizeUnit: 'km',
    lengthKm: 4248,
    lengthKzKm: 1700,
    regionsCrossed: 'East Kazakhstan; Abai; Pavlodar',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Irtysh',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikidataId: 'Q128102',
    drainageType: 'exorheic',
  }),
  mk('river', 'river-syrdarya', ['Syr Darya River', 'Сырдария өзені', 'река Сырдарья'], 44.85, 65.5, 'Kyzylorda', 'Aral-Syrdarya', 'B', NE, {
    size: 2212,
    sizeUnit: 'km',
    lengthKm: 2212,
    lengthKzKm: 1400,
    regionsCrossed: 'Turkistan; Kyzylorda',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Syr_Darya',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikidataId: 'Q483159',
    drainageType: 'endorheic',
    references: [
      { title: 'World Bank: Syr Darya Control & Northern Aral Sea Phase I Project (P046045)', url: 'https://projects.worldbank.org/en/projects-operations/project-detail/P046045?lang=en' },
    ],
  }),
  mk('river', 'river-ural', ['Ural River (Zhayik)', 'Жайық өзені', 'река Урал (Жайык)'], 51.23, 51.37, 'West Kazakhstan', 'Zhayik-Caspian', 'B', NE, {
    size: 2428,
    sizeUnit: 'km',
    lengthKm: 2428,
    lengthKzKm: 1082,
    regionsCrossed: 'West Kazakhstan; Atyrau',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Ural_(river)',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikidataId: 'Q80240',
    drainageType: 'endorheic',
    references: [
      { title: 'NASA Earth Observatory: Spring Floods Sweep Across Central Asia', url: 'https://science.nasa.gov/earth/earth-observatory/spring-floods-sweep-across-central-asia-152689', year: '2024' },
    ],
  }),
  mk('river', 'river-ishim', ['Ishim River (Esil)', 'Есіл өзені', 'река Ишим (Есиль)'], 51.15, 71.4, 'Akmola', 'Esil', 'B', NE, {
    size: 2450,
    sizeUnit: 'km',
    lengthKm: 2450,
    lengthKzKm: 1400,
    regionsCrossed: 'Karaganda; Akmola; Astana; North Kazakhstan',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Ishim_(river)',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikidataId: 'Q191524',
    drainageType: 'exorheic',
    references: [
      { title: 'NASA Earth Observatory: Spring Floods Sweep Across Central Asia', url: 'https://science.nasa.gov/earth/earth-observatory/spring-floods-sweep-across-central-asia-152689', year: '2024' },
    ],
  }),
  mk('river', 'river-tobol', ['Tobol River (Tobyl)', 'Тобыл өзені', 'река Тобол'], 53.2, 63.6, 'Kostanay', 'Tobyl-Torgay', 'B', NE, {
    size: 1591,
    sizeUnit: 'km',
    lengthKm: 1591,
    lengthKzKm: 800,
    regionsCrossed: 'Kostanay',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Tobol',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikidataId: 'Q124653',
    drainageType: 'exorheic',
    references: [
      { title: 'NASA Earth Observatory: Spring Floods Sweep Across Central Asia', url: 'https://science.nasa.gov/earth/earth-observatory/spring-floods-sweep-across-central-asia-152689', year: '2024' },
    ],
  }),
  mk('river', 'river-ili', ['Ili River (Ile)', 'Іле өзені', 'река Или'], 44.176, 76.935, 'Almaty', 'Balkhash-Alakol', 'B', NE, {
    size: 1439,
    sizeUnit: 'km',
    lengthKm: 1439,
    lengthKzKm: 815,
    regionsCrossed: 'Almaty; Jetisu',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Ili_(river)',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikidataId: 'Q192567',
    drainageType: 'endorheic',
    references: [
      { title: 'Yang et al., Hydrology and Earth System Sciences: Disentangling the key drivers of water balance in Central Asia’s Lake Balkhash', url: 'https://hess.copernicus.org/articles/30/4271/2026/', year: '2026' },
    ],
  }),
  mk('river', 'river-chu', ['Chu River (Shu)', 'Шу өзені', 'река Чу (Шу)'], 43.6, 73.75, 'Jambyl', 'Shu-Talas', 'B', NE, {
    size: 1186,
    sizeUnit: 'km',
    lengthKm: 1186,
    lengthKzKm: 800,
    regionsCrossed: 'Jambyl',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Chu_(river)',
    wikidataId: 'Q524206',
    drainageType: 'endorheic',
    references: [
      { title: 'UN News: In Central Asia, UN-backed water project paves the way for further cooperation (Chu-Talas Rivers Commission)', url: 'https://news.un.org/en/story/2006/07/186892', year: '2006' },
    ],
  }),
  mk('river', 'river-talas', ['Talas River', 'Талас өзені', 'река Талас'], 42.9, 71.37, 'Jambyl', 'Shu-Talas', 'B', NE, {
    size: 661,
    sizeUnit: 'km',
    lengthKm: 661,
    lengthKzKm: 453,
    regionsCrossed: 'Jambyl',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Talas_(river)',
    wikidataId: 'Q745859',
    drainageType: 'endorheic',
    references: [
      { title: 'UN News: In Central Asia, UN-backed water project paves the way for further cooperation (Chu-Talas Rivers Commission)', url: 'https://news.un.org/en/story/2006/07/186892', year: '2006' },
    ],
  }),
  mk('river', 'river-nura', ['Nura River', 'Нұра өзені', 'река Нура'], 50.05, 72.95, 'Karaganda', 'Nura-Sarysu', 'B', NE, {
    size: 978,
    sizeUnit: 'km',
    lengthKm: 978,
    lengthKzKm: 978,
    regionsCrossed: 'Karaganda; Akmola',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Nura_(river)',
    wikidataId: 'Q1817051',
    drainageType: 'endorheic',
    references: [
      { title: 'World Bank: Nura River Clean-Up Project (P059803)', url: 'https://projects.worldbank.org/en/projects-operations/project-detail/P059803', year: '2003' },
    ],
  }),
  // C: length is 761 km here, 671 km on English and 800 km on Russian Wikipedia
  mk('river', 'river-sarysu', ['Sarysu River', 'Сарысу өзені', 'река Сарысу'], 47.611, 68.529, 'Ulytau', 'Nura-Sarysu', 'C', NE, {
    size: 761,
    sizeUnit: 'km',
    lengthKm: 761,
    lengthKzKm: 761,
    regionsCrossed: 'Karaganda; Ulytau; Kyzylorda',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Sarysu_(river)',
    wikidataId: 'Q706980',
    drainageType: 'endorheic',
    references: [
      { title: 'Bulletin of the L.N. Gumilyov Eurasian National University: Modelling of water balance elements in the Sarysu River basin', url: 'https://bulchmed.enu.kz/index.php/bulchmed/article/view/492', year: '2025' },
    ],
  }),
  mk('river', 'river-emba', ['Emba River (Zhem)', 'Жем өзені', 'река Эмба (Жем)'], 48.8, 58.1, 'Aktobe', 'Zhayik-Caspian', 'B', NE, {
    size: 712,
    sizeUnit: 'km',
    lengthKm: 712,
    lengthKzKm: 712,
    regionsCrossed: 'Aktobe; Atyrau',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Emba_(river)',
    wikidataId: 'Q517670',
    drainageType: 'endorheic',
    references: [
      { title: 'Journal of Geography and Environmental Management: Assessment of changes in river runoff Zhem and Oyil', url: 'https://doi.org/10.26577/JGEM.2022.v66.i3.03', year: '2022' },
    ],
  }),
  mk('river', 'river-karatal', ['Karatal River', 'Қаратал өзені', 'река Каратал'], 45.3, 78.0, 'Jetisu', 'Balkhash-Alakol', 'B', NE, {
    size: 390,
    sizeUnit: 'km',
    lengthKm: 390,
    lengthKzKm: 390,
    regionsCrossed: 'Jetisu',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Karatal',
    wikidataId: 'Q1429523',
    drainageType: 'endorheic',
    references: [
      { title: 'Kaldybayev et al., Arabian Journal of Geosciences: Runoff response to the glacier shrinkage in the Karatal river basin, Kazakhstan', url: 'https://doi.org/10.1007/s12517-015-2106-y', year: '2016' },
      { title: 'Kaldybayev et al., Annals of Glaciology: Glacier change in the Karatal river basin, Zhetysu (Dzhungar) Alatau, Kazakhstan', url: 'https://doi.org/10.3189/2016AoG71A005', year: '2016' },
    ],
  }),
  mk('river', 'river-charyn', ['Charyn River', 'Шарын өзені', 'река Чарын'], 43.4, 79.1, 'Almaty', 'Balkhash-Alakol', 'B', NE, {
    size: 427,
    sizeUnit: 'km',
    lengthKm: 427,
    lengthKzKm: 427,
    regionsCrossed: 'Almaty',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Charyn_River',
    wikidataId: 'Q2995415',
    drainageType: 'endorheic',
    references: [
      { title: 'UNESCO Man and the Biosphere Programme: Charyn', url: 'https://www.unesco.org/en/mab/charyn' },
    ],
  }),
  // =========================================================================
  // ---- Strategic Inter-Basin Transfer Canals ----
  // =========================================================================
  mk('canal', 'canal-satpayev', ['Kanysh Satpayev Canal', 'Қаныш Сәтбаев атындағы канал', 'Канал имени Каныша Сатпаева'], 51.691, 74.614, 'Karaganda', 'Ertis', 'B', BAS, {
    size: 458,
    sizeUnit: 'km',
    lengthKm: 458,
    lengthKzKm: 458,
    canalCapacityM3s: 75,
    pumpingStations: 22,
    regionsCrossed: 'Pavlodar; Karaganda',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://en.wikipedia.org/wiki/Irtysh%E2%80%93Karaganda_Canal',
    wikidataId: 'Q588769',
    drainageType: 'endorheic',
  }),
  mk('canal', 'canal-bak', ['Great Almaty Canal (BAK)', 'Д. Қонаев атындағы Үлкен Алматы каналы (ҮАК)', 'Большой Алматинский канал (БАК)'], 43.48, 77.867, 'Almaty', 'Balkhash-Alakol', 'B', BAS, {
    size: 168,
    sizeUnit: 'km',
    lengthKm: 168,
    lengthKzKm: 168,
    canalCapacityM3s: 30,
    regionsCrossed: 'Almaty Region; Almaty city',
    lineDrawnFrom: 'OpenStreetMap contributors',
    wikipediaUrl: 'https://ru.wikipedia.org/wiki/%D0%91%D0%BE%D0%BB%D1%8C%D1%88%D0%BE%D0%B9_%D0%90%D0%BB%D0%BC%D0%B0%D1%82%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%B0%D0%BD%D0%B0%D0%BB',
    wikidataId: 'Q12577419',
    drainageType: 'endorheic',
  }),
  // B: location, the 16 km length and the capacity match Russian Wikipedia (December 2026)
  mk('canal', 'canal-koksaray', ['Koksaray Flood Regulator', 'Көксарай су реттегіші', 'Коксарайский контррегулятор'], 42.228, 68.304, 'Turkistan', 'Aral-Syrdarya', 'B', BAS, {
    size: 16,
    sizeUnit: 'km',
    lengthKm: 16,
    lengthKzKm: 16,
    canalCapacityM3s: 500,
    lineDrawnFrom: 'OpenStreetMap contributors',
    regionsCrossed: 'Turkistan',
    wikipediaUrl: 'https://ru.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BA%D1%81%D0%B0%D1%80%D0%B0%D0%B9%D1%81%D0%BA%D0%BE%D0%B5_%D0%B2%D0%BE%D0%B4%D0%BE%D1%85%D1%80%D0%B0%D0%BD%D0%B8%D0%BB%D0%B8%D1%89%D0%B5',
    wikidataId: 'Q4227440',
    drainageType: 'endorheic',
  }),
  // B: location and length match Wikipedia, which gives 194 to 200 km (December 2026). No source found for the capacity
  mk('canal', 'canal-arys-turkistan', ['Arys–Turkistan Irrigation Canal', 'Арыс–Түркістан каналы', 'Арыс-Туркестанский канал'], 42.523, 69.057, 'Turkistan', 'Aral-Syrdarya', 'B', BAS, {
    size: 195,
    sizeUnit: 'km',
    lengthKm: 195,
    lengthKzKm: 195,
    canalCapacityM3s: 45,
    lineDrawnFrom: 'OpenStreetMap contributors',
    regionsCrossed: 'Turkistan',
    wikipediaUrl: 'https://ru.wikipedia.org/wiki/%D0%90%D1%80%D1%8B%D1%81-%D0%A2%D1%83%D1%80%D0%BA%D0%B5%D1%81%D1%82%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D0%B0%D0%BD%D0%B0%D0%BB',
    wikidataId: 'Q12530052',
    drainageType: 'endorheic',
  }),

  // =========================================================================
  // ---- Glacial Water Towers & WGMS Alpine Monitoring ----
  // =========================================================================
  mk('glacier', 'glacier-tuyuksu', ['Tuyuksu Glacier', 'Тұйықсу мұздығы', 'ледник Туюксу'], 43.05, 77.08, 'Almaty city', 'Balkhash-Alakol', 'B', 'WGMS & Institute of Geography', {
    size: 2.3,
    sizeUnit: 'km²',
    elevationM: 3478,
    elevationTopM: 4219,
    wgmsId: '817',
    drainageType: 'endorheic',
    references: [
      { title: 'WGMS: Mass Balance Factsheet for the Tsentralniy Tuyuksuyskiy glacier, Tien Shan', url: 'https://wgms.ch/products_ref_glaciers/tuyuksuyskiy/' },
    ],
  }),
  // C: no second source found
  mk('glacier', 'glacier-mynzhylki', ['Mynzhylki weather station', 'Мыңжылқы метеостансасы', 'метеостанция Мынжылки'], 43.08, 77.08, 'Almaty city', 'Balkhash-Alakol', 'C', 'Kazhydromet & Kazselezashchita', {
    elevationM: 3017,
    drainageType: 'endorheic',
  }),
  mk('glacier', 'glacier-khan-tengri', ['Khan Tengri and Northern Inylchek Glacier', 'Хан Тәңірі және Солтүстік Еңілшек мұздығы', 'Пик Хан-Тенгри и ледник Северный Иныльчек'], 42.21, 80.17, 'Almaty', 'Balkhash-Alakol', 'B', 'Institute of Geography & Water Security', {
    elevationM: 7010,
    drainageType: 'endorheic',
  }),

  // =========================================================================
  // ---- Official Ramsar Wetlands of International Importance (RSIS) ----
  // =========================================================================
  mk('ramsar', 'ramsar-korgalzhyn', ['Tengiz-Korgalzhyn Lake System', 'Теңіз-Қорғалжын көлдер жүйесі', 'Тенгиз-Коргалжынская система озёр'], 50.417, 69.250, 'Akmola', 'Nura-Sarysu', 'B', RSIS, {
    size: 3533.4,
    sizeUnit: 'km²',
    year: 1976,
  }),
  mk('ramsar', 'ramsar-irgiz-turgay', ['Lakes of the Lower Turgay and Irgiz', 'Ырғыз-Торғай көлдер жүйесі', 'Озёра в низовьях рек Иргиз и Тургай'], 48.700, 62.183, 'Aktobe', 'Tobyl-Torgay', 'B', RSIS, {
    size: 3480.0,
    sizeUnit: 'km²',
    year: 1976,
  }),
  mk('ramsar', 'ramsar-ural-delta', ['Ural River Delta and Caspian coast', 'Жайық өзенінің атырауы және Каспий жағалауы', 'Дельта реки Урал и прилегающее побережье Каспийского моря'], 46.967, 51.750, 'Atyrau', 'Zhayik-Caspian', 'B', RSIS, {
    size: 1115.0,
    sizeUnit: 'km²',
    year: 2009,
  }),
  mk('ramsar', 'ramsar-koibagar', ['Koibagar-Tyuntyugur Lake System', 'Қойбағар-Тімтуір көлдер жүйесі', 'Койбагар-Тюнтюгурская система озёр'], 52.650, 65.750, 'Kostanay', 'Tobyl-Torgay', 'B', RSIS, {
    size: 580.0,
    sizeUnit: 'km²',
    year: 2009,
  }),
  mk('ramsar', 'ramsar-kulykol', ['Kulykol-Taldykol Lake System', 'Қулыкөл-Талдыкөл көлдер жүйесі', 'Кулыколь-Талдыкольская система озёр'], 51.383, 61.867, 'Kostanay', 'Tobyl-Torgay', 'B', RSIS, {
    size: 83.0,
    sizeUnit: 'km²',
    year: 2009,
  }),
  mk('ramsar', 'ramsar-zharsor-urkash', ['Zharsor-Urkash Lake System', 'Жарсор-Орқаш көлдер жүйесі', 'Жарсор-Уркашская система озёр'], 51.367, 62.800, 'Kostanay', 'Tobyl-Torgay', 'B', RSIS, {
    size: 412.5,
    sizeUnit: 'km²',
    year: 2009,
  }),
  mk('ramsar', 'ramsar-naurzum', ['Naurzum Lake System', 'Наурызым көлдер жүйесі', 'Наурзумская система озёр'], 51.533, 64.433, 'Kostanay', 'Tobyl-Torgay', 'B', RSIS, {
    size: 1397.1,
    sizeUnit: 'km²',
    year: 2009,
  }),
  mk('ramsar', 'ramsar-alakol-sasykkol', ['Alakol-Sasykkol Lakes System', 'Алакөл-Сасықкөл көлдері жүйесі', 'Алаколь-Сасыккольская система озёр'], 46.267, 81.533, 'Jetisu', 'Balkhash-Alakol', 'B', RSIS, {
    size: 9146.6,
    sizeUnit: 'km²',
    year: 2009,
  }),
  mk('ramsar', 'ramsar-ili-delta', ['Ili River Delta and South Lake Balkhash', 'Іле өзенінің атырауы және Балқаш көлінің оңтүстік бөлігі', 'Дельта реки Или и южная часть озера Балхаш'], 45.598, 74.738, 'Almaty', 'Balkhash-Alakol', 'B', RSIS, {
    size: 9766.3,
    sizeUnit: 'km²',
    year: 2012,
  }),
  mk('ramsar', 'ramsar-lesser-aral', ['Lesser Aral Sea and Delta of the Syrdarya', 'Солтүстік Арал теңізі мен Сырдария атырауы', 'Малое Аральское море и дельта реки Сырдарья'], 46.347, 61.003, 'Kyzylorda', 'Aral-Syrdarya', 'B', RSIS, {
    size: 3300.0,
    sizeUnit: 'km²',
    year: 2012,
  }),

  // =========================================================================
  // ---- Flood-watch points (queried live from Open-Meteo Flood API) ----
  // Coordinates are GloFAS 0.05° cell centres on the main channel near each city,
  // chosen as the nearest cell carrying >=60% of the largest yearly-mean flow within
  // ~20 km. A cell even 5 km off the channel can read near zero.
  // =========================================================================
  mk('gauge', 'g-oskemen', ['Irtysh at Oskemen', 'Өскемендегі Ертіс', 'Иртыш у Усть-Каменогорска'], 49.925, 82.625, 'East Kazakhstan', 'Ertis', 'B', OM),
  mk('gauge', 'g-pavlodar', ['Irtysh at Pavlodar', 'Павлодардағы Ертіс', 'Иртыш у Павлодара'], 52.275, 76.875, 'Pavlodar', 'Ertis', 'B', OM),
  mk('gauge', 'g-petropavl', ['Ishim at Petropavl', 'Петропавлдағы Есіл', 'Ишим у Петропавловска'], 54.875, 69.075, 'North Kazakhstan', 'Esil', 'B', OM),
  mk('gauge', 'g-astana', ['Ishim at Astana', 'Астанадағы Есіл', 'Ишим у Астаны'], 51.13, 71.43, 'Astana city', 'Esil', 'B', OM),
  mk('gauge', 'g-kostanay', ['Tobol at Kostanay', 'Қостанайдағы Тобыл', 'Тобол у Костаная'], 53.175, 63.575, 'Kostanay', 'Tobyl-Torgay', 'B', OM),
  mk('gauge', 'g-oral', ['Ural at Oral', 'Оралдағы Жайық', 'Урал у Уральска'], 51.2, 51.38, 'West Kazakhstan', 'Zhayik-Caspian', 'B', OM),
  mk('gauge', 'g-atyrau', ['Ural at Atyrau', 'Атыраудағы Жайық', 'Урал у Атырау'], 47.1, 51.88, 'Atyrau', 'Zhayik-Caspian', 'B', OM),
  mk('gauge', 'g-kyzylorda', ['Syr Darya at Kyzylorda', 'Қызылордадағы Сырдария', 'Сырдарья у Кызылорды'], 44.825, 65.425, 'Kyzylorda', 'Aral-Syrdarya', 'B', OM),
  mk('gauge', 'g-kapchagay', ['Ili at Kapchagay', 'Қапшағайдағы Іле', 'Иле у Капшагая'], 43.88, 77.07, 'Almaty', 'Balkhash-Alakol', 'B', OM),
  mk('gauge', 'g-temirtau', ['Nura at Temirtau', 'Теміртаудағы Нұра', 'Нура у Темиртау'], 50.075, 72.925, 'Karaganda', 'Nura-Sarysu', 'B', OM),
  mk('gauge', 'g-taraz', ['Talas at Taraz', 'Тараздағы Талас', 'Талас у Тараза'], 42.88, 71.4, 'Jambyl', 'Shu-Talas', 'B', OM),
  // Rivers that flooded towns in spring 2024. Markers are on the river, inside the model's own river cell.
  mk('gauge', 'g-aktobe', ['Ilek at Aktobe', 'Ақтөбедегі Елек', 'Илек у Актобе'], 50.327, 57.175, 'Aktobe', 'Zhayik-Caspian', 'B', OM, {
    references: [{ title: 'Emergency declared in Aktobe, some residents evacuated (in Russian)', url: 'https://ru.sputnik.kz/20240328/opasnost-dlya-vsego-goroda-chs-obyavili-aktobe-nekotorykh-zhiteley-evakuiruyut-43269689.html', source: 'Sputnik Kazakhstan', year: 2024 }],
  }),
  mk('gauge', 'g-kulsary', ['Emba (Zhem) near Kulsary', 'Құлсары маңындағы Жем', 'Эмба (Жем) у Кульсары'], 47.037, 53.923, 'Atyrau', 'Zhayik-Caspian', 'B', OM, {
    references: [{ title: 'Over 28,000 people evacuated in Kulsary, Atyrau region', url: 'https://en.inform.kz/news/over-28000-people-evacuated-in-kulsary-atyrau-region-ed1c1b/', source: 'Kazinform', year: 2024 }],
  }),
  mk('gauge', 'g-atbasar', ['Zhabay at Atbasar', 'Атбасардағы Жабай', 'Жабай у Атбасара'], 51.824, 68.378, 'Akmola', 'Esil', 'B', OM, {
    references: [{ title: 'People are being evacuated in Akmola region as Zhabay River water levels rise', url: 'https://www.interfax.kz/en/news/66917', source: 'Interfax-Kazakhstan', year: 2024 }],
  }),
  mk('gauge', 'g-torgay', ['Torgay at Torgay village', 'Торғай ауылындағы Торғай', 'Тургай у села Торгай'], 49.674, 63.528, 'Kostanay', 'Tobyl-Torgay', 'B', OM, {
    references: [{ title: 'Flood situation information', url: 'https://oq.gov.kz/en/qazalemnews/598', source: 'Otandastar Foundation', year: 2024 }],
  }),

  // =========================================================================
  // ---- Basin council headquarters (the 8 official basin councils) ----
  // =========================================================================
  // All C: council seat not checked; the point is the city centre, not the office
  mk('basinhq', 'hq-aral', ['Aral-Syrdarya Basin Council', 'Арал-Сырдария бассейндік кеңесі', 'Арало-Сырдарьинский бассейновый совет'], 44.85, 65.51, 'Kyzylorda', 'Aral-Syrdarya', 'C', BAS, {
  }),
  mk('basinhq', 'hq-balkhash', ['Balkhash-Alakol Basin Council', 'Балқаш-Алакөл бассейндік кеңесі', 'Балхаш-Алакольский бассейновый совет'], 43.24, 76.89, 'Almaty city', 'Balkhash-Alakol', 'C', BAS, {
  }),
  mk('basinhq', 'hq-ertis', ['Ertis Basin Council', 'Ертіс бассейндік кеңесі', 'Ертисский бассейновый совет'], 49.95, 82.61, 'East Kazakhstan', 'Ertis', 'C', BAS, {
  }),
  mk('basinhq', 'hq-esil', ['Esil Basin Council', 'Есіл бассейндік кеңесі', 'Есильский бассейновый совет'], 51.17, 71.45, 'Astana city', 'Esil', 'C', BAS, {
  }),
  mk('basinhq', 'hq-nura', ['Nura-Sarysu Basin Council', 'Нұра-Сарысу бассейндік кеңесі', 'Нура-Сарысуский бассейновый совет'], 49.8, 73.1, 'Karaganda', 'Nura-Sarysu', 'C', BAS, {
  }),
  mk('basinhq', 'hq-tobyl', ['Tobyl-Torgay Basin Council', 'Тобыл-Торғай бассейндік кеңесі', 'Тобол-Тургайский бассейновый совет'], 53.21, 63.63, 'Kostanay', 'Tobyl-Torgay', 'C', BAS, {
  }),
  mk('basinhq', 'hq-zhayik', ['Zhayik-Caspian Basin Council', 'Жайық-Каспий бассейндік кеңесі', 'Жайык-Каспийский бассейновый совет'], 47.11, 51.92, 'Atyrau', 'Zhayik-Caspian', 'C', BAS, {
  }),
  mk('basinhq', 'hq-shu', ['Shu-Talas Basin Council', 'Шу-Талас бассейндік кеңесі', 'Шу-Таласский бассейновый совет'], 42.9, 71.37, 'Jambyl', 'Shu-Talas', 'C', BAS, {
  }),
];

export const REGIONS = Array.from(new Set(PLACES.map((p) => p.region))).sort();

export const REGION_BOUNDS: Record<string, [number, number, number, number]> = {
  'Abai': [77.2, 46.8, 83.8, 51.5],
  'Akmola': [65.352, 50.039, 74.26, 53.684],
  'Aktobe': [53.63, 45.177, 64.277, 51.317],
  'Almaty': [74.2, 42.4, 79.8, 45.9],
  'Almaty city': [76.73, 43.03, 77.17, 43.41],
  'Astana city': [71.22, 51.0, 71.79, 51.36],
  'Atyrau': [47.05, 46.012, 56.472, 49.24],
  'East Kazakhstan': [81.5, 47.5, 87.32, 51.71],
  'Jambyl': [69.067, 42.32, 75.824, 46.007],
  'Jetisu': [77.5, 44.0, 82.6, 46.8],
  'Karaganda': [69.2, 46.5, 77.7, 51.31],
  'Kostanay': [59.993, 48.17, 68.092, 54.717],
  'Kyzylorda': [59.03, 42.323, 68.06, 47.828],
  'Mangystau': [50.004, 41.246, 56.744, 46.52],
  'North Kazakhstan': [65.963, 52.207, 74.035, 55.48],
  'Pavlodar': [73.406, 50.013, 79.339, 54.458],
  'Turkistan': [65.999, 40.569, 70.943, 46.0],
  'Ulytau': [64.8, 45.8, 71.5, 49.8],
  'West Kazakhstan': [46.492, 47.92, 54.565, 51.776],
};

export const BASIN_BOUNDS: Record<string, [number, number, number, number]> = {
  'Aral-Syrdarya': [58.40, 40.56, 70.93, 47.84],
  'Balkhash-Alakol': [72.47, 42.21, 83.06, 49.19],
  'Ertis': [72.80, 46.88, 87.32, 54.46],
  'Nura-Sarysu': [66.46, 44.96, 76.37, 51.26],
  'Shu-Talas': [66.85, 42.31, 75.82, 46.00],
  'Tobyl-Torgay': [58.52, 46.16, 67.63, 54.72],
  'Esil': [65.51, 49.31, 74.22, 55.45],
  'Zhayik-Caspian': [46.49, 41.23, 61.95, 51.77],
};

export const REGION_SHAPE_NAMES: Record<string, string[]> = {
  'Abai': ['East Kazakhstan Region'],
  'Akmola': ['Akmola Region'],
  'Aktobe': ['Aktobe Region'],
  'Almaty': ['Almaty Region'],
  'Almaty city': ['Almaty'],
  'Astana city': ['Astana'],
  'Atyrau': ['Atyrau Region'],
  'East Kazakhstan': ['East Kazakhstan Region'],
  'Jambyl': ['Jambyl Region'],
  'Jetisu': ['Almaty Region'],
  'Karaganda': ['Karaganda Region'],
  'Kostanay': ['Kostanay Region'],
  'Kyzylorda': ['Kyzylorda Region'],
  'Mangystau': ['Mangystau Region'],
  'North Kazakhstan': ['North Kazakhstan Region'],
  'Pavlodar': ['Pavlodar Region'],
  'Turkistan': ['South Kazakhstan Region', 'Turkistan Region'],
  'Ulytau': ['Karaganda Region'],
  'West Kazakhstan': ['West Kazakhstan Region'],
};

export function nameOf(p: Place, lang: Lang): string {
  return p.name[lang] || p.name.en;
}
export function altNames(p: Place, lang: Lang): string {
  return (['en', 'kk', 'ru'] as Lang[])
    .filter((l) => l !== lang)
    .map((l) => p.name[l])
    .filter((n, i, a) => n && a.indexOf(n) === i && n !== p.name[lang])
    .slice(0, 2)
    .join(' · ');
}
export function sizeText(p: Place, lang: Lang = 'en'): string {
  if (p.size == null) return '';
  const v = formatNumber(p.size, lang, { maximumFractionDigits: 3 });
  const unit = p.sizeUnit ?? '';
  return `${v} ${lang === 'en' ? unit : unit.replace('km', 'км')}`.trim();
}
export function radiusOf(p: Place): number {
  if (p.size == null) return 6;
  const base: Record<PlaceType, number> = { dam: 5, lake: 5, river: 5, ramsar: 7, gauge: 7, basinhq: 7, canal: 6, glacier: 6 };
  return Math.min(15, base[p.type] + Math.log10(p.size + 1) * 2.2);
}
export function placeProps(p: Place, lang: Lang) {
  return {
    id: p.id,
    type: p.type,
    typeLabel: TYPE_META[p.type].label,
    name: nameOf(p, lang),
    alt: altNames(p, lang),
    region: p.region,
    basin: p.basin,
    verification: p.verification,
    size: sizeText(p, lang),
    year: p.year ?? 0,
    source: p.source,
    approx: p.approx ? 1 : 0,
    r: radiusOf(p),
  };
}
export function placesToGeoJSON(places: Place[], lang: Lang): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: places.map((p) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
      properties: placeProps(p, lang),
    })),
  };
}
export const SORTS = [
  { id: 'largest', label: 'Largest first' },
  { id: 'name', label: 'Name A–Z' },
  { id: 'type', label: 'By type' },
] as const;
export type SortId = (typeof SORTS)[number]['id'];
export function sortPlaces(list: Place[], sort: SortId, lang: Lang): Place[] {
  const arr = [...list];
  if (sort === 'name') return arr.sort((a, b) => nameOf(a, lang).localeCompare(nameOf(b, lang), lang));
  if (sort === 'type') return arr.sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || nameOf(a, lang).localeCompare(nameOf(b, lang), lang));
  return arr.sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || (b.size ?? -1) - (a.size ?? -1));
}

/** Dams and flood-watch points on each river itself (not its tributaries). Checked by hand. */
export const RIVER_FEATURES: Record<string, string[]> = {
  'river-irtysh': ['dam-bukhtarma', 'dam-ustkam', 'dam-shulbinsk', 'g-oskemen', 'g-pavlodar'],
  'river-syrdarya': ['dam-shardara', 'canal-koksaray', 'g-kyzylorda', 'dam-kokaral'],
  'river-ural': ['g-oral', 'g-atyrau', 'ramsar-ural-delta'],
  'river-ishim': ['dam-astana', 'g-astana', 'dam-sergeevka', 'g-petropavl'],
  'river-tobol': ['dam-verkhne-tobol', 'dam-karatomar', 'g-kostanay'],
  'river-ili': ['dam-kapchagay', 'g-kapchagay', 'ramsar-ili-delta'],
  'river-chu': ['dam-tashotkel'],
  'river-talas': ['g-taraz'],
  'river-nura': ['dam-samarkand', 'g-temirtau', 'dam-yntymak', 'ramsar-korgalzhyn'],
  'river-charyn': ['dam-bestobe'],
};

export interface AssociatedFeature {
  id: string;
  name: string;
  type: PlaceType;
  metricValue: string;
}

export function getAssociatedFeatures(place: Place, allPlaces: Place[], lang: Lang, floodPoints?: FloodPoint[] | null): AssociatedFeature[] {
  const byId = (id: string) => allPlaces.find((p) => p.id === id);
  const linked = place.type === 'river'
    ? (RIVER_FEATURES[place.id] ?? []).map(byId)
    : Object.entries(RIVER_FEATURES).filter(([, ids]) => ids.includes(place.id)).map(([id]) => byId(id));
  return linked.filter((p): p is Place => !!p).map((p) => {
    const now = p.type === 'gauge' ? floodPoints?.find((f) => f.id === p.id)?.now : null;
    const metricValue = now != null
      ? `${formatNumber(now, lang, { maximumFractionDigits: now < 10 ? 1 : 0 })} ${tr(lang, 'm³/s')}`
      : sizeText(p, lang);
    return { id: p.id, name: nameOf(p, lang), type: p.type, metricValue };
  });
}

/** The atlas place with this English name ("Ili River"), if there is one. */
export function placeNamed(name: string): Place | undefined {
  return PLACES.find((p) => ['dam', 'lake', 'river', 'canal'].includes(p.type) && p.name.en.replace(/\s*\(.*?\)/g, '') === name);
}
