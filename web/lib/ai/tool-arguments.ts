import { z } from 'zod'

const shortText = z.string().trim().min(1).max(80)
const smallLimit = z.number().int().min(1).max(10).optional()

const TOOL_ARGUMENT_SCHEMAS = {
  search_businesses: z
    .object({
      query: shortText.optional(),
      area: shortText.optional(),
      type: z.enum(['restaurant', 'pharmacy', 'delivery_office', 'misc']).optional(),
      limit: smallLimit,
    })
    .strict(),
  get_business_details: z
    .object({
      slug: z.string().regex(/^[a-z0-9-]{1,100}$/i),
    })
    .strict(),
  get_my_stats: z.object({}).strict(),
  get_offers: z.object({ limit: smallLimit }).strict(),
  get_trending: z.object({ limit: smallLimit }).strict(),
  get_categories: z.object({}).strict(),
  get_businesses_by_area: z
    .object({
      area: shortText,
      limit: z.number().int().min(1).max(20).optional(),
    })
    .strict(),
}

export type AiToolName = keyof typeof TOOL_ARGUMENT_SCHEMAS

type ParsedToolArguments = {
  [Name in AiToolName]: {
    name: Name
    args: z.infer<(typeof TOOL_ARGUMENT_SCHEMAS)[Name]>
  }
}[AiToolName]

export type ToolArgumentsResult =
  | { ok: true; value: ParsedToolArguments }
  | { ok: false }

/**
 * Parse and strictly validate model-generated arguments before they can reach
 * a database-backed tool. Tool definitions are not treated as a trust boundary.
 */
export function parseToolArguments(name: string, raw: string): ToolArgumentsResult {
  if (raw.length > 4_096) return { ok: false }

  let input: unknown
  try {
    input = raw ? JSON.parse(raw) : {}
  } catch {
    return { ok: false }
  }

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false }
  }

  if (!Object.hasOwn(TOOL_ARGUMENT_SCHEMAS, name)) return { ok: false }

  const toolName = name as AiToolName
  const result = TOOL_ARGUMENT_SCHEMAS[toolName].safeParse(input)
  if (!result.success) return { ok: false }

  return {
    ok: true,
    value: { name: toolName, args: result.data } as ParsedToolArguments,
  }
}
