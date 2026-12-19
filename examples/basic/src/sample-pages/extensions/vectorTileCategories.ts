/**
 * The React / Vue examples' categories.ts: the vector-tile page's knobs as
 * the rules handed to the layer. Imported by the page's script only (it
 * imports js-vectorstyle); the plain values are in vectorTileCategoryData.ts.
 */
import { LayerRole, buildStyleRules, NO_STYLE_RULES, type StyleRules } from '@mapconductor/js-vectorstyle';
import { CATEGORY_ORDER, TINTED, type Category, type Palette } from './vectorTileCategoryData';

/**
 * What the sample's knobs are, and the roles each one reaches. Several roles
 * per knob, because a knob is a thing on the map and a role is a thing in the
 * style: "land" is the background plus the landuse patches plus the sites;
 * "water" is both the areas and the rivers. Roles rather than the style's own
 * layer ids. android-sdk / ios-sdk の `VectorTileCategory` と同じ並び・同じ既定色。
 */
export const ROLES_BY_CATEGORY: Record<Category, string[]> = {
  water: [LayerRole.water, LayerRole.waterway],
  land: [LayerRole.background, LayerRole.land, LayerRole.landuse],
  // A casing is a road too, so this reaches it.
  street: [LayerRole.road],
  building: [LayerRole.building],
  // Every symbol layer; on the raster path these are the transparent overlay.
  label: [LayerRole.label],
};

/**
 * Unticking a category switches its layers off in the document the renderer
 * is given, so they are not drawn at all. A colour *blends* rather than
 * replaces. `strength` of 0 with nothing hidden is `undefined`: the style as
 * its author wrote it, and nothing is compiled at all.
 */
export function styleRulesFor(
  hidden: Record<Category, boolean>,
  palette: Palette,
  strength: number,
): StyleRules | undefined {
  const gone = CATEGORY_ORDER.filter((category) => hidden[category]);
  if (gone.length === 0 && strength <= 0) return undefined;
  const rules = buildStyleRules((r) => {
    for (const category of gone) {
      for (const role of ROLES_BY_CATEGORY[category]) r.role(role, { visible: false });
    }
    if (strength <= 0) return;
    for (const category of TINTED) {
      if (hidden[category]) continue;
      for (const role of ROLES_BY_CATEGORY[category]) {
        r.role(role, { colorFilter: { mix: { color: palette[category], amount: strength } } });
      }
    }
  });
  return rules.json === NO_STYLE_RULES.json ? undefined : rules;
}
