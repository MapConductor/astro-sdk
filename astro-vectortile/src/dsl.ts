/**
 * `@mapconductor/astro-vectortile/dsl`: js-elements' DSL definitions
 * (`@mapconductor/js-elements/vectortile/dsl`) with this package's client entry.
 * The astro-sdk integration finds it through the `mapconductor.dsl` field of
 * package.json. Data only.
 */
import dsl from '@mapconductor/js-elements/vectortile/dsl';
import { withClient } from '@mapconductor/js-elements/dsl';

export default withClient(dsl, '@mapconductor/astro-vectortile/client');
