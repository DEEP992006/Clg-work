import { z } from "zod";

/** Offset pagination — admin tables ("page 3 of 12"). */
export const OffsetQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type OffsetQuery = z.infer<typeof OffsetQuerySchema>;

export const OffsetMetaSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  total_pages: z.number().int(),
});
export type OffsetMeta = z.infer<typeof OffsetMetaSchema>;

/** Cursor pagination — student lists (stable infinite scroll). */
export const CursorQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type CursorQuery = z.infer<typeof CursorQuerySchema>;

export const CursorMetaSchema = z.object({
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});
export type CursorMeta = z.infer<typeof CursorMetaSchema>;
