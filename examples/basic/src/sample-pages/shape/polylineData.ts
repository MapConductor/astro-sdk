/** PolylinePage's closed loop around Honolulu (the last point equals the first), as in the Android sample. */
export const POLYLINE_POINTS = [
  { latitude: 21.382314, longitude: -157.933097 }, // Honolulu center
  { latitude: 21.385314, longitude: -157.930097 }, // Northeast
  { latitude: 21.387314, longitude: -157.935097 }, // Northwest
  { latitude: 21.380314, longitude: -157.937097 }, // Southwest
  { latitude: 21.378314, longitude: -157.930097 }, // Southeast
  { latitude: 21.382314, longitude: -157.933097 }, // Back to center
] as const;
