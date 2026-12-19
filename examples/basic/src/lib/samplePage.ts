/**
 * What a sample page's `<script>` builds on: the React / Vue examples'
 * MapViewContainer + SingletonMaps, for pages that are separate documents.
 *
 * The layout holds one map per provider, persisted across navigation
 * (`transition:persist`). On every page load this module
 *   1. resets that map (resetMapState in the Vue example: design, bearing/tilt,
 *      callbacks, restriction, style and tiling options a previous page set),
 *   2. moves it to the page's initial camera (written by the layout), and
 *   3. runs the setups the page registered with {@link onSamplePage};
 * before the next page replaces this one it runs their cleanups.
 *
 * A page's overlays are elements outside the map (`map={MAP_ID}`): they come
 * and go with the page, so the setups only wire behaviour.
 *
 * Astro runs a bundled script once per document load, not once per visit, so
 * a page script never does its work at the top level: it registers here.
 */
import {
  CircleTilingOptions,
  MapUISettings,
  PolylineTilingOptions,
  createGeoPoint,
  createMapCameraPosition,
  type MapCameraPosition,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
} from '@mapconductor/js-sdk-core';
import type { MapViewElement } from '@mapconductor/astro-sdk/client';
import { translate, type Phrase, type SupportedLanguage } from '../samples/language';
import { showToast } from './toast';

export { MAP_ID } from './mapId';
import { MAP_ID } from './mapId';

export type AnyMapViewState = MapViewStateInterface<MapDesignTypeInterface<unknown>>;

export interface SampleContext {
  /** The shared map's element: callbacks (`onMapClick`, ...) and runtime props. */
  map: MapViewElement;
  /** Its state (Android's `rememberXxxMapViewState()`). */
  state: AnyMapViewState;
  language: SupportedLanguage;
  t(phrase: Phrase): string;
  toast(text: string): void;
  /** Aborted when the page is left: pass it to addEventListener / fetch. */
  signal: AbortSignal;
}

type Setup = (context: SampleContext) => void | (() => void);

const setups = new Map<string, Setup[]>();
let current: { page: string; ran: Set<Setup>; cleanups: (() => void)[]; abort: AbortController } | null = null;
const defaultDesigns = new WeakMap<object, MapDesignTypeInterface<unknown>>();

interface PageSettings {
  page: string;
  camera: { lat: number; lng: number; zoom: number; bearing?: number; tilt?: number } | null;
}

function readSettings(): PageSettings | null {
  const el = document.getElementById('sample-page-settings');
  if (!el) return null;
  return { page: el.dataset['page'] ?? '', camera: el.dataset['camera'] ? JSON.parse(el.dataset['camera']) : null };
}

function mapElement(): MapViewElement | null {
  return document.getElementById(MAP_ID) as MapViewElement | null;
}

function cameraOf(camera: NonNullable<PageSettings['camera']>): MapCameraPosition {
  return createMapCameraPosition({
    position: createGeoPoint({ latitude: camera.lat, longitude: camera.lng }),
    zoom: camera.zoom,
    bearing: camera.bearing ?? 0,
    tilt: camera.tilt ?? 0,
  });
}

/** SingletonMaps' resetMapState plus withdrawing the previous page's content. */
function resetMap(map: MapViewElement): void {
  const state = map.state;
  if (!defaultDesigns.has(map)) defaultDesigns.set(map, state.mapDesignType);
  const design = defaultDesigns.get(map)!;
  if (state.mapDesignType.id !== design.id) state.mapDesignType = design;
  map.onMapClick = null;
  map.onMapLongClick = null;
  map.onCameraMoveStart = null;
  map.onCameraMove = null;
  map.onCameraMoveEnd = null;
  map.onStyleDiagnostics = null;
  map.cameraRestriction = null;
  map.mapStyle = null;
  map.polylineTilingOptions = PolylineTilingOptions.Default;
  map.circleTilingOptions = CircleTilingOptions.Default;
  // Gestures a page turned off (UI Settings) must not stay off on the next page.
  state.uiSettings = MapUISettings.Default;
}

function run(setup: Setup): void {
  const map = mapElement();
  if (!current || !map) return;
  current.ran.add(setup);
  const language = (document.documentElement.lang || 'en') as SupportedLanguage;
  const cleanup = setup({
    map,
    state: map.state,
    language,
    t: (phrase) => translate(language, phrase),
    toast: showToast,
    signal: current.abort.signal,
  });
  if (cleanup) current.cleanups.push(cleanup);
}

function enter(): void {
  const settings = readSettings();
  const map = mapElement();
  if (!settings || !map) return;
  current = { page: settings.page, ran: new Set(), cleanups: [], abort: new AbortController() };
  resetMap(map);
  // Setups first, then the move: as in the Vue / React examples, a page's
  // onCameraMove sees the move to its initial camera.
  for (const setup of setups.get(settings.page) ?? []) run(setup);
  if (settings.camera) map.state.moveCameraTo(cameraOf(settings.camera), 0);
}

function leave(): void {
  if (!current) return;
  current.abort.abort();
  for (const cleanup of current.cleanups.splice(0).reverse()) {
    try { cleanup(); } catch (error) { console.error(error); }
  }
  current = null;
}

/**
 * Registers what a sample page does once it is shown; the returned function
 * (if any) runs when it is left. Runs on every visit to `page`.
 */
export function onSamplePage(page: string, setup: Setup): void {
  const list = setups.get(page) ?? [];
  list.push(setup);
  setups.set(page, list);
  // The script may run after this visit's page-load (a module first loaded by navigation).
  if (current?.page === page && !current.ran.has(setup)) run(setup);
}

if (!(window as { __mcSampleRuntime?: boolean }).__mcSampleRuntime) {
  (window as { __mcSampleRuntime?: boolean }).__mcSampleRuntime = true;
  document.addEventListener('astro:page-load', enter);
  document.addEventListener('astro:before-swap', leave);
}
