import { useAuthStore } from "~/stores/auth.store"

/** Any signed-in account. */
export default defineNuxtRouteMiddleware((to) => {
  if (!useAuthStore().isAuthenticated) {
    return navigateTo({ path: "/login", query: { redirect: to.fullPath } })
  }
})
