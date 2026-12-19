/**
 * The React / Vue examples' useStreetTreeMarkers without a framework: one
 * MarkerState per tree (built once the data is loaded) and `relabel`, which
 * names the visible trees by species when the camera stops.
 */
import {
  createGeoPoint,
  createGeoRectBounds,
  createMarkerState,
  type GeoRectBounds,
  type ImageIcon,
  type MapCameraPosition,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { createSpeciesIcons, LABEL_OUTLINE_PX, labelledIcon, labelSize } from './treeIcons';
import { chooseLabels, type LabelSide } from './streetTreeLabels';
import type { StreetTreeData } from './streetTreeData';

/** これより寄ったら樹種名を付ける。 */
export const LABEL_MIN_ZOOM = 16;

/** 点の大きさ（CSS px）。 */
const DOT_SIZE = 10;

/** zoom > 15 の iconScaleCallback と同じ値。ラベルの重なりはこの大きさで測る。 */
export const LABEL_ICON_SCALE = 1.4;

/**
 * 見えている範囲が分からないときに使う、中心から上下左右 `AROUND_CENTER_PX` の箱。
 * web の地図は開いた直後のカメラに見えている範囲を持たないことがある。画面より広めに
 * 取っても、画面の外の木にラベルが付くだけで害は無い。
 */
const AROUND_CENTER_PX = 1024;

function aroundCenter(camera: MapCameraPosition): GeoRectBounds {
  const world = 256 * 2 ** camera.zoom;
  const { latitude, longitude } = camera.position;
  const x = ((longitude + 180) / 360) * world;
  const phi = (latitude * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(phi) + 1 / Math.cos(phi)) / Math.PI) / 2) * world;
  const lng = (px: number) => (px / world) * 360 - 180;
  const lat = (py: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * py) / world))) * 180) / Math.PI;
  return createGeoRectBounds({
    southWest: createGeoPoint({ latitude: lat(y + AROUND_CENTER_PX), longitude: lng(x - AROUND_CENTER_PX) }),
    northEast: createGeoPoint({ latitude: lat(y - AROUND_CENTER_PX), longitude: lng(x + AROUND_CENTER_PX) }),
  });
}

export interface StreetTreeMarkers {
  readonly states: MarkerState[];
  /** カメラが止まったら呼ぶ。見えている木に樹種名を付け直す。 */
  relabel(camera: MapCameraPosition): void;
}

export function createStreetTreeMarkers(
  data: StreetTreeData,
  onMarkerClick: (marker: MarkerState) => void,
): StreetTreeMarkers {
  const { trees } = data;
  const icons = createSpeciesIcons(data.species.length, DOT_SIZE);
  const states = trees.map((tree, index) =>
    createMarkerState({
      id: String(index),
      position: createGeoPoint({ latitude: tree.latitude, longitude: tree.longitude }),
      extra: tree,
      icon: icons[tree.speciesIndex] ?? null,
      onClick: onMarkerClick,
    }));

  // 付けているラベル（木の添字 -> 向き）と、道路ごとの前回の向き。
  let labelled = new Map<number, LabelSide>();
  const roadSides = new Map<string, LabelSide>();
  const labelIcons = new Map<string, ImageIcon>();

  /**
   * 見えている木のうち、どれにどちら向きのラベルを付けるかを決め直し、変わった木だけ
   * アイコンを差し替える（`MarkerState.icon` をその場で書き換える）。android-sdk の
   * `StreetTreeViewModel.onCameraMoveEnd` と同じ。
   */
  const relabel = (camera: MapCameraPosition) => {
    let sides = new Map<number, LabelSide>();
    if (camera.zoom >= LABEL_MIN_ZOOM) {
      const bounds = camera.visibleRegion?.bounds ?? aroundCenter(camera);
      sides = chooseLabels({
        trees,
        bounds,
        zoom: camera.zoom,
        scale: LABEL_ICON_SCALE,
        dotSize: DOT_SIZE,
        gap: LABEL_OUTLINE_PX,
        labelSize,
        previousSides: roadSides,
      });
      for (const [index, side] of sides) roadSides.set(trees[index]!.roadName, side);
    }
    for (const index of labelled.keys()) {
      if (!sides.has(index)) states[index]!.icon = icons[trees[index]!.speciesIndex]!;
    }
    for (const [index, side] of sides) {
      if (labelled.get(index) === side) continue;
      const tree = trees[index]!;
      const key = `${tree.speciesIndex}/${side}`;
      let icon = labelIcons.get(key);
      if (!icon) {
        icon = labelledIcon(icons[tree.speciesIndex]!, tree.species, side);
        labelIcons.set(key, icon);
      }
      states[index]!.icon = icon;
    }
    labelled = sides;
  };

  return { states, relabel };
}
