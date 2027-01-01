/**
 * `@mapconductor/astro-for-tomtom/dsl`: the map views of ```mapconductor
 * blocks (MAP_DSL.md), js-elements' with this package's client entry. The
 * astro-sdk integration finds this entry through the `mapconductor.dsl` field
 * of package.json.
 */
import dsl from '@mapconductor/js-elements/tomtom/dsl';
import { withClient } from '@mapconductor/js-elements/dsl';

const astroDsl = withClient(dsl, '@mapconductor/astro-for-tomtom/client');
export const tomTomMapViews = astroDsl.mapViews!;
export default astroDsl;
