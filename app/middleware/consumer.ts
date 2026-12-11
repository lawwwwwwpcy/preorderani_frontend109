import { useAuthStore } from "~/stores/auth.store"

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  if (!auth.isAuthenticated) return navigateTo({ path: "/login", query: { redirect: to.fullPath } })
  if (auth.role !== "consumer") return navigateTo("/unauthorized")
})
