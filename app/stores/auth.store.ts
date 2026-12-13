import { defineStore } from "pinia"
import type { PublicUser, Role } from "~/types/user"
import { authService } from "~/services/authService"
import { ApiError } from "~/services/apiClient"
import { toPublicUser } from "~/services/apiMappers"
import { useUserStore } from "./user.store"

export interface RegisterInput { fullName: string; email: string; password: string; role: Role }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const useAuthStore = defineStore("auth", {
  state: () => ({ currentUserId: null as string | null, restored: false }),
  getters: {
    user(state): PublicUser | null {
      return state.currentUserId ? useUserStore().byId(state.currentUserId) ?? null : null
    },
    isAuthenticated: (state) => !!state.currentUserId,
    role(): Role | null { return this.user?.role ?? null },
    accountId(): string | null { return this.user?.accountId ?? null },
    dashboardPath(): string {
      return this.role === "farmer" ? "/farmer/dashboard" : this.role === "consumer" ? "/consumer/dashboard" : "/login"
    },
  },
  actions: {
    async restore() {
      if (!authService.hasSession()) {
        this.currentUserId = null
        this.restored = true
        return
      }
      try {
        const user = await authService.getProfile()
        useUserStore().upsert(user)
        this.currentUserId = user.id
      } catch (error) {
        if (error instanceof ApiError && error.statusCode === 401) {
          authService.clearSession()
          this.currentUserId = null
        } else {
          throw error
        }
      } finally {
        this.restored = true
      }
    },
    async register(input: RegisterInput): Promise<PublicUser> {
      const fullName = input.fullName.trim()
      const email = input.email.trim().toLowerCase()
      if (!fullName) throw new Error("Please enter your full name.")
      if (!EMAIL_RE.test(email)) throw new Error("Please enter a valid email address.")
      if (input.password.length < 6) throw new Error("Password must be at least 6 characters.")
      if (input.role !== "consumer" && input.role !== "farmer") throw new Error("Please choose an account type.")

      const user = await authService.register({ ...input, fullName, email })
      useUserStore().upsert(user)
      return toPublicUser(user)
    },
    async login(email: string, password: string, remember = true): Promise<PublicUser> {
      if (!email.trim() || !password) throw new Error("Enter your email and password.")
      const user = await authService.login(email, password, remember)
      useUserStore().upsert(user)
      this.currentUserId = user.id
      return toPublicUser(user)
    },
    async loginWithGoogleToken(token: string): Promise<PublicUser> {
      const user = await authService.loginWithToken(token, true)
      useUserStore().upsert(user)
      this.currentUserId = user.id
      return toPublicUser(user)
    },
    logout() {
      this.currentUserId = null
      authService.clearSession()
    },
    requireUser(role?: Role): PublicUser {
      const user = this.user
      if (!user) throw new Error("Please log in to continue.")
      if (role && user.role !== role) throw new Error("You do not have permission to do that.")
      return user
    },
  },
})
