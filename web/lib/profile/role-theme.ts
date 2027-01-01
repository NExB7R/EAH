// EAH — Role theme + badges (shared across all profile pages)
export type ProfileRole = 'super_admin' | 'merchant' | 'customer'
export type BadgeKind = 'verified' | 'premium' | 'new' | 'advertiser' | 'merchant'

export const ROLE_THEME: Record<
  ProfileRole,
  { label: string; gradient: string; soft: string; onSoft: string }
> = {
  super_admin: {
    label: 'الإدارة',
    gradient: 'linear-gradient(135deg, var(--gold-primary), var(--purple-primary))',
    soft: 'var(--gold-soft)',
    onSoft: 'var(--gold-light)',
  },
  merchant: {
    label: 'صاحب النشاط',
    gradient: 'linear-gradient(135deg, var(--purple-primary), var(--purple-neon))',
    soft: 'var(--purple-soft)',
    onSoft: 'var(--purple-light)',
  },
  customer: {
    label: 'المستخدم',
    gradient: 'linear-gradient(135deg, var(--bg-surface), var(--bg-elevated))',
    soft: 'var(--bg-surface)',
    onSoft: 'var(--text-secondary)',
  },
}

export const BADGE_META: Record<BadgeKind, { label: string; bg: string; fg: string }> = {
  verified: { label: 'موثّق', bg: 'var(--teal-06)', fg: 'var(--teal)' },
  premium: { label: 'مميز', bg: 'var(--gold-soft)', fg: 'var(--gold-light)' },
  new: { label: 'جديد', bg: 'var(--purple-soft)', fg: 'var(--purple-light)' },
  advertiser: { label: 'معلن', bg: 'var(--gold-soft)', fg: 'var(--gold-light)' },
  merchant: { label: 'صاحب النشاط', bg: 'var(--purple-soft)', fg: 'var(--purple-light)' },
}
