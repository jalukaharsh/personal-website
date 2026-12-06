import { defineCollection } from 'astro:content';
import { existsSync } from 'fs';
import { join } from 'path';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, CATEGORY_IDS } from './data/categories';
import { CONTENT_DIR } from '../scripts/content-dir.js';

// Content lives in the private personal-website-content repo (see scripts/content-dir.js).
if (!existsSync(join(CONTENT_DIR, 'posts'))) {
  throw new Error(
    `No content found at ${CONTENT_DIR}. Clone personal-website-content there, or set CONTENT_DIR`
  );
}

// Every post lives in <content>/posts/<kebab-case-title>.md and the filename is the URL slug.
// `category` is optional: only types of post with their own fields/page get one (see src/data/categories.ts).
// Everything else is expressed through free-form `tags`, which are independent of category.
// Optional fields are only rendered when present.
const postsSchema = z
  .object({
    title: z.string(),
    pubDate: z.coerce.date(),
    category: z.enum(CATEGORY_IDS).optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    description: z.string().optional(),
    pinned: z.boolean().default(false),
    // book-review
    author: z.string().optional(),
    publicationYear: z.number().optional(),
    // travel
    daysSpent: z.number().optional(),
  })
  .superRefine((post, ctx) => {
    if (!post.category) return;
    for (const field of CATEGORIES[post.category].requiredFields) {
      if (post[field] === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: [field],
          message: `"${field}" is required for category "${post.category}"`,
        });
      }
    }
  });

// The entry id is the filename without .md, i.e. the URL slug (the default id generator would
// re-slugify the name and hide a filename that doesn't match its title; validate-slugs enforces that).
const postsCollection = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: join(CONTENT_DIR, 'posts'),
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: postsSchema,
});

// One entry per file: <content>/quotes/all-quotes.json -> id "all-quotes"
const quotesCollection = defineCollection({
  loader: glob({ pattern: '*.json', base: join(CONTENT_DIR, 'quotes') }),
  schema: z.object({
    quotes: z.array(
      z.object({
        text: z.string(),
        author: z.string().optional(),
        source: z.string().optional(),
      })
    ),
  }),
});

// <content>/cities.json: an array of cities shown on the travel map; the name is the id.
const citiesCollection = defineCollection({
  loader: file(join(CONTENT_DIR, 'cities.json'), {
    parser: (text) => JSON.parse(text).map((city: { name: string }) => ({ id: city.name, ...city })),
  }),
  schema: z.object({
    name: z.string(),
    country: z.string(),
    x: z.number(),
    y: z.number(),
  }),
});

// Standalone pages written in markdown, e.g. <content>/pages/projects.md -> id "projects".
// They have no frontmatter: page titles and descriptions come from src/i18n/ui.ts.
const pagesCollection = defineCollection({
  loader: glob({ pattern: '*.md', base: join(CONTENT_DIR, 'pages') }),
  schema: z.object({}),
});

export const collections = {
  posts: postsCollection,
  quotes: quotesCollection,
  cities: citiesCollection,
  pages: pagesCollection,
};
