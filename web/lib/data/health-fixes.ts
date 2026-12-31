'use server'

type FixResult = { ok: false; error: string }

/**
 * Health findings are advisory only.
 * Data-changing fixes were disabled until each action has a reviewed dry-run,
 * a reversible transaction plan and a verified audit record.
 */
export async function fixHealthIssue(_checkId: string): Promise<FixResult> {
  return {
    ok: false,
    error: 'الإصلاحات التلقائية متوقفة لحماية بيانات المنصة. راجع الخطوات المقترحة في لوحة صحة النظام.',
  }
}
