/**
 * `@mapconductor/astro-for-cesium/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md), js-elements' with this package's client entry. The
 * astro-sdk integration finds this entry through the `mapconductor.dsl` field
 * of package.json.
 */
import dsl from '@mapconductor/js-elements/cesium/dsl';
import { withClient } from '@mapconductor/js-elements/dsl';

const astroDsl = withClient(dsl, '@mapconductor/astro-for-cesium/client');
export const cesiumMapViews = astroDsl.mapViews!;
export default astroDsl;
