/**
 * `@mapconductor/astro-geojson/dsl`: js-elements' DSL definitions
 * (`@mapconductor/js-elements/geojson/dsl`) with this package's client entry.
 * The astro-sdk integration finds it through the `mapconductor.dsl` field of
 * package.json. Data only.
 */
import dsl from '@mapconductor/js-elements/geojson/dsl';
import { withClient } from '@mapconductor/js-elements/dsl';

export default withClient(dsl, '@mapconductor/astro-geojson/client');
