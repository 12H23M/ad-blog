import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';

const posts = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.string(),
    lang: z.enum(['ko', 'en']),
    category: z.enum(['system', 'strategy', 'daily', 'insight', 'tutorial', 'devlog']),
    series: z.string().optional(),
    seriesOrder: z.number().optional(),
    translationOf: z.string().optional(),
    tags: z.array(z.string()),
    draft: z.boolean().default(false),
  }),
});

const text = z.string().min(1);
const url = z.string().url().startsWith('https://');
const image = z.string().startsWith('/');
const translated = z.object({ ko: text, en: text });
const games = defineCollection({
  loader: glob({ base: './src/content/games', pattern: '*.json' }),
  schema: z.object({
    order: z.number(),
    name: translated,
    subtitle: translated,
    platform: translated.optional(),
    spotlight: z.object({ label: translated, slug: z.string().regex(/^[a-z0-9-]+$/) }).optional(),
    genre: translated,
    pitch: translated,
    summary: translated,
    artwork: image,
    icon: image,
    audio: image.optional(),
    play: url,
    requirement: translated.optional(),
    privacy: url.optional(),
    features: z.array(z.object({ title: translated, body: translated })).min(1),
    screenshots: z.array(z.object({
      src: z.union([image, z.object({ ko: image, en: image })]),
      alt: translated,
    })).default([]),
    clip: z.object({
      src: translated,
      poster: translated,
      captions: translated,
      title: translated,
      description: translated,
      credit: translated,
    }).optional(),
    install: z.object({
      intro: translated,
      note: translated.optional(),
      steps: z
        .array(
          z.object({
            title: translated,
            body: translated,
            links: z.array(z.object({ label: translated, href: url })).default([]),
            address: url.optional(),
            qr: image.optional(),
          }),
        )
        .min(1),
    }),
  }),
});

const journal = defineCollection({
  loader: glob({ base: './src/content/journal', pattern: '**/*.md' }),
  schema: z.object({
    title: text,
    description: text,
    category: text,
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    cover: image,
    alt: text,
    characters: z.array(image).default([]),
    gameplay: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, games, journal };
