export type Role = "consumer" | "farmer"

export interface User {
  /** Internal unique key used for all relationships. */
  id: string
  /** Permanent human-readable identifier: CON-XXXXXXXX or FAR-XXXXXXXX. */
  accountId: string
  fullName: string
  email: string
  role: Role
  passwordHash?: string
  createdAt?: string
  status: "active" | "inactive"
  contactNumber?: string
  location?: string
  profileImage?: string
  // Farmer profile fields (used by the Farmer Portfolio screen)
  farmName?: string
  farmingExperience?: string
  bio?: string
  verified?: boolean
}

/** User without credentials, safe to expose to UI. */
export type PublicUser = Omit<User, "passwordHash">
