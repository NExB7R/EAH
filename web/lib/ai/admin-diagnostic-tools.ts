import 'server-only'

import { z } from 'zod'
import type { ToolDefinition } from './providers'
import { buildAdminAdvisorSnapshot, sanitizeAdminIncident } from './admin-diagnostics'
import { getErrorsWithFilters, getHealthSummary } from '@/lib/data/health'
import { runHealthChecks } from '@/lib/data/health-checks'

const EmptyArgs = z.object({}).strict()
const RecentArgs = z.object({ limit: z.number().int().min(1).max(5).default(5) }).strict()

export const ADMIN_DIAGNOSTIC_TOOLS: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'refresh_health_checks',
      description:
        'Run the existing read-only admin health checks and return a sanitized aggregate snapshot. This tool never changes application data.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_error_metrics',
      description:
        'Read aggregate counts of system errors for 24 hours, 7 days, unresolved and critical. No identifiers, paths or raw error text are returned.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_recent_incidents',
      description:
        'Read up to five recent unresolved incidents. Returns only sanitized severity, source, message and timestamp; never returns IDs, user identifiers, paths or metadata.',
      parameters: {
        type: 'object',
        properties: { limit: { type: 'integer', minimum: 1, maximum: 5 } },
        required: [],
      },
    },
  },
]

export const MAX_ADMIN_DIAGNOSTIC_TOOL_CALLS = 3

function parseArguments(raw: string): unknown {
  if (raw.length > 1024) throw new Error('Diagnostic tool arguments exceed the allowed size.')
  try {
    return JSON.parse(raw) as unknown
  } catch {
    throw new Error('Diagnostic tool arguments are not valid JSON.')
  }
}

export async function executeAdminDiagnosticTool(
  name: string,
  rawArguments: string,
): Promise<Record<string, unknown>> {
  const args = parseArguments(rawArguments)

  switch (name) {
    case 'refresh_health_checks': {
      EmptyArgs.parse(args)
      const [health, summary] = await Promise.all([runHealthChecks(), getHealthSummary()])
      return {
        ok: true,
        tool: name,
        snapshot: buildAdminAdvisorSnapshot(health, summary),
      }
    }

    case 'get_error_metrics': {
      EmptyArgs.parse(args)
      const summary = await getHealthSummary()
      return {
        ok: true,
        tool: name,
        metrics: {
          available: summary.available,
          last24h: summary.last24h,
          last7d: summary.last7d,
          unresolved: summary.unresolved,
          critical24h: summary.critical24h,
        },
      }
    }

    case 'get_recent_incidents': {
      const parsed = RecentArgs.parse(args)
      const result = await getErrorsWithFilters({
        severity: 'all',
        resolved: 'unresolved',
        limit: parsed.limit,
      })
      if (!result.available) {
        return { ok: false, tool: name, error: 'Incident data is temporarily unavailable.' }
      }
      return {
        ok: true,
        tool: name,
        available: true,
        incidents: result.items.map((item) => {
          const safe = sanitizeAdminIncident({
            severity: item.severity,
            source: item.source,
            message: item.message,
            createdAt: item.created_at,
            resolved: item.resolved_at !== null,
          })
          return {
            severity: safe.severity,
            source: safe.source,
            message: safe.message,
            createdAt: safe.createdAt,
            resolved: safe.resolved,
          }
        }),
      }
    }

    default:
      throw new Error('Unsupported admin diagnostic tool.')
  }
}
