// The GroundImagePage's corners and frame, shared by its frontmatter and its script.
import { createGeoPoint, type GeoPoint } from '@mapconductor/js-sdk-core';

export const GROUND_IMAGE_SW = createGeoPoint({ latitude: -26.484901389754125, longitude: 31.2995982170105 });
export const GROUND_IMAGE_NE = createGeoPoint({ latitude: -26.473569450536356, longitude: 31.31288051605225 });

/** The rectangular frame around the ground image: NE → NW → SW → SE → NE. */
export function framePoints(sw: GeoPoint, ne: GeoPoint): GeoPoint[] {
  return [
    ne,
    createGeoPoint({ latitude: ne.latitude, longitude: sw.longitude }),
    sw,
    createGeoPoint({ latitude: sw.latitude, longitude: ne.longitude }),
    ne,
  ];
}
