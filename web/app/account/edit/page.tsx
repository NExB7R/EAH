import { redirect } from 'next/navigation'
import { getUserSession } from '@/lib/data/user'
import { getFullProfile } from '@/lib/data/account'
import { getMyPrivacySettings } from '@/lib/data/privacy'
import { PrivacySection } from '@/components/account/privacy-section'
import { ProfileHeader } from '@/components/profile/profile-header'
import type { BadgeKind, ProfileRole } from '@/lib/profile/role-theme'
import EditProfileForm from './edit-form'

export const dynamic = 'force-dynamic'

export default async function EditPage() {
  const session = await getUserSession()
  if (!session) redirect('/auth?next=/account/edit')

  const profile = await getFullProfile(session.userId)
  if (!profile) redirect('/auth?next=/account/edit')

  const privacy = await getMyPrivacySettings()

  const role = session.role
  const displayNameMode =
    profile.display_name_mode === 'real' ||
    profile.display_name_mode === 'alias' ||
    profile.display_name_mode === 'both' ||
    profile.display_name_mode === 'anonymous'
      ? profile.display_name_mode
      : 'real'

  const primaryRole: ProfileRole =
    session.role === 'super_admin'
      ? 'super_admin'
      : session.role === 'merchant'
        ? 'merchant'
        : 'customer'

  const headerBadges: BadgeKind[] = []
  if (session.isVerified) headerBadges.push('verified')
  if (session.isPaidMember) headerBadges.push('premium')
  if (session.hasActiveAds) headerBadges.push('advertiser')

  return (
    <div>
      <ProfileHeader
        displayName={profile.display_name}
        avatarUrl={profile.avatar_url}
        role={primaryRole}
        subtitle="تعديل بياناتك وخصوصيتك"
        badges={headerBadges}
      />
      {privacy && <PrivacySection initial={privacy} context="user" />}

      <EditProfileForm
        initial={{
          displayName: profile.display_name,
          alias: profile.alias,
          gender: profile.gender,
          bio: profile.bio,
          defaultArea: profile.default_area,
          avatarUrl: profile.avatar_url,
          displayNameMode,
          hideAvatar: profile.hide_avatar,
          hideFavorites: profile.hide_favorites,
          hideFollowing: profile.hide_following,
          role,
          isVerified: session.isVerified,
          isPaidMember: session.isPaidMember,
          phoneVerified: !!profile.phone_verified_at,
        }}
      />
    </div>
  )
}
