'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth/admin'
import { logAuditPhase } from '@/lib/logging/audit'

// ═══════════════════════════════════════════════════════════
// EAH — Admin Featured Actions
// ═══════════════════════════════════════════════════════════

type ActionResult = { ok: true } | { ok: false; error: string }

// ─── تفعيل / إلغاء التمييز ───
export async function toggleFeatured(
  businessId: string,
  isFeatured: boolean,
): Promise<ActionResult> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return { ok: false, error: ctx.error }
  const { supabase } = ctx

  const patch = isFeatured
    ? {
        is_featured: false,
        featured_pin: false,
        featured_until: null,
      }
    : {
        is_featured: true,
        featured_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      }

  const auditInput = {
    actorUserId: ctx.userId,
    action: isFeatured ? 'featured.disable' : 'featured.enable',
    entityType: 'business',
    entityId: businessId,
  }
  if (!(await logAuditPhase(supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية التعديل. لم يتغير التمييز.' }
  }

  const { error } = await supabase.from('businesses').update(patch).eq('id', businessId)
  if (error) {
    await logAuditPhase(supabase, auditInput, 'failed')
    return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  }
  if (!(await logAuditPhase(supabase, auditInput, 'succeeded'))) {
    console.error('[audit] featured toggle completed but the outcome event could not be persisted')
  }
  revalidatePath('/admin/featured')
  revalidatePath('/')
  revalidatePath('/featured')
  return { ok: true }
}

// ─── Pin / Unpin ───
export async function togglePin(businessId: string, pinned: boolean): Promise<ActionResult> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return { ok: false, error: ctx.error }
  const { supabase } = ctx

  const auditInput = {
    actorUserId: ctx.userId,
    action: pinned ? 'featured.unpin' : 'featured.pin',
    entityType: 'business',
    entityId: businessId,
  }
  if (!(await logAuditPhase(supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية التعديل. لم تتغير حالة التثبيت.' }
  }

  const { error } = await supabase
    .from('businesses')
    .update({ featured_pin: !pinned })
    .eq('id', businessId)

  if (error) {
    await logAuditPhase(supabase, auditInput, 'failed')
    return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  }
  if (!(await logAuditPhase(supabase, auditInput, 'succeeded'))) {
    console.error(
      '[audit] featured pin change completed but the outcome event could not be persisted',
    )
  }
  revalidatePath('/admin/featured')
  revalidatePath('/')
  return { ok: true }
}

// ─── ترتيب (1-10) ───
export async function setFeaturedOrder(businessId: string, order: number): Promise<ActionResult> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return { ok: false, error: ctx.error }
  const { supabase } = ctx

  const safe = Math.max(1, Math.min(10, Math.floor(order)))

  const auditInput = {
    actorUserId: ctx.userId,
    action: 'featured.reorder',
    entityType: 'business',
    entityId: businessId,
    metadata: { order: safe },
  }
  if (!(await logAuditPhase(supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية تغيير الترتيب. لم يتغير ترتيب النشاط.' }
  }

  const { error } = await supabase
    .from('businesses')
    .update({ featured_order: safe })
    .eq('id', businessId)

  if (error) {
    await logAuditPhase(supabase, auditInput, 'failed')
    return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  }
  if (!(await logAuditPhase(supabase, auditInput, 'succeeded'))) {
    console.error('[audit] featured reorder completed but the outcome event could not be persisted')
  }
  revalidatePath('/admin/featured')
  revalidatePath('/')
  return { ok: true }
}

// ─── تمديد المدة ───
export async function extendFeaturedUntil(businessId: string, days: number): Promise<ActionResult> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return { ok: false, error: ctx.error }
  const { supabase } = ctx

  const safeDays = Math.max(1, Math.min(365, Math.floor(days)))
  const until = new Date(Date.now() + safeDays * 24 * 60 * 60 * 1000).toISOString()

  const auditInput = {
    actorUserId: ctx.userId,
    action: 'featured.extend',
    entityType: 'business',
    entityId: businessId,
    metadata: { days: safeDays },
  }
  if (!(await logAuditPhase(supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية التمديد. لم تتغير المدة.' }
  }

  const { error } = await supabase
    .from('businesses')
    .update({ featured_until: until })
    .eq('id', businessId)

  if (error) {
    await logAuditPhase(supabase, auditInput, 'failed')
    return { ok: false, error: 'تعذر تنفيذ العملية. حاول مرة أخرى.' }
  }
  if (!(await logAuditPhase(supabase, auditInput, 'succeeded'))) {
    console.error(
      '[audit] featured extension completed but the outcome event could not be persisted',
    )
  }
  revalidatePath('/admin/featured')
  return { ok: true }
}

// ═══════════════════════════════════════════════════════════
// Bulk Reorder (Drag & Drop)
// ═══════════════════════════════════════════════════════════

const reorderSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(200),
})

export async function reorderFeatured(ids: string[]): Promise<ActionResult> {
  const ctx = await requireAdmin()
  if (!ctx.ok) return ctx

  const parsed = reorderSchema.safeParse({ ids })
  if (!parsed.success) return { ok: false, error: 'قائمة غير صالحة' }

  const auditInput = {
    actorUserId: ctx.userId,
    action: 'featured.reorder_bulk',
    entityType: 'business',
    metadata: { count: parsed.data.ids.length },
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'requested'))) {
    return { ok: false, error: 'تعذر تسجيل نية إعادة الترتيب. لم يتم تغيير الترتيب.' }
  }

  // تحديث featured_order لكل نشاط حسب ترتيبه في المصفوفة
  // نستخدم Promise.all بدل bulk update (أسرع من loop مع await)
  const updates = parsed.data.ids.map((id, index) =>
    ctx.supabase
      .from('businesses')
      .update({ featured_order: index + 1 })
      .eq('id', id),
  )

  const results = await Promise.all(updates)
  const failed = results.find((r) => r.error)
  if (failed?.error) {
    await logAuditPhase(ctx.supabase, auditInput, 'failed')
    return {
      ok: false,
      error: 'تعذر حفظ ترتيب الأنشطة المميزة. راجع بعض التحديثات قبل إعادة المحاولة.',
    }
  }
  if (!(await logAuditPhase(ctx.supabase, auditInput, 'succeeded'))) {
    console.error(
      '[audit] featured bulk reorder completed but the outcome event could not be persisted',
    )
  }

  revalidatePath('/admin/featured')
  revalidatePath('/')
  return { ok: true }
}
