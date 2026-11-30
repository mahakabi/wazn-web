import 'server-only';
import { z } from 'zod';

const schema = z.object({
  API_URL: z.url().default('http://localhost:3000'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

/** Server-side configuration, validated once. */
export const env = schema.parse({ API_URL: process.env.API_URL, NODE_ENV: process.env.NODE_ENV });
