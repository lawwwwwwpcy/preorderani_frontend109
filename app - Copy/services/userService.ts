import type { User } from "~/types/user"
import { apiRequest, isRecord } from "./apiClient"
import { mapApiUser } from "./apiMappers"
import { lookupService } from "./lookupService"

export type ProfilePatch = Partial<Pick<User, "fullName" | "contactNumber" | "location" | "profileImage" | "farmingExperience" | "bio">>

export interface PublicProfile {
  fullName: string
  contactNumber?: string
  location?: string
  profileImage?: string
}

function profileText(record: Record<string, unknown>, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === "string" && value.trim()) return value.trim()
  }
  return undefined
}

export const userService = {
  async getPublicProfile(userId: string): Promise<PublicProfile> {
    const numericId = Number(userId)
    if (!Number.isSafeInteger(numericId) || numericId <= 0) {
      throw new Error("The consumer user ID is invalid.")
    }

    const payload = await apiRequest<unknown>(`/users/${numericId}`)
    if (!isRecord(payload)) throw new Error("The backend returned an invalid public user profile.")
    const data = isRecord(payload.data) ? payload.data : payload
    const record = isRecord(data.user) ? data.user : data
    const fullName = profileText(record, "user_name", "full_name", "fullName", "name")
    if (!fullName) throw new Error("The backend public user profile is missing the user's name.")

    return {
      fullName,
      contactNumber: profileText(record, "user_phone", "phone", "contact_number", "contactNumber"),
      location: profileText(record, "user_location", "location"),
      profileImage: profileText(record, "profile_picture", "profile_image", "profileImage", "user_photo", "photo_url", "avatar"),
    }
  },

  async updateMe(patch: ProfilePatch): Promise<User> {
    const body: Record<string, string> = {}
    if (patch.fullName !== undefined) body.user_name = patch.fullName.trim()
    if (patch.contactNumber !== undefined) body.user_phone = patch.contactNumber.trim()
    if (patch.location !== undefined) body.user_location = patch.location.trim()
    if (patch.farmingExperience !== undefined) body.farming_experience = patch.farmingExperience.trim()
    if (patch.bio !== undefined) body.about_farm = patch.bio.trim()
    if (patch.profileImage !== undefined) body.profile_picture = patch.profileImage

    await apiRequest<unknown>("/users/me", { method: "PATCH", body })
    const [profile, lookups] = await Promise.all([
      apiRequest<unknown>("/users/me"),
      lookupService.getAll(),
    ])
    const updated = mapApiUser(profile, lookups.roles)
    if (patch.fullName !== undefined) updated.fullName = patch.fullName.trim()
    if (patch.contactNumber !== undefined) updated.contactNumber = patch.contactNumber.trim()
    if (patch.location !== undefined) updated.location = patch.location.trim()
    if (patch.farmingExperience !== undefined) updated.farmingExperience = patch.farmingExperience.trim()
    if (patch.bio !== undefined) updated.bio = patch.bio.trim()
    if (patch.profileImage !== undefined) updated.profileImage = patch.profileImage
    return updated
  },
}
