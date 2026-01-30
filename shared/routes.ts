import { z } from 'zod';
import { insertReviewSchema, reviews, testCases } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  reviews: {
    list: {
      method: 'GET' as const,
      path: '/api/reviews',
      responses: {
        200: z.array(z.custom<typeof reviews.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/reviews',
      input: z.object({
        prUrl: z.string().optional(),
        diffContent: z.string().optional(),
      }).refine(data => data.prUrl || data.diffContent, {
        message: "Either PR URL or Diff Content must be provided",
      }),
      responses: {
        201: z.custom<typeof reviews.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/reviews/:id',
      responses: {
        200: z.object({
          review: z.custom<typeof reviews.$inferSelect>(),
          testCases: z.array(z.custom<typeof testCases.$inferSelect>()),
        }),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/reviews/:id/generate',
      responses: {
        202: z.custom<typeof reviews.$inferSelect>(), // Accepted/Processing
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
