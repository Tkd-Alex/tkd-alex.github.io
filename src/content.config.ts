import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.string() });

const log = defineCollection({
  loader: file('src/data/log.yaml'),
  schema: z.object({
    date: z.union([z.string(), z.number()]).transform(String),
    title: z.string(),
    type: z.enum([
      'work',
      'project',
      'contribution',
      'writing',
      'talk',
      'teaching',
      'research',
      'competition',
      'press',
      'education',
      'certification',
    ]),
    summary: z.string(),
    links: z.array(link).default([]),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    series: z.string().optional(),
    volume: z.number().optional(),
    repo: z.string().url().optional(),
    linkedin: z.string().url().optional(),
  }),
});

export const collections = { log, writing };
