# Roadmap

QazaqSu Atlas is about one month old. It already brings 16 water layers for Kazakhstan into one trilingual web map, with live rain and river-flow data, 89 catalogued places (dams, lakes, rivers, canals, glaciers, Ramsar sites, flood-watch points and basin councils), river tracing and a "Near me" view.

This roadmap lists what should come next, in priority order. It is written for three groups of users:

- **Students and teachers** who need a clear, Kazakh- and Russian-language picture of where the country's water comes from and where the risks are.
- **Researchers, journalists and NGOs** who need figures they can trust, cite and download.
- **Residents and local officials** in flood-prone regions who need a quick, plain view of river conditions near them.

## 1. Make the data trustworthy (do first)

The atlas is only useful to researchers if every number can be traced and the app is honest about what is sample data. Right now there are gaps:

- **No place is graded A yet.** 76 places are B and 13 are C. Check capacities, areas and flows against the primary sources (Global Dam Watch, the Ramsar register, Kazhydromet), starting with the C records; `lib/places.ts` gives the reason for each.
- **Some places still need a specific reference.** The Irtysh, all four canals, Mynzhylki and Khan Tengri have none, and dams, lakes and Ramsar sites only name their source. Add only documents that have been opened and checked.
- **Past floods should use the real archive.** Load the Dartmouth Flood Observatory records for Kazakhstan, and add the 2024 spring floods by district.

## 2. Fix gaps on the live site

- **Some dry-area rivers are missing.** OpenStreetMap maps fewer rivers in Kyzylorda, Karaganda and Jambyl. Add missing ones to OpenStreetMap, then rebuild.
- **Detailed lakes and river tracing don't work in production.** The HydroLAKES file is too large for the repo; it is CC BY 4.0, so it can go on object storage that supports range requests (for example Cloudflare R2), with `NEXT_PUBLIC_HYDROLAKES_PMTILES` set. Tracing needs HydroRIVERS, whose license does not allow sharing it as a stand-alone file: ask WWF first, or build tracing from OpenStreetMap.

## 3. Researchers: download, cite, reproduce

- **Export what you see.** Downloads of the current filter, the rain table and a PNG of the map view with attribution.
- **Cite the atlas.** Add a `CITATION.cff`, archive releases on Zenodo for a DOI, then add the DOI and data version to the "How to cite" box.
- **Open dataset.** Publish the curated places, basins and canals as a versioned dataset (one GeoJSON per release) with a data dictionary for each field.
- **Reproducible pipelines.** Document every script in `scripts/`, pin the source data versions, and record when each file was last rebuilt.
- **Longer flow records.** Show more than 60 days of river discharge, compare against the long-term median, and let users download the series.
- **Real gauges.** Where Kazhydromet publishes station readings, link or show the nearest official station next to the modelled GloFAS value, so users can see the difference.

## 4. Students and teachers

- **Guided stories.** Short, map-driven explainers in Kazakh, Russian and English: the Aral Sea, the Irtysh and transboundary rivers, glaciers as water towers, the 2024 floods, and where Almaty's water comes from.
- **Glossary.** Plain definitions of basin, discharge, return period, water stress, aquifer, and so on, linked from the layer panel.
- **Change over time.** A time slider for JRC surface water (1984–2021) to show shrinking and growing lakes.
- **Printable maps.** A print layout with title, legend, scale and sources, for classrooms and reports.
- **Review of Kazakh and Russian text** by native speakers, especially technical terms.

## 5. Residents and local officials

- **Clearer flood screening.** Explain on each flood-watch point what "watch" and "warning" mean, that it is a model screening and not an official warning, and link to the official Kazhydromet and Ministry of Emergency Situations channels.
- **A better point on the Nura, and one on the Chagan at Oral.** The model stayed low at Temirtau in spring 2024, and its Chagan cell does not contain the real river. Try other points, or station readings.
- **Works on weak connections.** Cache the app shell and base data so it opens on slow mobile networks, and test it at phone width.

## Done

- **Flood points on the Ilek, Emba, Zhabay and Torgay**, each with its own levels, checked against the spring 2024 floods.
- **Downloads and citation.** Places, river flow and basins as CSV or GeoJSON, with a "How to cite" box.
- **References point at real documents.** Report titles that could not be confirmed were removed, and the details panel now lists each place's own references instead of crediting the ministry everywhere.
- **Invented photo credits are gone.** The stock photos were removed; real, correctly licensed photos can be added through the `photos` field.
- **Verification grades reflect evidence**, the Wikidata links point to the right rivers and canals, and the NASA layer shows yesterday's image.
- **Source labels now match the data.** Past floods are marked as sample data, and the lakes row says the detailed tiles aren't on the public site yet.
- **The IGRAC and WHYMAP groundwater layers are on by default**, using the layer names from the local setup, so they also draw on the public site.
- **The Statistics tab no longer says "Verified".** It asks readers to check each record's source before citing it.

## 6. Quality and maintenance

- **More tests.** `npm test` covers the data, translations and flood levels. The map, the page address (URL state) and date labels are not tested yet.
- **Accessibility.** Keyboard access to the map controls and drawer, sufficient colour contrast in every layer, and text alternatives for the charts.
- **Split large components.** `MapView.tsx` (about 1,100 lines) and `DetailDrawer.tsx` (about 850 lines) should be broken up so that others can contribute.
- **Contributor guide.** A `CONTRIBUTING.md` explaining how to add a place, a layer or a translation, with a source required for every number.

## Not planned

- Official warnings. The atlas will keep pointing to official agencies for warnings and will not issue its own.
- Commercial use of Open-Meteo data without checking its terms.
