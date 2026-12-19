/**
 * Page id (samples/sampleRegistry.ts) -> its component under sample-pages/.
 * A page whose file does not exist yet shows NotPortedPage (and a TODO badge
 * in the sidebar), so what is missing stays visible.
 */
export const PAGE_FILES: Record<string, string> = {
  'hello-map': './hellomap/HelloMapTutorialPage.astro',
  map: './map/StoreMapPage.astro',
  'map-design': './map/MapDesignPage.astro',
  'fly-to': './map/FlyToPage.astro',
  'fit-bounds': './map/FitBoundsPage.astro',
  'camera-restriction': './map/CameraRestrictionPage.astro',
  tilt: './map/TiltPage.astro',
  'ui-settings': './map/UISettingsPage.astro',
  'visible-region': './map/VisibleRegionPage.astro',
  'projected-coordinates': './map/ProjectedCoordinatesPage.astro',
  'marker-label-position': './marker/MarkerLabelPositionPage.astro',
  'marker-animation': './marker/MarkerAnimationPage.astro',
  'post-office': './marker/PostOfficePage.astro',
  'street-tree': './marker/StreetTreePage.astro',
  circle: './shape/CirclePage.astro',
  polyline: './shape/PolylinePage.astro',
  'polyline-click': './shape/PolylineClickPage.astro',
  polygon: './shape/PolygonPage.astro',
  'polygon-click': './shape/PolygonClickPage.astro',
  'polygon-geodesic': './shape/PolygonGeodesicPage.astro',
  'polygon-hole': './shape/PolygonHolePage.astro',
  polygons: './shape/PolygonsPage.astro',
  rectangle: './shape/RectanglePage.astro',
  'boston-buildings': './data/BostonBuildingsPage.astro',
  'boston-roads': './data/BostonRoadsPage.astro',
  'boston-trees': './data/BostonTreesPage.astro',
  'antenna-horizons': './data/AntennaHorizonsPage.astro',
  'ground-image': './data/GroundImagePage.astro',
  'raster-layer': './data/RasterLayerPage.astro',
  'marker': './marker/MarkerIconsPage.astro',
  'info-bubble-simple': './infobubble/SimpleInfoBubblePage.astro',
  'info-bubble-styled': './infobubble/StyledInfoBubblePage.astro',
  'info-bubble-multiple': './infobubble/MultipleBubblesPage.astro',
  'info-bubble-rich': './infobubble/RichContentBubblePage.astro',
  'post-office-cluster': './extensions/PostOfficeClusterPage.astro',
  'geojson-basic': './extensions/BasicGeoJSONPage.astro',
  'geojson-layer': './extensions/GeoJSONLayerPage.astro',
  'kml-layer': './extensions/KMLLayerPage.astro',
  'heatmap-layer': './extensions/HeatmapLayerPage.astro',
  'gbif-japan': './extensions/GbifBiodiversityPage.astro',
  'vector-tile': './extensions/VectorTileLayerPage.astro',
  'plateau-buildings': './extensions/PlateauBuildingsPage.astro',
  pmtiles: './extensions/PMTilesPage.astro',
  'style-adjustments': './extensions/StyleAdjustmentsPage.astro',
  'threejs-object': './extensions/ThreeJsObjectPage.astro',
};

// Not imported (no `eager`): only the list of files, so the sidebar can tell.
const existing = new Set(Object.keys(import.meta.glob('./**/*Page.astro')));

export function isPortedPage(page: string): boolean {
  const file = PAGE_FILES[page];
  return file !== undefined && existing.has(file);
}

/** The props every page component gets from the route. */
export interface SamplePageProps {
  provider: string;
  language: import('../samples/language').SupportedLanguage;
}
