// The samples: one folder per page, one Markdown file per language
// (src/content/samples/<page>/<lang>.md), the files the page names next to them.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORIES } from './i18n/ui';

const samples = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/samples' }),
  schema: z.object({
    title: z.string(),
    /** One line for the list and the page's description. */
    description: z.string(),
    category: z.enum(CATEGORIES),
    /** The order in the category. */
    order: z.number(),
  }),
});

export const collections = { samples };
