export default defineNuxtPlugin(async () => {
  const lookups = useLookupStore()
  await lookups.load()
  if (lookups.loadErrors.length) {
    useToast().error(`Some backend lookup routes are unavailable: ${lookups.loadErrors.join("; ")}`)
  }
  await useUserStore().load()
  const auth = useAuthStore()
  try {
    await auth.restore()
  } catch (error) {
    const detail = error instanceof Error ? error.message : "The backend could not verify your saved session."
    useToast().error(`Your session could not be restored. ${detail}`)
  }
  const notifications = useNotificationStore()
  const loadNotifications = async () => {
    try {
      await notifications.load()
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Browser storage is unavailable."
      useToast().error(`Saved notifications could not be loaded. ${detail}`)
    }
  }
  await loadNotifications()
  watch(() => auth.currentUserId, async (userId) => {
    await loadNotifications()
    const reservations = useReservationStore()
    const payments = usePaymentStore()
    reservations.items = []
    payments.items = []
    payments.loaded = false
    payments.loadError = ""
    if (!userId) return
    try {
      await reservations.load()
    } catch (error) {
      const detail = error instanceof Error ? error.message : "The backend could not load your account data."
      useToast().error(`Your reservations could not be refreshed. ${detail}`)
      return
    }
    try {
      await payments.load()
    } catch (error) {
      const detail = error instanceof Error ? error.message : "The backend could not load your payment records."
      useToast().error(`Your payment records could not be refreshed. ${detail}`)
    }
  })
  const harvests = useHarvestStore()
  await harvests.load()
  if (harvests.loadError) useToast().error(`Harvest listings could not be loaded. ${harvests.loadError}`)
  if (useAuthStore().isAuthenticated) {
    try {
      await useReservationStore().load()
    } catch (error) {
      const detail = error instanceof Error ? error.message : "The backend could not load your account data."
      useToast().error(`Your reservations could not be refreshed. ${detail}`)
      return
    }
    try {
      await usePaymentStore().load()
    } catch (error) {
      const detail = error instanceof Error ? error.message : "The backend could not load your payment records."
      useToast().error(`Your payment records could not be refreshed. ${detail}`)
    }
  }
})
