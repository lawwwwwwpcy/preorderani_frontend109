const STORAGE_PREFIX = "preorderani:profile-photo:"

export function getProfilePhoto(userId: string): string | undefined {
  if (!import.meta.client) return undefined
  return window.localStorage.getItem(STORAGE_PREFIX + userId) || undefined
}

export function setProfilePhoto(userId: string, photo?: string): void {
  if (!import.meta.client) return
  const key = STORAGE_PREFIX + userId
  if (photo) window.localStorage.setItem(key, photo)
  else window.localStorage.removeItem(key)
}
