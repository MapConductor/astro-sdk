/** Prop types of the components: js-sdk-react / js-sdk-vue's, minus callbacks (set those from a script). */
import type {
  CircleState,
  GeoPointInterface,
  GroundImageState,
  MarkerAnimation,
  MarkerIcon,
  MarkerState,
  Offset,
  PolygonState,
  PolylineState,
  RasterLayerSource,
  RasterLayerState,
  RectangleState,
  Serializable,
} from '@mapconductor/js-sdk-core';

export type LatLng = GeoPointInterface;
export interface Bounds { southWest: LatLng | null; northEast: LatLng | null }

interface Placement {
  /** Element id. Also the state's id, and what `getXxxState(id)` looks up. */
  id?: string;
  /** Id of the map, when this is written outside it (a map persisted across pages). */
  map?: string;
}

export type MarkerProps = Placement & ({ state: MarkerState } | {
  position: LatLng;
  zIndex?: number | null;
  clickable?: boolean;
  draggable?: boolean;
  icon?: MarkerIcon | null;
  animation?: MarkerAnimation | null;
  extra?: Serializable | null;
});

export type CircleProps = Placement & ({ state: CircleState } | {
  center: LatLng;
  radiusMeters: number;
  strokeColor?: string;
  strokeWidth?: number;
  fillColor?: string;
  zIndex?: number | null;
  geodesic?: boolean;
  clickable?: boolean;
  extra?: Serializable | null;
});

interface PolylineCommon {
  strokeColor?: string;
  strokeWidth?: number;
  geodesic?: boolean;
  clickable?: boolean;
  zIndex?: number;
  extra?: Serializable | null;
}
export type PolylineProps = Placement & ({ state: PolylineState } | (PolylineCommon & ({ points: LatLng[] } | { bounds: Bounds })));

interface PolygonCommon extends PolylineCommon { fillColor?: string }
export type PolygonProps = Placement & ({ state: PolygonState } | (PolygonCommon & ({ points: LatLng[]; holes?: LatLng[][] } | { bounds: Bounds })));

export type RectangleProps = Placement & ({ state: RectangleState } | {
  bounds: Bounds;
  strokeColor?: string;
  strokeWidth?: number;
  fillColor?: string;
  clickable?: boolean;
  zIndex?: number;
  extra?: Serializable | null;
});

export type GroundImageProps = Placement & ({ state: GroundImageState } | {
  bounds: Bounds;
  imageUrl: string;
  opacity?: number;
  tileSize?: number;
  clickable?: boolean;
  extra?: Serializable | null;
});

export type RasterLayerProps = Placement & ({ state: RasterLayerState } | {
  source: RasterLayerSource;
  opacity?: number;
  visible?: boolean;
  zIndex?: number;
  userAgent?: string;
  extraHeaders?: Record<string, string> | null;
  debug?: boolean;
});

/** `states`: what `createXxxState(...)` returns, or the params it takes. */
export interface CollectionProps<S> extends Placement { states: Iterable<S | Record<string, unknown>> }

export interface InfoBubbleStyleProps {
  bubbleColor?: string;
  borderColor?: string;
  borderWidth?: number;
  contentPadding?: number;
  cornerRadius?: number;
  tailSize?: number;
}
export interface InfoBubbleProps extends InfoBubbleStyleProps {
  /** Element id, for `getInfoBubble(id)` (to anchor it to a MarkerState from a script). */
  id?: string;
  /** Id of the map, when this is written outside it. */
  map?: string;
  class?: string;
  /** Id of a `<Marker>`. Leave out (and `position` too) to anchor it from a script. */
  marker?: string;
  position?: LatLng;
}
export interface InfoBubbleCustomProps { id?: string; marker?: string; tailOffset: Offset; map?: string; class?: string }
