import { apiRequest } from "./apiClient"
import { clearAuthToken, getAuthToken, setAuthToken } from "./authToken"
import { mapApiUser } from "./apiMappers"
import { lookupService } from "./lookupService"
import { BACKEND_ROLE_IDS, type RoleLookup } from "./apiTypes"
import type { Role, User } from "~/types/user"

export interface AuthInput {
  fullName: string
  email: string
  password: string
  role: Role
}

function userFrom(payload: unknown, roles: RoleLookup[]): User {
  return mapApiUser(payload, roles)
}

function accessToken(payload: unknown): string {
  if (typeof payload !== "object" || payload === null || !("access_token" in payload)) {
    throw new Error("The login response did not include an access token.")
  }
  const token = payload.access_token
  if (typeof token !== "string" || !token) throw new Error("The login response included an invalid access token.")
  return token
}

export const authService = {
  async register(input: AuthInput): Promise<User> {
    const lookups = await lookupService.getAll()
    const role = lookups.roles.find((item) => item.role_name.toLowerCase() === input.role)
    if (!role && lookups.roles.length > 0) throw new Error(`The backend does not support the ${input.role} role.`)
    const roleId = role?.role_id ?? BACKEND_ROLE_IDS[input.role]
    const response = await apiRequest<unknown>("/auth/register", {
      method: "POST",
      authenticated: false,
      body: {
        role_id: roleId,
        user_name: input.fullName,
        user_email: input.email,
        user_password: input.password,
      },
    })
    return userFrom(response, lookups.roles)
  },

  async login(email: string, password: string, remember = true): Promise<User> {
    const lookups = await lookupService.getAll()
    const response = await apiRequest<unknown>("/auth/login", {
      method: "POST",
      authenticated: false,
      body: { user_email: email.trim().toLowerCase(), user_password: password },
    })
    const token = accessToken(response)
    const user = userFrom(response, lookups.roles)
    setAuthToken(token, remember)
    return user
  },

  async requestPasswordReset(email: string): Promise<string> {
    const response = await apiRequest<{ message?: string }>("/auth/forgot-password", {
      method: "POST",
      authenticated: false,
      body: { user_email: email.trim().toLowerCase() },
    })
    return response?.message ?? "If that email is registered, a password reset link has been sent."
  },

  async resetPassword(token: string, newPassword: string): Promise<string> {
    const response = await apiRequest<{ message?: string }>("/auth/reset-password", {
      method: "POST",
      authenticated: false,
      body: { token, new_password: newPassword },
    })
    return response?.message ?? "Your password has been reset. You can now log in."
  },

  /** Used after Login with Google: the backend sends back a token in the URL. */
  async loginWithToken(token: string, remember = true): Promise<User> {
    setAuthToken(token, remember)
    try {
      return await this.getProfile()
    } catch (error) {
      clearAuthToken()
      throw error
    }
  },

  googleLoginUrl(apiBase: string, role: Role): string {
    return `${apiBase.replace(/\/$/, "")}/auth/google?role=${role}`
  },

  async getProfile(): Promise<User> {
    const [profile, lookups] = await Promise.all([
      apiRequest<unknown>("/users/me"),
      lookupService.getAll(),
    ])
    return userFrom(profile, lookups.roles)
  },

  hasSession(): boolean {
    return !!getAuthToken()
  },

  clearSession(): void {
    clearAuthToken()
  },
}
