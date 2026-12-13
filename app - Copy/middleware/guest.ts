import { useAuthStore } from "~/stores/auth.store"

/** Login/register are for signed-out visitors; signed-in users go to their dashboard. */
export default defineNuxtRouteMiddleware(() => {
  const auth = useAuthStore()
  if (auth.isAuthenticated) return navigateTo(auth.dashboardPath)
})
