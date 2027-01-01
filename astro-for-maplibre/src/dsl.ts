/**
 * `@mapconductor/astro-for-maplibre/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md), js-elements' with this package's client entry. The
 * astro-sdk integration finds this entry through the `mapconductor.dsl` field
 * of package.json. No maplibre-gl at build time.
 */
import dsl from '@mapconductor/js-elements/maplibre/dsl';
import { withClient } from '@mapconductor/js-elements/dsl';

const astroDsl = withClient(dsl, '@mapconductor/astro-for-maplibre/client');
export const mapLibreMapViews = astroDsl.mapViews!;
export default astroDsl;
