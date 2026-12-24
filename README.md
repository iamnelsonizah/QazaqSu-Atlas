# QazaqSu Atlas: Kazakhstan Water Atlas

A layered water atlas for Kazakhstan built with **Next.js 14 (App Router)**, **MapLibre GL JS** and **PMTiles**.
Sidebar list with search and filters, five basemaps, 16 toggleable data layers, live rain and river-flow data, a trilingual (English, Kazakh, Russian) place list, and six tabs.

**Live:** https://qazaqsu.nelsonizah.com · **Roadmap:** [ROADMAP.md](ROADMAP.md)

## Run it

```bash
npm install
cp .env.example .env.local     # optional: add a basemap key (see below)
npm run data                   # refreshes boundaries and hydrography in /public/data
npm run roads                  # refreshes the local OSM road-network PMTiles
npm run dev                    # http://localhost:3000
npm test                       # checks figures, translations and flood levels
```

Without any keys the app runs on free OpenStreetMap and Esri raster tiles. Those are fine for development; for production use a keyed provider.

## Basemap options

Set one in `.env.local` (priority top to bottom):

| Variable | Provider |
| --- | --- |
| `NEXT_PUBLIC_CUSTOM_STYLE_URL` | Any MapLibre style JSON, for example a Protomaps style you host |
| `NEXT_PUBLIC_MAPTILER_KEY` | MapTiler: Streets, Satellite, Outdoor |
| `NEXT_PUBLIC_STADIA_KEY` | Stadia Maps: OSM Bright, Alidade Satellite, Stamen Terrain |

"NASA daily" is always NASA GIBS (VIIRS NOAA-20, yesterday UTC) and needs no key.

## Layers and what each one needs

| Layer | Source | Status out of the box |
| --- | --- | --- |
| Regions | geoBoundaries ADM1 | Live |
| River network | OpenStreetMap (ODbL): 39 named rivers with checked names, the Irtysh–Karaganda canal and every other mapped river. Streams are left out | Live; local GeoJSON |
| Canals | OpenStreetMap (ODbL). Rebuild with `scripts/build-kz-canals.mjs` | Live; local GeoJSON |
| Lakes | Natural Earth; names in `scripts/kz-lake-names.mjs` | Live; local GeoJSON. Detailed HydroLAKES PMTiles need hosting |
| Major roads | OpenStreetMap via Geofabrik | Live; local PMTiles |
| Water management basins | [Yapiyev et al. 2025](https://doi.org/10.5281/zenodo.17077776), CC BY 4.0, simplified. Rebuild with `scripts/build-kz-basins.py` | Live; local GeoJSON |
| 100-year flood zone | Copernicus GloFAS WMS | Confirm WMS URL and layer name |
| Flood levels | Open-Meteo Flood API | Live |
| Past floods | Six events compiled for this atlas | Sample records |
| Water 1984–2021 | JRC Global Surface Water | Live |
| Aquifers | IGRAC GGIS WMS | Needs layer name |
| Groundwater | BGR WHYMAP WMS | Needs layer name |
| Water use by basin | Government water concept 2023–2029 | Live |
| Rain and snow yesterday, next 3 days | Open-Meteo | Live |
| Satellite yesterday | NASA GIBS | Live |

Layers that need setup show as dashed, disabled toggles with a tooltip naming the variable to set.

### HydroSHEDS and road network

HydroRIVERS and HydroLAKES are optional detailed layers for local use. They are not in this repository: build them as shown below, then set their paths with `NEXT_PUBLIC_HYDRORIVERS_PMTILES` and `NEXT_PUBLIC_HYDROLAKES_PMTILES` in `.env.local`. If you replace the archives, the vector layer names must remain `hydrorivers` and `hydrolakes`.

The Major roads overlay uses local PMTiles built from Geofabrik's Kazakhstan OSM extract, so it works without an external tile server. To refresh it, install the Python requirements in `scripts/requirements-roads.txt` and [Tippecanoe](https://github.com/felt/tippecanoe), then run `npm run roads`. The refresh downloads a temporary PBF extract, clips motorway, trunk, primary, secondary and tertiary roads to Kazakhstan, and replaces `public/data/kz-roads.pmtiles`.

The lines in `kz-rivers.geojson` and `kz-canals.geojson` are © OpenStreetMap contributors under the [ODbL](https://www.openstreetmap.org/copyright). To refresh them, download [Geofabrik's Kazakhstan extract](https://download.geofabrik.de/asia/kazakhstan.html), run `node scripts/build-kz-river-lines.mjs kazakhstan-latest.osm.pbf`, then `node scripts/build-kz-hydrography.mjs` and `node scripts/build-kz-canals.mjs`. If a river is drawn wrongly, correct it in OpenStreetMap and rebuild.

Click a mapped river, lake or major road to inspect its available source attributes. With the local HydroRIVERS layer, reaches also offer upstream-network and downstream-channel tracing, using the source's river IDs and distance-to-outlet values; select **Clear trace** to return to the normal map.

To rebuild the PMTiles archives from HydroSHEDS source data, download HydroRIVERS and HydroLAKES, then clip and convert with GDAL and tippecanoe:

```bash
# bbox covers Kazakhstan
ogr2ogr -f GeoJSONSeq -spat 46 40 88 56 rivers.geojsonl HydroRIVERS_v10_as.shp
tippecanoe -o hydrorivers.pmtiles -l hydrorivers -Z3 -z11 --drop-densest-as-needed rivers.geojsonl

ogr2ogr -f GeoJSONSeq -spat 46 40 88 56 lakes.geojsonl HydroLAKES_polys_v10.shp
tippecanoe -o hydrolakes.pmtiles -l hydrolakes -Z3 -z11 --drop-densest-as-needed lakes.geojsonl
```

The `-l` layer names must match exactly. Put the files in `public/data/` and set the matching `NEXT_PUBLIC_*_PMTILES` variable, or host them on R2/S3 and use the full URL (the host must support HTTP range requests and CORS).

### WMS layers

Find layer names with a GetCapabilities request, for example
`https://ggis.un-igrac.org/geoserver/ows?service=WMS&request=GetCapabilities`, then set
`NEXT_PUBLIC_IGRAC_LAYER` and `NEXT_PUBLIC_WHYMAP_LAYER` (and the `_WMS` URLs if they differ). Do the same for the GloFAS flood hazard layer if the default does not draw. If a layer fails to load, the map shows a notice naming it.

## Replacing the sample data

- **Places** (dams, lakes, rivers, Ramsar sites, flood-watch points, basin councils): `lib/places.ts`. Each record has trilingual names, region, basin and a verification level: A checked against the primary source (none yet), B location or main figure matches a public source, C not confirmed or sources disagree. Comments in the file give the reason for each C.
- **Past floods**: `lib/floods.ts`. Swap in the Dartmouth Flood Observatory archive.
- **Water by basin**: `lib/basinWater.ts`, copied from the government water concept 2023–2029.
- **Checks**: `npm test` runs `tests/` in under a second, with no network. It fails if a place lies outside its region or basin, basin water does not add up, a Ramsar number is wrong, a string lacks a Kazakh or Russian translation, or a flood level is judged wrongly. GitHub runs it with a build on every push. It cannot tell whether a published figure is itself right, or whether a translation reads well.
- **Flood levels**: `lib/floodLevel.ts`. Rebuild with `node scripts/flood-levels.mjs`. Watch is the median yearly peak in the model for 1997–2021, Warning the 80th percentile.
- **Downloads**: `lib/download.ts` builds the CSV and GeoJSON files on the Data and sources page.
- **Flood-watch points**: any place with `type: 'gauge'` is sent to the Open-Meteo Flood API. Those are 5 km model grid cells, so a point away from the river can read low. Move points onto the channel, or swap in real gauge data if Kazhydromet shares it.

## Project layout

```
app/                 layout, page, global styles
components/Atlas.tsx state, tabs, data loading
components/MapView.tsx  MapLibre map, sources, layers, popups
components/Sidebar.tsx, LayerBar.tsx, Legend.tsx
components/tabs/     Flood watch, Rain, Basins, Statistics, Data sources
lib/                 places, layers, basemaps, Open-Meteo client, data loaders
scripts/fetch-data.mjs  caches boundaries, rivers and lakes locally
```

## Notes

- Open-Meteo is free for non-commercial use. Check its terms before commercial deployment.
- The flood alert is a screening heuristic (forecast peak against that point's own modelled flood history), not an official warning.
- Add more languages by extending the `name` record and the `Lang` type.

## License

The code is released under the [MIT License](LICENSE). Map data and the bundled tile archives come from third parties (OpenStreetMap, Natural Earth, geoBoundaries, Copernicus, JRC and others) and remain under their own licenses and attribution terms.

### HydroSHEDS

This repository contains no HydroSHEDS data. The [HydroSHEDS license](https://data.hydrosheds.org/file/technical-documentation/HydroSHEDS_TechDoc_v1_4.pdf) (Appendix A) does not allow HydroRIVERS or HydroBASINS to be passed on as a stand-alone product, so do not commit those files or host them publicly without permission from WWF. Work that includes them must show the copyright statement in Exhibit B of the license. HydroLAKES is under CC BY 4.0 and may be shared with credit.
