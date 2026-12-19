// The Hello Map tutorial's code samples, for the Astro SDK: the React / Vue
// tutorials' five steps with the same app. The finished app (STEP5_CODE) is the
// code of the live map on the tutorial page (HelloMapTutorialPage.astro).
//
// Plain strings, no imports (see ASTRO_PORT.md: a .ts read by both the
// frontmatter and a script must not import npm packages).

type Phrase = { en: string } & Partial<Record<'ja' | 'es-419' | 'de' | 'th' | 'hi', string>>;
type Translate = (phrase: Phrase) => string;

export const STEP1_CODE = `npm create astro@latest hello-map -- --template minimal --install --yes
cd hello-map
npm run dev`;

export const STEP2_CODE = `npm install @mapconductor/astro-for-maplibre`;

export const STEP2_CONFIG_CODE = `// astro.config.mjs
import { defineConfig } from 'astro/config';
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  integrations: [mapconductor()],
});`;

export const STEP3_CODE = `---
// src/pages/index.astro
import { MapLibreDesign, MapLibreMapView } from '@mapconductor/astro-for-maplibre';
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/astro-sdk';

const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });
---
<div style="width: 100vw; height: 100vh">
  <MapLibreMapView
    id="map"
    mapDesignType={MapLibreDesign.OsmBright}
    cameraPosition={INITIAL_CAMERA}
  />
</div>`;

export const step4Code = (t: Translate) => `---
// ${t({
  en: '...in the frontmatter (between the --- lines)...',
  ja: '...frontmatter（--- の間）の中...',
  'es-419': '...en el frontmatter (entre las líneas ---)...',
  de: '...im Frontmatter (zwischen den ----Zeilen)...',
  th: '...ใน frontmatter (ระหว่างบรรทัด ---)...',
  hi: '...frontmatter (--- पंक्तियों के बीच) के अंदर...',
})}
import { Marker } from '@mapconductor/astro-sdk';
---
<!-- ${t({
  en: '...in the markup...',
  ja: '...マークアップの中...',
  'es-419': '...en el marcado...',
  de: '...im Markup...',
  th: '...ในมาร์กอัป...',
  hi: '...मार्कअप के अंदर...',
})} -->
<MapLibreMapView id="map" mapDesignType={MapLibreDesign.OsmBright} cameraPosition={INITIAL_CAMERA}>
  <Marker id="hello" position={TOKYO} />
</MapLibreMapView>`;

export const STEP5_CODE = `---
// src/pages/index.astro
import { MapLibreDesign, MapLibreMapView } from '@mapconductor/astro-for-maplibre';
import {
  InfoBubble,
  Marker,
  createGeoPoint,
  createMapCameraPosition,
} from '@mapconductor/astro-sdk';

const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });
---
<div style="width: 100vw; height: 100vh">
  <MapLibreMapView
    id="map"
    mapDesignType={MapLibreDesign.OsmBright}
    cameraPosition={INITIAL_CAMERA}
  >
    <Marker id="hello" position={TOKYO} />
    <InfoBubble id="hello-bubble">
      <div style="padding: 8px 12px; font-weight: 600">
        Hello, MapConductor
      </div>
    </InfoBubble>
  </MapLibreMapView>
</div>

<script>
  import { getInfoBubble, getMapView, getMarkerState } from '@mapconductor/astro-sdk/client';

  const marker = getMarkerState('hello');
  const bubble = getInfoBubble('hello-bubble');

  marker.onClick = () => { bubble.marker = marker; };
  getMapView('map').onMapClick = () => { bubble.marker = null; };
</script>`;
