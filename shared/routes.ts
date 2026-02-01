import { z } from 'zod';
import { demographicData } from './schema';

export const errorSchemas = {
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  data: {
    list: {
      method: 'GET' as const,
      path: '/api/data',
      input: z.object({
        limit: z.coerce.number().optional().default(50),
        offset: z.coerce.number().optional().default(0),
      }).optional(),
      responses: {
        200: z.object({
          items: z.array(z.custom<typeof demographicData.$inferSelect>()),
          total: z.number()
        }),
      },
    },
  },
  analysis: {
    get: {
      method: 'GET' as const,
      path: '/api/analysis',
      responses: {
        200: z.object({
          totalCount: z.number(),
          raceCounts: z.record(z.string(), z.number()),
          averageAgeMen: z.number(),
          percentageBachelors: z.number(),
          percentageAdvancedEducationRich: z.number(),
          percentageNonAdvancedEducationRich: z.number(),
          minWorkHours: z.number(),
          percentageMinWorkHoursRich: z.number(),
          highestEarningCountry: z.string(),
          highestEarningCountryPercentage: z.number(),
          topOccupationIndiaRich: z.string(),
        }),
        500: errorSchemas.internal,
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

export type DemographicEntry = typeof demographicData.$inferSelect;
