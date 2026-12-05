import { describe, expect, it } from 'vitest'
import { toPublicReviewer } from './public-reviewer'

describe('toPublicReviewer', () => {
  const profile = {
    display_name: 'أحمد محمد',
    alias: 'البرنس',
    display_name_mode: 'real',
    avatar_url: 'https://example.test/avatar.webp',
    hide_avatar: false,
  }

  it('uses the real display name by default', () => {
    expect(toPublicReviewer(profile)).toEqual({
      display_name: 'أحمد محمد',
      avatar_url: 'https://example.test/avatar.webp',
    })
  })

  it('uses the alias without leaking the real name in alias-only mode', () => {
    expect(toPublicReviewer({ ...profile, display_name_mode: 'alias' })).toEqual({
      display_name: 'البرنس',
      avatar_url: 'https://example.test/avatar.webp',
    })
  })

  it('shows both names only when both mode is selected', () => {
    expect(toPublicReviewer({ ...profile, display_name_mode: 'both' })).toEqual({
      display_name: 'أحمد محمد (البرنس)',
      avatar_url: 'https://example.test/avatar.webp',
    })
  })

  it('removes both name and avatar when anonymous mode is selected', () => {
    expect(toPublicReviewer({ ...profile, display_name_mode: 'anonymous' })).toEqual({
      display_name: 'مستخدم EAH',
      avatar_url: null,
    })
  })

  it('fails closed when the alias is missing', () => {
    expect(toPublicReviewer({ ...profile, alias: null, display_name_mode: 'alias' })).toEqual({
      display_name: 'مستخدم EAH',
      avatar_url: 'https://example.test/avatar.webp',
    })
  })

  it('hides the avatar when the account privacy flag is enabled', () => {
    expect(toPublicReviewer({ ...profile, hide_avatar: true })).toEqual({
      display_name: 'أحمد محمد',
      avatar_url: null,
    })
  })

  it('keeps the real-name choice but suppresses the avatar when only hide_avatar is enabled', () => {
    expect(
      toPublicReviewer({ ...profile, display_name_mode: 'both', hide_avatar: true }),
    ).toEqual({
      display_name: 'أحمد محمد (البرنس)',
      avatar_url: null,
    })
  })

  it('returns a generic identity if the profile is unavailable', () => {
    expect(toPublicReviewer(null)).toEqual({
      display_name: 'مستخدم EAH',
      avatar_url: null,
    })
  })
})
