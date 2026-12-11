import type { AppNotification } from "~/types/notification"
import { useNotificationStore } from "~/stores/notification.store"

export function useNotifications() {
  const store = useNotificationStore()
  /** Clicking a notification marks it read and opens its link (internal routes only). */
  const open = async (n: AppNotification) => {
    await store.markRead(n.id)
    if (n.link && n.link.startsWith("/") && !n.link.startsWith("//")) await navigateTo(n.link)
  }
  return { store, open }
}
