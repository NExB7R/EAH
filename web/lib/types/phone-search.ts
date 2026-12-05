// EAH — Phone Search Result Type (shared between server + client)
import { z } from 'zod'

export type PhoneLookupMode = 'full' | 'trust_only' | 'anonymous'

const linkedBusinessSchema = z.object({
  name: z.string(),
  slug: z.string(),
  type: z.string(),
  is_verified: z.boolean(),
  rating_avg: z.number().finite().nullable(),
  rating_count: z.number().int().nonnegative(),
  is_open: z.boolean(),
  area: z.string().nullable(),
})

export const phoneSearchResultSchema = z.union([
  z.object({ ok: z.literal(false), error: z.string() }),
  z.object({
    ok: z.literal(true),
    found: z.literal(false),
    reason: z.string().optional(),
    error: z.string().optional(),
  }),
  z.object({
    ok: z.literal(true),
    found: z.literal(true),
    viewer: z.enum(['admin', 'user']),
    privacy_mode: z.enum(['full', 'trust_only', 'anonymous']).optional(),
    display_name: z.string().nullable().optional(),
    avatar_url: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    bio: z.string().nullable().optional(),
    business: linkedBusinessSchema.nullable().optional(),
  }),
])

export type PhoneSearchResult = z.infer<typeof phoneSearchResultSchema>
export type LinkedBusiness = z.infer<typeof linkedBusinessSchema>
