import { z } from 'zod';

const startSchema = z.object({
  type: z.literal('START'),
  endpoints: z.record(z.string(), z.array(z.string())),
});

const stopSchema = z.object({
  type: z.literal('STOP'),
});

export const pingMessageScheme = z.discriminatedUnion('type', [
  startSchema,
  stopSchema,
]);
