export type PublicReviewerProfile = {
  display_name: string | null
  alias: string | null
  display_name_mode: string | null
  avatar_url: string | null
  hide_avatar: boolean | null
}

export type PublicReviewer = {
  display_name: string
  avatar_url: string | null
}

const ANONYMOUS_REVIEWER_NAME = 'مستخدم EAH'

/**
 * Apply the account-wide display-name choice before a profile is joined to a
 * public business review. Never send the source profile or its user ID to UI.
 */
export function toPublicReviewer(profile: PublicReviewerProfile | null | undefined): PublicReviewer {
  if (!profile) {
    return { display_name: ANONYMOUS_REVIEWER_NAME, avatar_url: null }
  }

  const displayName = profile.display_name?.trim() || ANONYMOUS_REVIEWER_NAME
  const alias = profile.alias?.trim() || null
  const avatarUrl = profile.hide_avatar ? null : profile.avatar_url

  if (profile.display_name_mode === 'anonymous') {
    return { display_name: ANONYMOUS_REVIEWER_NAME, avatar_url: null }
  }

  if (profile.display_name_mode === 'alias') {
    return {
      display_name: alias ?? ANONYMOUS_REVIEWER_NAME,
      avatar_url: avatarUrl,
    }
  }

  if (profile.display_name_mode === 'both' && alias) {
    return {
      display_name: `${displayName} (${alias})`,
      avatar_url: profile.avatar_url,
    }
  }

  return { display_name: displayName, avatar_url: profile.avatar_url }
}
