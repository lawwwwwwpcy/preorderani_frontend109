/** "2026-10-25" -> "Oct 25, 2026" (parsed as a local date to avoid timezone day shifts). */
export function formatDate(iso: string): string {
  if (!iso) return ""
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number)
  return new Date(y!, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-US", {
    month: "short", day: "2-digit", year: "numeric",
  })
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
}

export const nowIso = () => new Date().toISOString()

const parseDay = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number)
  return new Date(y!, (m ?? 1) - 1, d ?? 1)
}
const timeOf = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

/** "2026-10-25" -> "October 25, 2026" */
export function formatDateLong(iso: string): string {
  if (!iso) return ""
  return parseDay(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
}

/** "2026-10-25" -> "Oct 25" */
export function formatMonthDay(iso: string): string {
  if (!iso) return ""
  return parseDay(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

/** ISO timestamp -> "Oct 8 · 10:12 AM" */
export function formatShortDateTime(iso: string): string {
  const d = new Date(iso)
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${timeOf(d)}`
}

/** ISO timestamp -> "Today, 8:42 AM" / "Yesterday, 4:18 PM" / "Oct 10, 2:30 PM" */
export function formatActivityTime(iso: string, now = new Date()): string {
  const d = new Date(iso)
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diffDays = Math.round((startOf(now) - startOf(d)) / 86_400_000)
  if (diffDays === 0) return `Today, ${timeOf(d)}`
  if (diffDays === 1) return `Yesterday, ${timeOf(d)}`
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${timeOf(d)}`
}

/** Whole calendar days from today until an ISO date (negative when the date has passed). */
export function daysUntil(iso: string, now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return Math.round((parseDay(iso).getTime() - today) / 86_400_000)
}

const pad = (n: number) => String(n).padStart(2, "0")
const toIsoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayIso = (now = new Date()) => toIsoDay(now)
export const addDaysIso = (days: number, now = new Date()) =>
  toIsoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days))

/** "Tuesday, October 13" */
export function formatEyebrowDate(now = new Date()): string {
  return now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
}

export function greetingFor(now = new Date()): string {
  const h = now.getHours()
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"
}

/** "October 2026" (member-since style) */
export function formatMonthYear(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" })
}

/** "2026-10-25" -> "October 25" */
export function formatMonthDayLong(iso: string): string {
  if (!iso) return ""
  return parseDay(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" })
}
