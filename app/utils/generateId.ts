import type { Role } from "~/types/user"

// No 0/O/1/I to keep identifiers readable. 32 symbols divides 256 evenly (no modulo bias).
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

export function randomToken(length: number): string {
  const bytes = new Uint8Array(length)
  globalThis.crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")
}

/** Generates a record id such as RES-7K2MQ9XA. Callers pass existing ids to guarantee uniqueness. */
export function generateId(prefix: string, existing: Iterable<string> = [], length = 8): string {
  const taken = new Set(existing)
  let id: string
  do {
    id = `${prefix}-${randomToken(length)}`
  } while (taken.has(id))
  return id
}

/** CON-XXXXXXXX for consumers, FAR-XXXXXXXX for farmers. Never hardcoded; checked against existing ids. */
export function generateAccountId(role: Role, existing: Iterable<string>): string {
  return generateId(role === "consumer" ? "CON" : "FAR", existing, 8)
}
