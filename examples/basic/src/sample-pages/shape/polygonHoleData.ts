/**
 * PolygonHolePage's rings. A regional mask generously covering the Sapporo
 * area (Cesium cannot triangulate rings approaching hemisphere size, so the
 * outer ring stays regional) and two triangular holes.
 */
export const OUTER_POINTS = [
  { latitude: 44.2, longitude: 140.0 },
  { latitude: 44.2, longitude: 142.8 },
  { latitude: 42.0, longitude: 142.8 },
  { latitude: 42.0, longitude: 140.0 },
] as const;

export const INITIAL_HOLES = [
  [
    { latitude: 43.100869, longitude: 141.352909 },
    { latitude: 43.044443, longitude: 141.411895 },
    { latitude: 43.050601, longitude: 141.306563 },
  ],
  [
    { latitude: 43.060351, longitude: 141.319905 },
    { latitude: 43.038285, longitude: 141.333247 },
    { latitude: 43.049062, longitude: 141.286901 },
  ],
] as const;
