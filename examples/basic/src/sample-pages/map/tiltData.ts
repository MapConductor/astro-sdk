// TiltPage's data, shared by its frontmatter (anchor circles, the diagram at
// tilt 0) and its script (markers, the diagram as the slider moves). Keep in
// step with the Android / iOS tilt samples (TiltMapPageViewModel): the pages
// are compared side by side.
//
// No imports here on purpose: a module both the frontmatter and a page script
// import is transformed once for both, and a bare import in it (js-sdk-core)
// rewritten for the browser breaks the dev server's SSR (FailedToLoadModuleSSR).
// Each side computes the positions with its own Spherical.computeOffset.

/**
 * Most providers stop at 60 degrees; only ArcGIS really tilts to near 90, so
 * the slider goes to ±89 (as TiltMapPage.kt / TiltMapPage.swift).
 */
export const TILT_LIMIT = 89;

// The Eiffel Tower with the map turned 270 degrees clockwise, so the camera
// looks east. The non-zero bearing is deliberate: it exposed a driver bug where
// marker anchors were rotated with the map instead of the screen.
export const INIT_CAMERA = { lat: 48.858140690309604, lng: 2.2945027576710344, zoom: 17, bearing: 270 };

// A marker at the center plus 5 rings at 60 m intervals, 8 markers each (41).
const RING_COUNT = 5;
const RING_SPACING_METERS = 60;
const MARKERS_PER_RING = 8;
export const CENTER_COLOR = '#111827';
export const RING_COLORS = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db'];

// A small circle under each marker: circles are drawn on the ground, markers at
// a fixed screen size, so a pin tip drifting off its circle is a marker fault.
export const ANCHOR_RADIUS_METERS = 2.5;
export const ANCHOR_FILL_COLOR = '#ff00ff';
export const ANCHOR_STROKE_COLOR = '#000000';

/** A marker `distance` m from the center towards `heading` (Spherical.computeOffset). */
export interface TiltMarkerSpec { id: string; distance: number; heading: number; color: string }

export const CENTER = { latitude: INIT_CAMERA.lat, longitude: INIT_CAMERA.lng };

export const TILT_MARKERS: TiltMarkerSpec[] = [
  { id: 'tilt-center', distance: 0, heading: 0, color: CENTER_COLOR },
  ...Array.from({ length: RING_COUNT }, (_unused, ringIndex) => ringIndex + 1).flatMap((ring) =>
    Array.from({ length: MARKERS_PER_RING }, (_unused, step) => {
      const heading = step * (360 / MARKERS_PER_RING);
      return {
        id: `tilt-ring${ring}-${heading}`,
        distance: ring * RING_SPACING_METERS,
        heading,
        color: RING_COLORS[ring - 1]!,
      };
    }),
  ),
];

/** TiltCameraDiagram of TiltMapPage.kt / .swift: same formula, same colours. Returns the SVG's content. */
export function tiltDiagram(value: number): { viewBox: string; content: string } {
  const width = 280;
  const height = 120;
  const groundY = height * 0.78;
  const originX = width * 0.5;
  const baseCameraY = height * 0.22;
  const tiltAbs = Math.min(Math.abs(value), 90);
  const tiltRad = (tiltAbs * Math.PI) / 180;
  const altitudePx = groundY - baseCameraY;
  const targetDistance = Math.min(altitudePx * Math.tan(tiltRad), width * 0.44);
  const targetX = value < 0 ? originX - targetDistance : originX;
  const targetY = groundY;
  const cameraX = value > 0 ? originX + targetDistance : originX;
  const cameraY = baseCameraY;
  const sightEndX = value === 0 ? cameraX : targetX;
  const sightEndY = targetY;
  const cameraBody = [
    [cameraX - 12, cameraY - 8],
    [cameraX + 14, cameraY - 4],
    [cameraX + 10, cameraY + 10],
    [cameraX - 12, cameraY + 8],
  ].map((p) => p.join(',')).join(' ');
  const content = [
    `<line x1="${width * 0.08}" y1="${groundY}" x2="${width * 0.94}" y2="${groundY}" stroke="#E4E0EC" stroke-width="3" stroke-linecap="round" />`,
    `<line x1="${cameraX}" y1="${cameraY}" x2="${cameraX}" y2="${groundY}" stroke="#8E879A" stroke-width="2" />`,
    `<circle cx="${cameraX}" cy="${cameraY}" r="8" fill="#5DA7FF" />`,
    `<circle cx="${targetX}" cy="${targetY}" r="7" fill="#FF6259" />`,
    `<line x1="${cameraX}" y1="${cameraY}" x2="${sightEndX}" y2="${sightEndY}" stroke="#FFC857" stroke-width="4" stroke-linecap="round" />`,
    `<polygon points="${cameraBody}" fill="#2F2A38" stroke="rgba(255,255,255,0.7)" stroke-width="1.5" />`,
    `<circle cx="${originX}" cy="${groundY}" r="3.5" fill="#8E879A" />`,
    `<line x1="${Math.min(cameraX, targetX)}" y1="${groundY + 12}" x2="${Math.max(cameraX, targetX)}" y2="${groundY + 12}" stroke="#B8AFCA" stroke-width="2" stroke-linecap="round" />`,
  ].join('');
  return { viewBox: `0 0 ${width} ${height}`, content };
}
