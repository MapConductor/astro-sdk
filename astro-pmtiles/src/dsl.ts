/**
 * `@mapconductor/astro-pmtiles/dsl`: js-elements' DSL definitions
 * (`@mapconductor/js-elements/pmtiles/dsl`) with this package's client entry.
 * The astro-sdk integration finds it through the `mapconductor.dsl` field of
 * package.json. Data only.
 */
import dsl from '@mapconductor/js-elements/pmtiles/dsl';
import { withClient } from '@mapconductor/js-elements/dsl';

export default withClient(dsl, '@mapconductor/astro-pmtiles/client');
