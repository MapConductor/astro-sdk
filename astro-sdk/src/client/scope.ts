import {
  OverlayCollector,
  type MarkerState,
  MarkerOverlay,
  type CircleState,
  circleMutations,
  CircleOverlay,
  type PolylineState,
  polylineMutations,
  PolylineOverlay,
  type PolygonState,
  polygonMutations,
  PolygonOverlay,
  type GroundImageState,
  GroundImageOverlay,
  type RasterLayerState,
  RasterLayerOverlay,
  type MapOverlayInterface,
  MapOverlayRegistry,
  type GeoPoint,
  type MarkerIcon,
  type Offset,
} from '@mapconductor/js-sdk-core';
import { MarkerAnimationStore } from './MarkerAnimationStore';

/**
 * One bubble on a map. js-sdk-vue's entry returns a Teleport target; here the
 * bubble is the server-rendered `<mc-info-bubble>` element itself, which the
 * map view positions where it belongs.
 */
export interface InfoBubbleEntry {
  readonly id: string;
  readonly positionProvider: () => GeoPoint;
  readonly markerId: string | null;
  readonly icon: MarkerIcon | null;
  readonly tailOffset: Offset;
  readonly element: HTMLElement;
}

/**
 * The overlays on one map. Class part identical to js-sdk-vue's / js-sdk-react's
 * `MapViewScope` (to move to js-sdk-core, ASTRO_PORT.md step 7).
 */
export class MapViewScope {
  readonly markerCollector = new OverlayCollector<MarkerState>();
  readonly markerAnimationStore = new MarkerAnimationStore();
  readonly circleCollector = new OverlayCollector<CircleState>(circleMutations);
  readonly polylineCollector = new OverlayCollector<PolylineState>(polylineMutations);
  readonly polygonCollector = new OverlayCollector<PolygonState>(polygonMutations);
  readonly groundImageCollector = new OverlayCollector<GroundImageState>();
  readonly rasterLayerCollector = new OverlayCollector<RasterLayerState>();
  readonly bubbleCollector = new OverlayCollector<InfoBubbleEntry>();

  /** Android SDK's `MapViewScope.buildRegistry()`. */
  buildRegistry(): MapOverlayRegistry {
    const registry = new MapOverlayRegistry();
    registry.register(new MarkerOverlay(this.markerCollector) as MapOverlayInterface<unknown>);
    registry.register(new CircleOverlay(this.circleCollector) as MapOverlayInterface<unknown>);
    registry.register(new PolylineOverlay(this.polylineCollector) as MapOverlayInterface<unknown>);
    registry.register(new PolygonOverlay(this.polygonCollector) as MapOverlayInterface<unknown>);
    registry.register(new GroundImageOverlay(this.groundImageCollector) as MapOverlayInterface<unknown>);
    registry.register(new RasterLayerOverlay(this.rasterLayerCollector) as MapOverlayInterface<unknown>);
    return registry;
  }
}

/** Written by the server on every map view element (see {@link hostOf}). */
export const MAP_HOST_ATTR = 'data-mc-map';

const scopes = new WeakMap<Element, MapViewScope>();

/**
 * The Compose content scope of a map, found from the DOM instead of a context.
 *
 * Keyed by the map's element, and created on first request: children are often
 * upgraded before their map (they can be defined first, or appended later), so
 * neither side may depend on the other having run.
 */
export function scopeFor(host: Element): MapViewScope {
  let scope = scopes.get(host);
  if (!scope) {
    scope = new MapViewScope();
    scopes.set(host, scope);
  }
  return scope;
}

/**
 * The map an overlay element belongs to: `map="id"` when it is written outside
 * the map (a page's own overlays on a map persisted across pages), else the
 * nearest enclosing map. The marker attribute is written by the server, so it
 * is there before any element is upgraded.
 */
export function hostOf(child: Element): Element | null {
  const mapId = child.getAttribute('map');
  if (mapId) {
    const el = document.getElementById(mapId);
    return el?.hasAttribute(MAP_HOST_ATTR) ? el : null;
  }
  return child.parentElement?.closest(`[${MAP_HOST_ATTR}]`) ?? null;
}

/**
 * Runs `attach` once the current task's DOM moves are over, if `el` is still in
 * the document. ClientRouter puts the next page's body in (with its own copy of
 * a persisted map, same id) before moving the live map into its place; an
 * element that attached synchronously would find that copy.
 */
export function afterMoves(el: Element, attach: () => void): void {
  queueMicrotask(() => {
    if (el.isConnected) attach();
  });
}

/**
 * disconnectedCallback also fires when an element is only moved
 * (transition:persist, insertBefore). Tear down only if it is still out of the
 * document once the current task's moves are over.
 */
export function deferDisconnect(el: Element, teardown: () => void): void {
  queueMicrotask(() => {
    if (!el.isConnected) teardown();
  });
}

/** Element -> state, created on first request (from the element's attributes). */
export function lazyState<E extends Element, S>(cache: WeakMap<E, S>, el: E, create: (el: E) => S): S {
  let state = cache.get(el);
  if (!state) {
    state = create(el);
    cache.set(el, state);
  }
  return state;
}
