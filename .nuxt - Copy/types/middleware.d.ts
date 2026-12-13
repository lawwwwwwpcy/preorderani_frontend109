import type { NavigationGuard } from 'vue-router'
export type MiddlewareKey = "auth" | "consumer" | "farmer" | "guest"
declare module 'nuxt/app' {
  interface PageMeta {
    middleware?: MiddlewareKey | NavigationGuard | Array<MiddlewareKey | NavigationGuard>
  }
}