import { defineCollection, z } from 'astro:content';

const tilsCollection = defineCollection({
  type: 'data',
  schema: z.object({
    date: z.string(),
    entries: z.array(z.object({
      time: z.string(),
      content: z.string(),
      tags: z.array(z.string()).optional(),
      source: z.string().optional()
    }))
  })
});

export const collections = {
  'tils': tilsCollection,
};