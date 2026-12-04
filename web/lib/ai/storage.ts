import { createClient } from '@/lib/supabase/server'
import type { BusinessMetrics, ComparisonData } from '@/lib/data/insights'
import type { AnalysisResult } from './business-advisor'
import { getPlanRetention, type PlanRetention, type RetentionPlanSnapshot } from './retention'

// ═══════════════════════════════════════════════════════════
// EAH — Insights Storage + Retention
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// 1. Get Retention for Business
// ═══════════════════════════════════════════════════════════

export async function getBusinessRetention(businessId: string): Promise<PlanRetention | null> {
  const supabase = await createClient()
  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from('business_subscriptions')
    .select(
      'is_trial, plan:subscription_plans(code, price_egp, duration_days, features)',
    )
    .eq('business_id', businessId)
    .eq('status', 'active')
    .eq('is_trial', false)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('[ai-retention] failed to load active plan:', error.message)
    // Never fall back to the free tier on a read failure: that could delete a
    // paid merchant's older reports. Skip cleanup until entitlement is known.
    return null
  }

  const plan = data?.plan as unknown as RetentionPlanSnapshot
  return getPlanRetention(
    plan
      ? {
          ...plan,
          is_trial: data?.is_trial ?? false,
        }
      : null,
  )
}

// ═══════════════════════════════════════════════════════════
// 2. Save Insight + Apply Retention
// ═══════════════════════════════════════════════════════════

export type SaveInsightInput = {
  businessId: string
  metrics: BusinessMetrics
  analysis: AnalysisResult
  comparison: ComparisonData | null
  generatedBy: string | null
  aiNarrative: string | null
}

export async function saveInsight(
  input: SaveInsightInput,
): Promise<{ ok: true; insightId: string } | { ok: false; error: string }> {
  const supabase = await createClient()

  const retention = await getBusinessRetention(input.businessId)

  // 1. Insert new insight
  const { data: created, error: insertError } = await supabase
    .from('business_insights')
    .insert({
      business_id: input.businessId,
      period_start: input.metrics.periodStart,
      period_end: input.metrics.periodEnd,
      generated_by: input.generatedBy,
      data: input.metrics as unknown as Record<string, unknown>,
      score: input.analysis.score,
      summary: input.analysis.summary,
      top_points: {
        insights: input.analysis.insights,
        strengths: input.analysis.strengths,
        weaknesses: input.analysis.weaknesses,
        opportunities: input.analysis.opportunities,
        trends: input.analysis.trends,
      },
      recommendations: input.analysis.insights
        .filter((i) => i.action)
        .map((i) => ({ id: i.id, action: i.action })),
      comparison: input.comparison as unknown as Record<string, unknown> | null,
      ai_narrative: input.aiNarrative,
    })
    .select('id')
    .single()

  if (insertError || !created) {
    return { ok: false, error: insertError?.message ?? 'حصل خطأ' }
  }

  // Apply the retention policy before returning; background promises can be
  // terminated when a serverless request finishes.
  try {
    if (retention) await applyRetention(input.businessId, retention)
  } catch (retentionError) {
    console.error(
      '[ai-retention] cleanup failed:',
      retentionError instanceof Error ? retentionError.message : 'unknown error',
    )
  }

  return { ok: true, insightId: created.id }
}

// ═══════════════════════════════════════════════════════════
// 3. Apply Retention — حذف القديم + تحويل الباقي لملخص
// ═══════════════════════════════════════════════════════════

export async function applyRetention(businessId: string, retention: PlanRetention): Promise<void> {
  const supabase = await createClient()

  // كل التقارير مرتبة من الأحدث
  const { data: all, error: readError } = await supabase
    .from('business_insights')
    .select('id, created_at')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })

  if (readError) throw readError
  if (!all || all.length === 0) return

  // 1. حذف التقارير اللي فوق الحد الأقصى
  const toDelete = all.slice(retention.totalLimit).map((r) => r.id)
  if (toDelete.length > 0) {
    const { error } = await supabase.from('business_insights').delete().in('id', toDelete)
    if (error) throw error
  }

  // 2. تحويل التقارير القديمة (فوق completeLimit) لملخص فقط
  const toSummarize = all.slice(retention.completeLimit, retention.totalLimit).map((r) => r.id)

  if (toSummarize.length > 0) {
    const { error } = await supabase
      .from('business_insights')
      .update({
        data: {} as Record<string, unknown>,
        comparison: null,
      })
      .in('id', toSummarize)
    if (error) throw error
  }
}

// ═══════════════════════════════════════════════════════════
// 4. Storage Stats — للأدمن
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
// 5. Manual Cleanup — للأدمن
// ═══════════════════════════════════════════════════════════
