/**
 * `@mapconductor/astro-for-openlayers/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md), js-elements' with this package's client entry. The
 * astro-sdk integration finds this entry through the `mapconductor.dsl` field
 * of package.json.
 */
import dsl from '@mapconductor/js-elements/openlayers/dsl';
import { withClient } from '@mapconductor/js-elements/dsl';

const astroDsl = withClient(dsl, '@mapconductor/astro-for-openlayers/client');
export const openLayersMapViews = astroDsl.mapViews!;
export default astroDsl;
