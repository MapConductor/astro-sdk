// The allowed rectangle of CameraRestrictionPage (around Tokyo Station),
// shared by its frontmatter (the red polygon) and its script (the restriction).
export const SOUTH = 35.63;
export const WEST = 139.70;
export const NORTH = 35.75;
export const EAST = 139.85;
export const MIN_ZOOM = 12;
export const MAX_ZOOM = 16;

export const START = { latitude: 35.681236, longitude: 139.767125 };

export const LIMITS_TEXT =
  `limits lat ${SOUTH.toFixed(2)}..${NORTH.toFixed(2)} lng ${WEST.toFixed(2)}..${EAST.toFixed(2)} zoom ${MIN_ZOOM}..${MAX_ZOOM}`;
