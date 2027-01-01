/**
 * Values a page can build in `.astro` frontmatter and pass as props, with the
 * same names and constructors as js-sdk-core (= Android):
 *
 * ```astro
 * ---
 * import { ColorDefaultIcon, createGeoPoint } from '@mapconductor/astro-sdk';
 * ---
 * <Marker position={createGeoPoint({ latitude: 36.2, longitude: 137.9 })}
 *         icon={new ColorDefaultIcon({ fillColor: '#2a7', label: 'A' })} />
 * ```
 *
 * They are `@mapconductor/js-elements/codec`'s. Imported on the server and in the browser.
 */
export * from '@mapconductor/js-elements/codec';
