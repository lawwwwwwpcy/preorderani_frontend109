import type { Role } from "~/types/user"

export function formatAccountId(id: string, role?: Role): string {
  const value = id.trim()
  if (!/^\d+$/.test(value)) return value

  const prefix = role === "farmer" ? "FAR" : role === "consumer" ? "CON" : "POA"
  return `${prefix}-${value.padStart(8, "0")}`
}
