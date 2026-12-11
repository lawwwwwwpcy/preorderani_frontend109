import { defineStore } from "pinia"
import type { AppNotification, NotificationAudience, NotificationKind } from "~/types/notification"
import { useToast } from "~/composables/useToast"
import { useAuthStore } from "./auth.store"

const STORAGE_KEY = "preorderani:notifications:v1"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export interface PushInput {
  userId: string
  audience?: NotificationAudience
  kind: NotificationKind
  title: string
  message: string
  link?: string
}

function isNotification(value: unknown): value is AppNotification {
  if (!isRecord(value)) return false
  const item = value
  const validAudience = item.audience === "all" || item.audience === "consumer" || item.audience === "farmer"
  const validKind = item.kind === "info" || item.kind === "reservation" || item.kind === "harvest" || item.kind === "payment"
  return typeof item.id === "string"
    && typeof item.userId === "string"
    && validAudience
    && typeof item.title === "string"
    && typeof item.message === "string"
    && validKind
    && typeof item.occurredAt === "string"
    && typeof item.active === "boolean"
    && typeof item.isRead === "boolean"
    && (item.link === undefined || typeof item.link === "string")
}

function readNotifications(): AppNotification[] {
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (!stored) return []

  let value: unknown
  try {
    value = JSON.parse(stored)
  } catch {
    throw new Error("Saved notifications are unreadable. Clear this browser's notification data and reload.")
  }
  if (!Array.isArray(value) || !value.every(isNotification)) {
    throw new Error("Saved notifications have an invalid format. Clear this browser's notification data and reload.")
  }
  return value
}

function saveNotifications(items: AppNotification[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export const useNotificationStore = defineStore("notification", {
  state: () => ({ items: [] as AppNotification[] }),
  getters: {
    mine(state): AppNotification[] {
      const userId = useAuthStore().currentUserId
      return userId ? state.items.filter((item) => item.userId === userId && item.active) : []
    },
    unreadCount(): number { return this.mine.filter((item) => !item.isRead).length },
  },
  actions: {
    async load() {
      if (!import.meta.client || !useAuthStore().currentUserId) {
        this.items = []
        return
      }
      this.items = readNotifications()
    },
    async push(input: PushInput) {
      if (!import.meta.client) throw new Error("Notifications are only available in the browser.")
      if (!input.userId) throw new Error("A recipient is required for a notification.")
      let existing: AppNotification[]
      try {
        existing = readNotifications()
      } catch (error) {
        const detail = error instanceof Error ? error.message : "Browser storage is unavailable."
        useToast().error(`The action succeeded, but its notification could not be saved. ${detail}`)
        return
      }
      const notification: AppNotification = {
        id: crypto.randomUUID(),
        userId: input.userId,
        audience: input.audience ?? "all",
        title: input.title,
        message: input.message,
        kind: input.kind,
        ...(input.link ? { link: input.link } : {}),
        occurredAt: new Date().toISOString(),
        active: true,
        isRead: false,
      }
      this.items = [notification, ...existing]
      try {
        saveNotifications(this.items)
      } catch (error) {
        const detail = error instanceof Error ? error.message : "Browser storage is unavailable."
        useToast().error(`The action succeeded, but its notification could not be saved. ${detail}`)
      }
    },
    ownById(id: string): AppNotification | undefined {
      const userId = useAuthStore().currentUserId
      return this.items.find((item) => item.id === id && item.userId === userId)
    },
    async markRead(id: string) {
      const notification = this.ownById(id)
      if (!notification) return
      notification.isRead = true
      saveNotifications(this.items)
    },
    async markAllRead() {
      for (const notification of this.mine) notification.isRead = true
      saveNotifications(this.items)
    },
    async remove(id: string) {
      const notification = this.ownById(id)
      if (!notification) return
      notification.active = false
      saveNotifications(this.items)
    },
    async refresh() { await this.load() },
  },
})
