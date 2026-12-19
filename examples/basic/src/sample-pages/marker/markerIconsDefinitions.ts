/**
 * The React / Vue examples' MarkerIconsPage data: the markers and the Kotlin-ish
 * snippet each one's bubble shows. Imported by the page's `<script>` only (it
 * imports npm packages, so the frontmatter must not import it).
 */
import {
  ColorDefaultIcon,
  ImageDefaultIcon,
  ImageIcon,
  MarkerIconSize,
  type MarkerIcon,
} from '@mapconductor/js-sdk-core';
// Framework-free marker icons: there is no astro-icons, pages use js-icons directly.
import {
  CircleIcon,
  FlagIcon,
  PhotoCardPinIcon,
  RightTailInfoBubbleIcon,
  RoundInfoBubbleIcon,
  RoundedSquarePinIcon,
  TeardropPinIcon,
  ThumbnailPinIcon,
} from '@mapconductor/js-icons';

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

export const WEATHER_ICON_URL = svgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="14" fill="#facc15"/>
    <g stroke="#f59e0b" stroke-width="5" stroke-linecap="round">
      <path d="M32 5v9"/><path d="M32 50v9"/><path d="M5 32h9"/><path d="M50 32h9"/>
      <path d="M13 13l7 7"/><path d="M44 44l7 7"/><path d="M51 13l-7 7"/><path d="M20 44l-7 7"/>
    </g>
  </svg>
`);

export const HUMAN_ICON_URL = svgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="14" fill="#dbeafe"/>
    <circle cx="32" cy="22" r="10" fill="#2563eb"/>
    <path d="M14 58c2.4-12.5 9-20 18-20s15.6 7.5 18 20z" fill="#1d4ed8"/>
  </svg>
`);

export const LAUNCHER_ICON_URL = svgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#22c55e"/>
    <path d="M20 25h24v20a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#ecfccb"/>
    <path d="M23 25l-5-8M41 25l5-8" stroke="#ecfccb" stroke-width="4" stroke-linecap="round"/>
    <circle cx="27" cy="34" r="2.5" fill="#16a34a"/>
    <circle cx="37" cy="34" r="2.5" fill="#16a34a"/>
  </svg>
`);

export const THUMBNAIL_PHOTO_URL = svgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72">
    <rect width="96" height="72" fill="#7dd3fc"/>
    <circle cx="22" cy="18" r="10" fill="#fef08a"/>
    <path d="M0 72 L30 30 L52 56 L68 38 L96 72 Z" fill="#15803d"/>
    <path d="M0 72 L26 40 L48 72 Z" fill="#166534"/>
  </svg>
`);

export const DEFAULT_MARKER_ICON_URL = svgDataUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <path d="M32 60S13 38 13 25a19 19 0 1 1 38 0c0 13-19 35-19 35z" fill="#ef4444"/>
    <circle cx="32" cy="25" r="8" fill="#ffffff"/>
  </svg>
`);

export interface MarkerDefinition {
  id: string;
  lat: number;
  lng: number;
  icon: MarkerIcon | null;
  extra: string;
}

/** What the page loads before building the markers (null: not loaded). */
export interface MarkerIconImages {
  human: HTMLImageElement | null;
  launcher: HTMLImageElement | null;
  weatherPng: string | null;
  defaultMarkerPng: string | null;
  thumbnailPng: string | null;
  label: HTMLCanvasElement | null;
}

export function markerDefinitions(images: MarkerIconImages): MarkerDefinition[] {
  const definitions: MarkerDefinition[] = [
    {
      id: 'default-scale-0-7',
      lat: 0.018,
      lng: 0.004,
      icon: new ColorDefaultIcon({ fillColor: '#ff0000', scale: 0.7, label: '0.7', debug: true }),
      extra: `DefaultIcon(
  scale = 0.7,
  label = "0.7",
  debug = true,
)`,
    },
    {
      id: 'default-scale-1-0',
      lat: 0.018,
      lng: 0.006,
      icon: new ColorDefaultIcon({ fillColor: '#ff0000', scale: 1, label: '1.0', debug: true }),
      extra: `DefaultIcon(
  scale = 1.0,
  label = "1.0",
  debug = true,
)`,
    },
    {
      id: 'default-scale-1-4',
      lat: 0.018,
      lng: 0.009,
      icon: new ColorDefaultIcon({ fillColor: '#ff0000', scale: 1.4, label: '1.4', debug: true }),
      extra: `DefaultIcon(
  scale = 1.4,
  label = "1.4",
  debug = true,
)`,
    },
    {
      id: 'default-scale-2-1',
      lat: 0.018,
      lng: 0.013,
      icon: new ColorDefaultIcon({ fillColor: '#ff0000', scale: 2.1, label: '2.1', debug: true }),
      extra: `DefaultIcon(
  scale = 2.1,
  label = "2.1",
  debug = true,
)`,
    },
    {
      id: 'default',
      lat: 0.014,
      lng: 0.004,
      icon: null,
      extra: 'DefaultIcon()',
    },
    {
      id: 'default-yellow',
      lat: 0.014,
      lng: 0.008,
      icon: new ColorDefaultIcon({ fillColor: '#ffff00', strokeColor: '#000000', strokeWidth: 2 }),
      extra: `DefaultIcon(
  fillColor = Color.Yellow,
  strokeColor = Color.Black,
  strokeWidth = 2.dp,
)`,
    },
    {
      id: 'default-labeled',
      lat: 0.014,
      lng: 0.012,
      icon: new ColorDefaultIcon({
        fillColor: '#2ef527',
        strokeColor: '#fc225c',
        label: 'AB',
        labelTextColor: '#ffffff',
        labelStrokeColor: '#000000',
      }),
      extra: `DefaultIcon(
  fillColor = Color(red = 0x2E, green = 0xF5, blue = 0x27),
  strokeColor = Color(red = 0xFC, green = 0x22, blue = 0x5C),
  label = "AB",
  labelTextColor = Color.White,
  labelStrokeColor = Color.Black,
)`,
    },
    {
      id: 'circle-icon',
      lat: 0.006,
      lng: 0.004,
      icon: new CircleIcon('#0000ff', { strokeColor: '#ffffff', strokeWidth: 2 }),
      extra: `CircleIcon(
  fillColor = Color.Blue,
  strokeColor = Color.White,
  strokeWidth = 2.dp,
)`,
    },
    {
      id: 'flag-icon',
      lat: 0.006,
      lng: 0.007,
      icon: new FlagIcon('#008000', { strokeColor: '#808080', strokeWidth: 1 }),
      extra: `FlagIcon(
  fillColor = Color.Green,
  strokeColor = Color.Gray,
  strokeWidth = 1.dp,
)`,
    },
    {
      id: 'teardrop-pin-icon',
      lat: 0.002,
      lng: 0.008,
      icon: new TeardropPinIcon('#d62b4c', { holeColor: '#ffffff' }),
      extra: `TeardropPinIcon(
  fillColor = Color(red = 0xD6, green = 0x2B, blue = 0x4C),
  holeColor = Color.White,
)`,
    },
    {
      id: 'rounded-square-pin-icon',
      lat: 0.002,
      lng: 0.012,
      icon: new RoundedSquarePinIcon('#d22a44', { holeColor: '#ffffff' }),
      extra: `RoundedSquarePinIcon(
  fillColor = Color(red = 0xD2, green = 0x2A, blue = 0x44),
  holeColor = Color.White,
)`,
    },
    {
      id: 'thumbnail-pin-icon',
      lat: 0.002,
      lng: 0.004,
      icon: new ThumbnailPinIcon(images.thumbnailPng ?? THUMBNAIL_PHOTO_URL, { iconSize: 56 }),
      extra: `ThumbnailPinIcon(
  imageUrl = photoDataUrl,
  iconSize = 56,
)`,
    },
    {
      id: 'photo-card-pin-icon',
      lat: 0.008,
      lng: 0.019,
      icon: new PhotoCardPinIcon(images.thumbnailPng ?? THUMBNAIL_PHOTO_URL, 'ホテル藍', '¥12,800'),
      extra: `PhotoCardPinIcon(
  imageUrl = photoDataUrl,
  title = "ホテル藍",
  subtitle = "¥12,800",
)`,
    },
    {
      id: 'round-info-bubble-icon',
      lat: 0.006,
      lng: 0.012,
      icon: new RoundInfoBubbleIcon(images.defaultMarkerPng ?? DEFAULT_MARKER_ICON_URL, '$197', {
        fillColor: '#ffffff',
        scale: 1,
        iconSize: MarkerIconSize.Small,
      }),
      extra: `RoundInfoBubbleIcon(
  label = "$197",
  fillColor = Color.White,
  scale = 1,
  iconSize = MarkerIconSize.Small,
)`,
    },
    {
      id: 'right-tail-info-bubble-icon',
      lat: 0,
      lng: 0.004,
      icon: new RightTailInfoBubbleIcon(images.weatherPng ?? WEATHER_ICON_URL, '5時間37分', '304マイル', {
        fillColor: '#ffffff',
        labelTextColor: '#000000',
        scale: 0.8,
      }),
      extra: `RightTailInfoBubbleIcon(
  label = "5 Hours and 37 minutes",
  snippet = "304 miles.",
  fillColor = Color.White,
  labelTextColor = Color.Black,
  scale = 0.8,
)`,
    },
  ];

  if (images.human) {
    definitions.splice(7, 0, {
      id: 'drawable-human',
      lat: 0.01,
      lng: 0.004,
      icon: new ImageDefaultIcon({ backgroundImage: images.human }),
      extra: `DrawableDefaultIcon(
  backgroundDrawable = icon,
)`,
    });
  }

  if (images.launcher) {
    definitions.splice(8, 0, {
      id: 'drawable-launcher',
      lat: 0.01,
      lng: 0.006,
      icon: new ImageDefaultIcon({ backgroundImage: images.launcher, strokeColor: '#000000', scale: 1.5 }),
      extra: `DrawableDefaultIcon(
  backgroundDrawable = icon,
  strokeColor = Color.Black,
  scale = 1.5,
)`,
    });
  }

  // ImageIcon takes the image's URL as is: the SDK redraws once it has loaded.
  definitions.splice(9, 0, {
    id: 'image-weather',
    lat: 0.01,
    lng: 0.009,
    icon: new ImageIcon(WEATHER_ICON_URL, { debug: true, anchor: { x: 0.5, y: 1 } }),
    extra: `ImageIcon(
  drawable = icon,
  debug = true,
  anchor = PointF(0.5, 1.0),
)`,
  });

  if (images.label) {
    definitions.splice(10, 0, {
      id: 'image-label',
      lat: 0.01,
      lng: 0.012,
      icon: new ImageIcon(images.label, { anchor: { x: 0.5, y: 1 } }),
      extra: `ImageIcon(
  drawable = createMarkerWithLabelIcon(label),
  anchor = Offset(0.5, 1.0),
)`,
    });
  }

  return definitions;
}

export function loadImage(url: string, signal: AbortSignal): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(signal.aborted ? null : image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

/** The Vue example's useRasterizedDataUrl: an SVG drawn to a canvas, as a PNG data URL. */
export async function rasterizedDataUrl(url: string, signal: AbortSignal): Promise<string | null> {
  const loaded = await loadImage(url, signal);
  if (!loaded) return null;
  const canvas = document.createElement('canvas');
  canvas.width = loaded.naturalWidth || loaded.width || 64;
  canvas.height = loaded.naturalHeight || loaded.height || 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(loaded, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

/** The Vue example's useLabeledMarkerImage: a blue pin with a label, drawn on a canvas. */
export function labeledMarkerImage(label: string): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(48, 138);
  ctx.bezierCurveTo(41, 112, 18, 91, 18, 56);
  ctx.bezierCurveTo(18, 34, 31, 20, 48, 20);
  ctx.bezierCurveTo(65, 20, 78, 34, 78, 56);
  ctx.bezierCurveTo(78, 91, 55, 112, 48, 138);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 48, 68);
  return canvas;
}
