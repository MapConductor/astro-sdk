/**
 * The style-adjustments page's presets as rules (the React / Vue examples'
 * `rulesFor`). Imported by the page's script only (it imports js-vectorstyle).
 */
import { buildStyleRules, LayerRole, NO_STYLE_RULES, type StyleRules } from '@mapconductor/js-vectorstyle';
import type { StylePreset } from './styleAdjustmentsPresets';

const grey = (level: number) => {
  const channel = Math.round(Math.max(0, Math.min(1, level)) * 255);
  return `rgb(${channel},${channel},${channel})`;
};

/** android の `StylePreset` / iOS の `StylePreset` と同じ 4 つ。 */
export function styleRulesFor(preset: StylePreset, roadLightness: number): StyleRules {
  const road = grey(roadLightness);
  switch (preset) {
    case 'asAuthored':
      return NO_STYLE_RULES;
    case 'roads':
      return buildStyleRules((rules) => {
        rules.all({ color: '#000000' });
        rules.role(LayerRole.label, { visible: false });
        rules.role(LayerRole.roadCasing, { color: grey(0.19) });
        rules.role(LayerRole.road, { color: road, widthScale: 1.4 });
      });
    case 'night':
      return buildStyleRules((rules) => {
        rules.all({ colorFilter: { darken: 0.55 } });
        rules.role(LayerRole.road, { color: road });
        rules.role(LayerRole.water, { color: 'rgb(10,28,43)' });
      });
    case 'water':
      return buildStyleRules((rules) => {
        rules.all({ visible: false });
        rules.role(LayerRole.background, { visible: true, color: grey(0.95) });
        rules.role(LayerRole.water, { visible: true, color: 'rgb(46,112,184)' });
      });
  }
}
