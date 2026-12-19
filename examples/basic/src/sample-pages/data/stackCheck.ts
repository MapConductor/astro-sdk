// The Vue example's polyline/boston/StackCheck.vue and circle/boston/StackCheck.vue
// (`?stack=1` on the roads / trees page): other overlays where the roads / trees
// are, to see the stack. The page puts the states on empty collections.
import {
  createCircleState,
  createGeoPoint,
  createMarkerState,
  createPolygonState,
  createPolylineState,
  type CircleState,
  type GeoPoint,
  type MarkerState,
  type PolygonState,
  type PolylineState,
} from '@mapconductor/js-sdk-core';

/** Opaque colours, so a pixel shows which one is on top. */
export const STACK_SQUARE_COLOR = '#7C3AED';
export const STACK_ROAD_COLOR = '#00C853';

/**
 * Roads page. Bottom to top it must read: polygon tiles (a grid of 2,500
 * squares, enough to be tiled) < the circle < the road tiles < the marker.
 */
export function roadsStack(center: GeoPoint): { squares: PolygonState[]; circle: CircleState; marker: MarkerState } {
  const squares: PolygonState[] = [];
  const step = 0.0004, size = 0.0003;
  const p = (a: number, b: number) => createGeoPoint({ latitude: a, longitude: b });
  for (let i = 0; i < 50; i++) {
    for (let j = 0; j < 50; j++) {
      const lat = center.latitude - 0.01 + i * step, lng = center.longitude - 0.01 + j * step;
      squares.push(createPolygonState({
        id: `stack-sq-${i}-${j}`,
        points: [p(lat, lng), p(lat, lng + size), p(lat + size, lng + size), p(lat + size, lng)],
        fillColor: 'rgba(124, 58, 237, 0.85)',
        strokeColor: 'transparent',
        strokeWidth: 0,
      }));
    }
  }
  const circle = createCircleState({
    id: 'stack-circle', center: createGeoPoint({ latitude: center.latitude + 0.002, longitude: center.longitude + 0.003 }),
    radiusMeters: 180, fillColor: 'rgba(14, 165, 233, 0.9)', strokeColor: '#0369a1', strokeWidth: 2,
  });
  const marker = createMarkerState({ id: 'stack-marker', position: center });
  return { squares, circle, marker };
}

const ROWS = 50;
const STEP = 0.0004;
const SIZE = 0.0003;
// Degrees of latitude the marker stands south of the road of its cell.
const MARKER_BELOW_ROAD = 0.0001;

/**
 * Trees page. Bottom to top it must read: polygon tiles (2,500 squares) < the
 * tree circles (tiled) < road tiles (2,500 short polylines, tiled too) < the marker.
 * Each square has a road along its north edge's inner side; the road of the cell
 * at the centre runs across the marker.
 */
export function treesStack(center: GeoPoint): { squares: PolygonState[]; roads: PolylineState[]; marker: MarkerState } {
  const squares: PolygonState[] = [];
  const roads: PolylineState[] = [];
  const p = (a: number, b: number) => createGeoPoint({ latitude: a, longitude: b });
  for (let i = 0; i < ROWS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const lat = center.latitude - (ROWS / 2) * STEP + i * STEP;
      const lng = center.longitude - (ROWS / 2) * STEP + j * STEP;
      squares.push(createPolygonState({
        id: `stack-sq-${i}-${j}`,
        points: [p(lat, lng), p(lat, lng + SIZE), p(lat + SIZE, lng + SIZE), p(lat + SIZE, lng)],
        fillColor: STACK_SQUARE_COLOR,
        strokeColor: 'transparent',
        strokeWidth: 0,
      }));
      // From inside the square to past its east edge: over the square, then over the bare map.
      const roadLat = lat + SIZE * 0.75;
      roads.push(createPolylineState({
        id: `stack-road-${i}-${j}`,
        points: [p(roadLat, lng + SIZE * 0.25), p(roadLat, lng + STEP)],
        strokeColor: STACK_ROAD_COLOR,
        strokeWidth: 4,
      }));
    }
  }
  const marker = createMarkerState({
    id: 'stack-marker',
    // A little south of the road, so the road runs across the pin's head.
    position: createGeoPoint({ latitude: center.latitude + SIZE * 0.75 - MARKER_BELOW_ROAD, longitude: center.longitude + SIZE * 0.6 }),
  });
  return { squares, roads, marker };
}
