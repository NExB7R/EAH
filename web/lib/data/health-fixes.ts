'use server'

import { createServiceClient } from '@/lib/supabase/service'
import { requireAdmin } from '@/lib/auth/admin'
import { logAudit } from '@/lib/logging/audit'
import { getBusinessIdsMissingPrimaryBranch } from './health-check-utils'

// ═══════════════════════════════════════════════════════════
// EAH — Health Check Auto-Fixes (2026-11-09)
// إصلاحات آمنة للمشاكل الشائعة
// ═══════════════════════════════════════════════════════════

type FixResult = { ok: true; message: string; affected: number } | { ok: false; error: string }

export async function fixHealthIssue(checkId: string): Promise<FixResult> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return { ok: false, error: 'غير مصرح' }

  const svc = createServiceClient()

  try {
    switch (checkId) {
      case 'published-without-branch': {
        // Never repair historical QA/demo activities in the connected project.
        const { data: businesses, error: businessesError, count: businessCount } = await svc
          .from('businesses')
          .select('id, slug, name, area, city, address_text, working_hours', { count: 'exact' })
          .eq('is_published', true)
          .not('slug', 'ilike', 'demo-%')
          .not('slug', 'ilike', 'qa-test-%')
          .not('slug', 'ilike', 'eah-qa-test-%')
          .limit(500)

        if (businessesError || businessCount === null) {
          return { ok: false, error: 'تعذر قراءة الأنشطة المنشورة قبل الإصلاح. لم يتم تغيير أي بيانات.' }
        }

        const operationalBusinesses = businesses ?? []
        if (businessCount > operationalBusinesses.length) {
          return {
            ok: false,
            error: 'عدد الأنشطة يتجاوز حد الدفعة الآمنة (500). لم يتم تنفيذ إصلاح جزئي؛ راجع الحالة وقسّم الإصلاح.',
          }
        }

        if (operationalBusinesses.length === 0) {
          return { ok: true, message: 'لا توجد أنشطة منشورة غير تجريبية تحتاج إصلاحًا', affected: 0 }
        }

        const ids = operationalBusinesses.map((business) => business.id)
        const { data: existing, error: branchesError } = await svc
          .from('business_branches')
          .select('business_id')
          .in('business_id', ids)
          .eq('is_primary', true)

        if (branchesError) {
          return { ok: false, error: 'تعذر قراءة الفروع الأساسية الحالية. لم يتم تغيير أي بيانات.' }
        }

        const primaryBusinessIds = (existing ?? []).map((branch) => branch.business_id)
        const missingIds = new Set(
          getBusinessIdsMissingPrimaryBranch(operationalBusinesses, primaryBusinessIds),
        )
        const needBranch = operationalBusinesses.filter((business) => missingIds.has(business.id))

        if (needBranch.length === 0) {
          return { ok: true, message: 'كل الأنشطة المنشورة غير التجريبية لديها فرع أساسي', affected: 0 }
        }

        const rows = needBranch.map((business) => ({
          business_id: business.id,
          name: business.name,
          area: business.area || business.city || 'شبين القناطر',
          address_text: business.address_text || null,
          is_primary: true,
          is_active: true,
          working_hours: (business.working_hours as Record<string, unknown>) || {},
        }))

        const { error: insertError } = await svc.from('business_branches').insert(rows)
        if (insertError) return { ok: false, error: 'تعذر إنشاء الفروع الأساسية. راجع صحة النظام.' }

        await logAudit(ctx.supabase, {
          actorUserId: ctx.userId,
          action: 'health.fix.published_without_branch',
          entityType: 'business_branches',
          metadata: { affected: rows.length },
        })

        return {
          ok: true,
          message: 'تم إنشاء ' + rows.length + ' فرع أساسي للأنشطة غير التجريبية',
          affected: rows.length,
        }
      }

      case 'orphan-branches': {
        const { error, count } = await svc
          .from('business_branches')
          .delete({ count: 'exact' })
          .is('business_id', null)

        if (error) return { ok: false, error: `فشل الحذف: ${error.message}` }

        await logAudit(ctx.supabase, {
          actorUserId: ctx.userId,
          action: 'health.fix.orphan_branches',
          entityType: 'business_branches',
          metadata: { deleted: count ?? 0 },
        })

        return { ok: true, message: `تم حذف ${count ?? 0} فرع يتيم`, affected: count ?? 0 }
      }

      case 'stale-orders': {
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        const { error, count } = await svc
          .from('order_requests')
          .update({ status: 'expired', expired_at: new Date().toISOString() }, { count: 'exact' })
          .in('status', ['sent', 'seen'])
          .lt('created_at', yesterday)

        if (error) return { ok: false, error: `فشل التحديث: ${error.message}` }

        await logAudit(ctx.supabase, {
          actorUserId: ctx.userId,
          action: 'health.fix.stale_orders',
          entityType: 'order_requests',
          metadata: { expired: count ?? 0 },
        })

        return { ok: true, message: `تم إنهاء ${count ?? 0} طلب معلق`, affected: count ?? 0 }
      }

      default:
        return { ok: false, error: 'هذا الفحص مش بيقبل الإصلاح التلقائي' }
    }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'فشل غير متوقع' }
  }
}
