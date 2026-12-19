/**
 * The plateau-buildings page's data, as plain values (read by both the page's
 * frontmatter and its script, so no package imports here). The same values as
 * the React / Vue examples' PlateauBuildingsPage.
 */

/**
 * Buildings of Tokyo's 23 wards from Project PLATEAU (MLIT's 3D city model,
 * CityGML 2020), converted to Mapbox Vector Tiles by Indigo and served from
 * their GitHub Pages. Read straight from there: the conversion carries no
 * licence of its own, so the tiles are not copied into this repository.
 *
 * One layer, `bldg`, zoom 10–16.
 */
const TILES = 'https://indigo-lab.github.io/plateau-tokyo23ku-building-mvt-2020/{z}/{x}/{y}.pbf';
const ATTRIBUTION =
  '<a href="https://www.geospatial.jp/ckan/dataset/plateau-tokyo23ku-citygml-2020">3D都市モデル（Project PLATEAU）東京都23区（CityGML 2020年度）</a> / ' +
  '<a href="https://github.com/indigo-lab/plateau-tokyo23ku-building-mvt-2020">indigo-lab</a>';

/** A representative final depth (m) for each rank: 0–0.5, 0.5–3, 3–5, 5–10, 10–20 m. */
export const RANK_DEPTH: Record<number, number> = { 1: 0.25, 2: 1.75, 3: 4, 4: 7.5, 5: 15 };

/**
 * How the water fills in. The projection gives each place only its final
 * depth, not when the water arrives, so the page assumes that the deepest
 * places are the lowest ground and fill first: at progress p a place is under
 * water once its final depth passes (1 - p) × FILL_RANGE.
 */
export const FILL_RANGE = 6;

/** Water depth at a building, shallow to deep, with what it means for a house. */
export const DEPTH_STOPS: { depth: number; colour: string; meaning: Record<string, string> & { en: string } }[] = [
  { depth: 0, colour: '#c6dbef', meaning: { en: 'up to the knees', ja: 'ひざまで' } },
  { depth: 0.5, colour: '#6baed6', meaning: { en: 'over the ground floor', ja: '1階の床上' } },
  { depth: 3, colour: '#2171b5', meaning: { en: 'up to the second floor', ja: '2階の床まで' } },
  { depth: 5, colour: '#08306b', meaning: { en: 'over the second floor', ja: '2階の床より上' } },
];

export function rangeOf(index: number): string {
  const stop = DEPTH_STOPS[index]!;
  const next = DEPTH_STOPS[index + 1]?.depth;
  return next === undefined ? `${stop.depth} m +` : `${stop.depth} – ${next} m`;
}

/**
 * The buildings, written here rather than fetched: the town the water spreads
 * through. It never changes, so the vector tiles are rasterised once.
 */
export const BUILDINGS_STYLE: object = {
  version: 8,
  sources: {
    plateau: { type: 'vector', tiles: [TILES], minzoom: 10, maxzoom: 16, attribution: ATTRIBUTION },
  },
  layers: [
    // A white wash over the provider's map, so the water reads first.
    { id: 'wash', type: 'background', paint: { 'background-color': 'rgba(255,255,255,0.45)' } },
    {
      id: 'buildings',
      type: 'fill',
      source: 'plateau',
      'source-layer': 'bldg',
      paint: { 'fill-color': '#8a8a8a', 'fill-opacity': 0.55 },
    },
  ],
};
