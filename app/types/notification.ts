export type NotificationAudience = "all" | "consumer" | "farmer"
export type NotificationKind = "info" | "reservation" | "harvest" | "payment"

export interface AppNotification {
  id: string
  /** Owner account (users.id). Notifications are isolated per account. */
  userId: string
  audience: NotificationAudience
  title: string
  message: string
  kind: NotificationKind
  /** In-app route, e.g. /consumer/reservations/RES-XXXX */
  link?: string
  occurredAt: string
  active: boolean
  isRead: boolean
}
