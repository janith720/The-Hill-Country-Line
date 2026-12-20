import type { StopSlug } from './line'

export type LatLon = { lat: number; lon: number }

/**
 * Approximate positions of every station the site shows (decimal degrees, WGS84), keyed by the station ids of
 * `line.ts` (plus `kandy`), from docs/research.md §2b: OpenStreetMap node positions read via the Overpass API on
 * 2026-12-19 ("OpenStreetMap contributors", source id `osm` in research.md §0), cross-checked against Wikipedia where
 * it gives them. Used for the /map relief and for structured data; never shown as a claim on the page. Every §4
 * station and every "coming later" station was found, so none is left out.
 */
export const stationCoordinates: Record<string, LatLon> = {
  // Coming later (Colombo Fort to Talawakelle), and Kandy on the Matale branch.
  'colombo-fort': { lat: 6.9334, lon: 79.85034 }, // OSM node 13447631673
  rambukkana: { lat: 7.32105, lon: 80.39032 }, // 3092858649
  kadugannawa: { lat: 7.25778, lon: 80.52075 }, // 1175902881
  'peradeniya-junction': { lat: 7.25718, lon: 80.59029 }, // 1176188799
  kandy: { lat: 7.28905, lon: 80.63183 }, // 12656864614
  nawalapitiya: { lat: 7.05723, lon: 80.53509 }, // 12660324968
  hatton: { lat: 6.89315, lon: 80.59792 }, // 338556166
  talawakelle: { lat: 6.94005, lon: 80.66099 }, // 897870746
  // The v1 section, Nanu Oya to Badulla.
  'nanu-oya': { lat: 6.942, lon: 80.74369 }, // 338554410; wp-noa 6.9424, 80.7437
  perakumpura: { lat: 6.91979, lon: 80.7536 }, // 1177733101
  ambewela: { lat: 6.87741, lon: 80.81449 }, // 1177732867
  pattipola: { lat: 6.8559, lon: 80.83067 }, // 603033669; wp-ppl 6.8559, 80.8306
  ohiya: { lat: 6.81771, lon: 80.84302 }, // 1178458796
  idalgashinna: { lat: 6.7794, lon: 80.89688 }, // 1178458977
  haputale: { lat: 6.76824, lon: 80.95763 }, // 1178458840
  diyatalawa: { lat: 6.80202, lon: 80.95918 }, // 1178458137
  bandarawela: { lat: 6.82902, lon: 80.98756 }, // 603086758
  kinigama: { lat: 6.82982, lon: 81.00589 }, // 1179883912
  heeloya: { lat: 6.84423, lon: 81.02577 }, // 1179884638
  kitalella: { lat: 6.86122, lon: 81.04321 }, // 1179884512
  ella: { lat: 6.87589, lon: 81.04724 }, // 1179884206
  demodara: { lat: 6.90294, lon: 81.06277 }, // 1179884454; wp-demo 6.9029, 81.0629
  uduwara: { lat: 6.9316, lon: 81.0422 }, // 1179884631
  'hali-ela': { lat: 6.95396, lon: 81.03345 }, // 1179884414
  badulla: { lat: 6.97995, lon: 81.05975 }, // 1179885154; wp-bad-st 6.9798, 81.0598
}

/** The five stops (structured data on the station pages). */
export const stopCoordinates: Record<StopSlug, LatLon> = {
  'nanu-oya': stationCoordinates['nanu-oya']!,
  pattipola: stationCoordinates.pattipola!,
  ella: stationCoordinates.ella!,
  demodara: stationCoordinates.demodara!,
  badulla: stationCoordinates.badulla!,
}
