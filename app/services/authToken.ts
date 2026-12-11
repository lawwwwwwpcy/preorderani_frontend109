const TOKEN_KEY = "preorderani:api-token"

export function getAuthToken(): string | null {
  if (!import.meta.client) return null
  return window.sessionStorage.getItem(TOKEN_KEY) ?? window.localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token: string, remember: boolean): void {
  if (!import.meta.client) return
  window.sessionStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(TOKEN_KEY)
  ;(remember ? window.localStorage : window.sessionStorage).setItem(TOKEN_KEY, token)
}

export function clearAuthToken(): void {
  if (!import.meta.client) return
  window.sessionStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(TOKEN_KEY)
}
