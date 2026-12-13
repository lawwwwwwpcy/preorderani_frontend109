import { defineStore } from "pinia"
import type { PublicUser, Role, User } from "~/types/user"
import { toPublicUser } from "~/services/apiMappers"
import { userService, type ProfilePatch } from "~/services/userService"
import { getProfilePhoto, setProfilePhoto } from "~/utils/profilePhoto"

export const useUserStore = defineStore("user", {
  state: () => ({ users: [] as User[], loaded: true }),
  getters: {
    byId: (state) => (id: string): PublicUser | undefined => {
      const user = state.users.find((item) => item.id === id)
      return user ? toPublicUser(user) : undefined
    },
    farmers: (state): PublicUser[] => state.users.filter((user) => user.role === "farmer").map(toPublicUser),
    allAccountIds: (state): string[] => state.users.map((user) => user.accountId),
    idsByRole: (state) => (role: Role): string[] =>
      state.users.filter((user) => user.role === role && user.status === "active").map((user) => user.id),
  },
  actions: {
    async load() {
      this.users = []
    },
    upsert(user: User) {
      if (!user.profileImage) user.profileImage = getProfilePhoto(user.id)
      const index = this.users.findIndex((item) => item.id === user.id)
      if (index === -1) this.users.push(user)
      else {
        const existing = this.users[index]
        if (existing) {
          this.users[index] = {
            ...existing,
            ...Object.fromEntries(Object.entries(user).filter(([, value]) => value !== undefined)),
            email: user.email || existing.email,
          } as User
        }
      }
    },
    findByEmail(email: string) {
      return this.users.find((user) => user.email.toLowerCase() === email.trim().toLowerCase())
    },
    async updateProfile(userId: string, actingUserId: string, patch: ProfilePatch) {
      if (userId !== actingUserId) throw new Error("You can only update your own profile.")
      if (patch.fullName !== undefined && !patch.fullName.trim()) throw new Error("Full name cannot be empty.")
      const updated = await userService.updateMe(patch)
      if (updated.id !== userId) throw new Error("The backend returned a different user profile.")
      this.upsert(updated)
      return this.byId(updated.id)!
    },
  },
})
