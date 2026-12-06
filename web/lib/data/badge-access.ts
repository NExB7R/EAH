export function canReadBadgeTarget(
  viewerUserId: string | null,
  targetUserId: string,
  role: unknown,
  roleReadFailed: boolean,
): boolean {
  if (!viewerUserId) return false
  if (viewerUserId === targetUserId) return true
  return !roleReadFailed && role === 'super_admin'
}
