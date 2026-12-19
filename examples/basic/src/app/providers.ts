// The providers the Astro example has a map for so far (ASTRO_PORT.md step 3 adds the rest).
// The URL paths are the React / Vue examples'.
export const PORTED_PROVIDER_PATHS = ['maplibre', 'maplibre-3d'] as const;
export type PortedProviderPath = (typeof PORTED_PROVIDER_PATHS)[number];

export const PROVIDER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'maplibre', label: 'MapLibre' },
];
