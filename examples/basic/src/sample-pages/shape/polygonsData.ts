/** What PolygonsPage's frontmatter and script share. */
import type { Phrase } from '../../samples/language';

export const COLUMNS = 10;
export const INITIAL_ROWS = 3;
export const ORIGIN = { latitude: 35.6895, longitude: 139.6917 };

/** The panel title, with the number of hexagons. */
export function polygonsTitle(count: number): Phrase {
  return {
    en: `Polygons (${count})`,
    ja: `複数のポリゴン（${count}）`,
    'es-419': `Polígonos (${count})`,
    de: `Polygone (${count})`,
    th: `โพลีกอนหลายรูป (${count})`,
    hi: `कई पॉलीगॉन (${count})`,
  };
}
