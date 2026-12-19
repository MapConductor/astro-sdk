// RasterLayerPage's header measurement mode (`?probeHeaders=1`): the GSI layer
// and the controls go, a same-origin probe layer comes in its place.
//
// ヘッダ計測モードで使うタイルの宛先と指定値。同一オリジンの相対パスにしてあるのが
// 重要（extraHeaders 付きの fetch を別オリジンへ飛ばすとプリフライトが挟まる）。
// 値は android-sdk / ios-sdk の計測ページと同じ。
import { RasterLayerSource } from '@mapconductor/js-sdk-core';
import { MAP_ID } from '../../lib/mapId';

const PROBE_TEMPLATE = '/__mc-header-probe/{z}/{x}/{y}.png';
const PROBE_USER_AGENT = 'MapConductorRasterHeaderProbe/1.0';
const PROBE_HEADER_NAME = 'X-MapConductor-Test';
const PROBE_HEADER_VALUE = 'mapconductor-probe';

/** Replaces the page's `<RasterLayer>` with the probe layer; returns the undo. */
export function addHeaderProbe(gsiLayer: Element, controls: HTMLElement): () => void {
  const probe = document.createElement('mc-raster-layer');
  probe.id = 'mc-header-probe';
  probe.setAttribute('map', MAP_ID);
  probe.hidden = true;
  probe.setAttribute('params', JSON.stringify({
    source: RasterLayerSource.UrlTemplate({ template: PROBE_TEMPLATE, tileSize: 256 }),
    opacity: 1,
    userAgent: PROBE_USER_AGENT,
    extraHeaders: { [PROBE_HEADER_NAME]: PROBE_HEADER_VALUE },
  }));
  gsiLayer.replaceWith(probe);
  controls.hidden = true;
  return () => probe.remove();
}
