import { describe, expect, it } from 'vitest'
import { buildAdminBusinessInsert } from './admin-business-create'

const baseInput = {
  name: 'مخبز البلد',
  slug: 'makhbaz-albalad',
  business_type: 'restaurant' as const,
}

describe('buildAdminBusinessInsert', () => {
  it('creates an ownerless admin activity without requiring an owner phone', () => {
    const row = buildAdminBusinessInsert(baseInput)

    expect(row.owner_profile_id).toBeNull()
    expect(row.source).toBe('admin')
    expect(row.is_published).toBe(false)
  })

  it('preserves the selected existing platform user as the optional owner', () => {
    const row = buildAdminBusinessInsert({
      ...baseInput,
      owner_profile_id: '2fbb2f2b-13ca-4f0e-8f61-7ccf0a2c6631',
    })

    expect(row.owner_profile_id).toBe('2fbb2f2b-13ca-4f0e-8f61-7ccf0a2c6631')
    expect(row.source).toBe('admin')
    expect(row.is_published).toBe(false)
  })

  it('normalizes an empty owner value to null', () => {
    const row = buildAdminBusinessInsert({ ...baseInput, owner_profile_id: '' })

    expect(row.owner_profile_id).toBeNull()
  })

  it('always starts as a draft regardless of the requested UI publication state', () => {
    const formPayload = {
      ...baseInput,
      is_published: true,
    }

    const row = buildAdminBusinessInsert(formPayload)

    expect(row.is_published).toBe(false)
  })

  it('keeps custom categories pending admin approval', () => {
    const row = buildAdminBusinessInsert({
      ...baseInput,
      business_type: 'misc',
      custom_business_type: 'مغسلة ملابس',
    })

    expect(row.business_type_status).toBe('pending')
    expect(row.custom_business_type).toBe('مغسلة ملابس')
  })

  it('uses the approved status for built-in categories', () => {
    const row = buildAdminBusinessInsert(baseInput)

    expect(row.business_type_status).toBe('approved')
  })

  it('keeps online ordering disabled unless explicitly enabled', () => {
    expect(buildAdminBusinessInsert(baseInput).accepts_online_orders).toBe(false)
    expect(
      buildAdminBusinessInsert({ ...baseInput, accepts_online_orders: true }).accepts_online_orders,
    ).toBe(true)
  })
})
