import { z } from 'zod';

/** What the browser may send to /api/page-view. Limits match War Room's contract. */
export const pageViewSchema = z.object({
  page: z
    .string()
    .startsWith('/')
    .transform((page) => page.split(/[?#]/, 1)[0])
    .pipe(z.string().max(300)),
  referrer: z.string().default(''),
  session_id: z.string().min(1).max(64),
  is_new_visitor: z.boolean(),
  load_time: z.int().min(0).max(120_000).nullable().default(null),
  screen_width: z.int().min(1).max(10_000).nullable().default(null),
});

export type PageViewInput = z.input<typeof pageViewSchema>;
export type PageView = z.output<typeof pageViewSchema> & { user_agent: string };
