import { useAuthStore } from "~/stores/auth.store"
import { useNotificationStore } from "~/stores/notification.store"

/** Thin composable over the auth store for pages and components. */
export function useAuth() {
  const store = useAuthStore()

  /** Only follow same-site redirects that this role may open. */
  const safeRedirect = (target: unknown, role: "consumer" | "farmer"): string | null => {
    if (typeof target !== "string" || !target.startsWith("/") || target.startsWith("//")) return null
    if (target.startsWith("/consumer") && role !== "consumer") return null
    if (target.startsWith("/farmer") && role !== "farmer") return null
    return target
  }

  /** Where the Reserve button on a card should go for the current visitor (null = cannot reserve). */
  const reserveLink = (harvestId: string): string | null => {
    const target = `/consumer/confirm/${harvestId}`
    if (!store.isAuthenticated) return `/login?redirect=${encodeURIComponent(target)}`
    return store.role === "consumer" ? target : null
  }

  const logout = async () => {
    store.logout()
    await navigateTo("/")
  }

  return { store, safeRedirect, reserveLink, logout }
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase()
}
