
import type { DefineComponent, SlotsType } from 'vue'
type IslandComponent<T> = DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>> & T

type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }> & T

interface _GlobalComponents {
  DashboardActivity: typeof import("../../app/components/dashboard/DashboardActivity.vue")['default']
  DashboardSection: typeof import("../../app/components/dashboard/DashboardSection.vue")['default']
  DashboardStatCard: typeof import("../../app/components/dashboard/DashboardStatCard.vue")['default']
  DashboardWelcome: typeof import("../../app/components/dashboard/DashboardWelcome.vue")['default']
  FarmerPortfolio: typeof import("../../app/components/farmer/FarmerPortfolio.vue")['default']
  AppButton: typeof import("../../app/components/global/AppButton.vue")['default']
  AppConfirmDialog: typeof import("../../app/components/global/AppConfirmDialog.vue")['default']
  AppDropdown: typeof import("../../app/components/global/AppDropdown.vue")['default']
  AppEmptyState: typeof import("../../app/components/global/AppEmptyState.vue")['default']
  AppIcon: typeof import("../../app/components/global/AppIcon.vue")['default']
  AppInput: typeof import("../../app/components/global/AppInput.vue")['default']
  AppLoading: typeof import("../../app/components/global/AppLoading.vue")['default']
  AppLogo: typeof import("../../app/components/global/AppLogo.vue")['default']
  AppModal: typeof import("../../app/components/global/AppModal.vue")['default']
  AppPageHeader: typeof import("../../app/components/global/AppPageHeader.vue")['default']
  AppProgress: typeof import("../../app/components/global/AppProgress.vue")['default']
  AppSelect: typeof import("../../app/components/global/AppSelect.vue")['default']
  AppStatusBadge: typeof import("../../app/components/global/AppStatusBadge.vue")['default']
  AppTextarea: typeof import("../../app/components/global/AppTextarea.vue")['default']
  AppToast: typeof import("../../app/components/global/AppToast.vue")['default']
  HarvestCard: typeof import("../../app/components/harvest/HarvestCard.vue")['default']
  HarvestDetails: typeof import("../../app/components/harvest/HarvestDetails.vue")['default']
  HarvestFilters: typeof import("../../app/components/harvest/HarvestFilters.vue")['default']
  HarvestForm: typeof import("../../app/components/harvest/HarvestForm.vue")['default']
  HarvestGrid: typeof import("../../app/components/harvest/HarvestGrid.vue")['default']
  HarvestMarketplace: typeof import("../../app/components/harvest/HarvestMarketplace.vue")['default']
  HarvestReadiness: typeof import("../../app/components/harvest/HarvestReadiness.vue")['default']
  HarvestTable: typeof import("../../app/components/harvest/HarvestTable.vue")['default']
  AuthNavbar: typeof import("../../app/components/navigation/AuthNavbar.vue")['default']
  AuthStory: typeof import("../../app/components/navigation/AuthStory.vue")['default']
  ConsumerSidebar: typeof import("../../app/components/navigation/ConsumerSidebar.vue")['default']
  DashboardHeader: typeof import("../../app/components/navigation/DashboardHeader.vue")['default']
  DashboardSidebar: typeof import("../../app/components/navigation/DashboardSidebar.vue")['default']
  FarmerSidebar: typeof import("../../app/components/navigation/FarmerSidebar.vue")['default']
  PublicFooter: typeof import("../../app/components/navigation/PublicFooter.vue")['default']
  PublicNavbar: typeof import("../../app/components/navigation/PublicNavbar.vue")['default']
  NotificationBell: typeof import("../../app/components/notification/NotificationBell.vue")['default']
  NotificationDropdown: typeof import("../../app/components/notification/NotificationDropdown.vue")['default']
  PaymentMethod: typeof import("../../app/components/payment/PaymentMethod.vue")['default']
  PaymentSummary: typeof import("../../app/components/payment/PaymentSummary.vue")['default']
  ReceiptCard: typeof import("../../app/components/payment/ReceiptCard.vue")['default']
  ProfileForm: typeof import("../../app/components/profile/ProfileForm.vue")['default']
  IncomingReservation: typeof import("../../app/components/reservation/IncomingReservation.vue")['default']
  ReservationCard: typeof import("../../app/components/reservation/ReservationCard.vue")['default']
  ReservationSummary: typeof import("../../app/components/reservation/ReservationSummary.vue")['default']
  ReviewCard: typeof import("../../app/components/review/ReviewCard.vue")['default']
  ReviewForm: typeof import("../../app/components/review/ReviewForm.vue")['default']
  StarRating: typeof import("../../app/components/review/StarRating.vue")['default']
  NuxtWelcome: typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']
  NuxtLayout: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
  NuxtErrorBoundary: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  ClientOnly: typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']
  DevOnly: typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']
  ServerPlaceholder: typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']
  NuxtLink: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']
  NuxtLoadingIndicator: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
  NuxtTime: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
  NuxtRouteAnnouncer: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
  NuxtImg: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
  NuxtPicture: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
  NuxtPage: typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']
  NoScript: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']
  Link: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']
  Base: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']
  Title: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']
  Meta: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']
  Style: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']
  Head: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']
  Html: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']
  Body: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']
  NuxtIsland: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']
  LazyDashboardActivity: LazyComponent<typeof import("../../app/components/dashboard/DashboardActivity.vue")['default']>
  LazyDashboardSection: LazyComponent<typeof import("../../app/components/dashboard/DashboardSection.vue")['default']>
  LazyDashboardStatCard: LazyComponent<typeof import("../../app/components/dashboard/DashboardStatCard.vue")['default']>
  LazyDashboardWelcome: LazyComponent<typeof import("../../app/components/dashboard/DashboardWelcome.vue")['default']>
  LazyFarmerPortfolio: LazyComponent<typeof import("../../app/components/farmer/FarmerPortfolio.vue")['default']>
  LazyAppButton: LazyComponent<typeof import("../../app/components/global/AppButton.vue")['default']>
  LazyAppConfirmDialog: LazyComponent<typeof import("../../app/components/global/AppConfirmDialog.vue")['default']>
  LazyAppDropdown: LazyComponent<typeof import("../../app/components/global/AppDropdown.vue")['default']>
  LazyAppEmptyState: LazyComponent<typeof import("../../app/components/global/AppEmptyState.vue")['default']>
  LazyAppIcon: LazyComponent<typeof import("../../app/components/global/AppIcon.vue")['default']>
  LazyAppInput: LazyComponent<typeof import("../../app/components/global/AppInput.vue")['default']>
  LazyAppLoading: LazyComponent<typeof import("../../app/components/global/AppLoading.vue")['default']>
  LazyAppLogo: LazyComponent<typeof import("../../app/components/global/AppLogo.vue")['default']>
  LazyAppModal: LazyComponent<typeof import("../../app/components/global/AppModal.vue")['default']>
  LazyAppPageHeader: LazyComponent<typeof import("../../app/components/global/AppPageHeader.vue")['default']>
  LazyAppProgress: LazyComponent<typeof import("../../app/components/global/AppProgress.vue")['default']>
  LazyAppSelect: LazyComponent<typeof import("../../app/components/global/AppSelect.vue")['default']>
  LazyAppStatusBadge: LazyComponent<typeof import("../../app/components/global/AppStatusBadge.vue")['default']>
  LazyAppTextarea: LazyComponent<typeof import("../../app/components/global/AppTextarea.vue")['default']>
  LazyAppToast: LazyComponent<typeof import("../../app/components/global/AppToast.vue")['default']>
  LazyHarvestCard: LazyComponent<typeof import("../../app/components/harvest/HarvestCard.vue")['default']>
  LazyHarvestDetails: LazyComponent<typeof import("../../app/components/harvest/HarvestDetails.vue")['default']>
  LazyHarvestFilters: LazyComponent<typeof import("../../app/components/harvest/HarvestFilters.vue")['default']>
  LazyHarvestForm: LazyComponent<typeof import("../../app/components/harvest/HarvestForm.vue")['default']>
  LazyHarvestGrid: LazyComponent<typeof import("../../app/components/harvest/HarvestGrid.vue")['default']>
  LazyHarvestMarketplace: LazyComponent<typeof import("../../app/components/harvest/HarvestMarketplace.vue")['default']>
  LazyHarvestReadiness: LazyComponent<typeof import("../../app/components/harvest/HarvestReadiness.vue")['default']>
  LazyHarvestTable: LazyComponent<typeof import("../../app/components/harvest/HarvestTable.vue")['default']>
  LazyAuthNavbar: LazyComponent<typeof import("../../app/components/navigation/AuthNavbar.vue")['default']>
  LazyAuthStory: LazyComponent<typeof import("../../app/components/navigation/AuthStory.vue")['default']>
  LazyConsumerSidebar: LazyComponent<typeof import("../../app/components/navigation/ConsumerSidebar.vue")['default']>
  LazyDashboardHeader: LazyComponent<typeof import("../../app/components/navigation/DashboardHeader.vue")['default']>
  LazyDashboardSidebar: LazyComponent<typeof import("../../app/components/navigation/DashboardSidebar.vue")['default']>
  LazyFarmerSidebar: LazyComponent<typeof import("../../app/components/navigation/FarmerSidebar.vue")['default']>
  LazyPublicFooter: LazyComponent<typeof import("../../app/components/navigation/PublicFooter.vue")['default']>
  LazyPublicNavbar: LazyComponent<typeof import("../../app/components/navigation/PublicNavbar.vue")['default']>
  LazyNotificationBell: LazyComponent<typeof import("../../app/components/notification/NotificationBell.vue")['default']>
  LazyNotificationDropdown: LazyComponent<typeof import("../../app/components/notification/NotificationDropdown.vue")['default']>
  LazyPaymentMethod: LazyComponent<typeof import("../../app/components/payment/PaymentMethod.vue")['default']>
  LazyPaymentSummary: LazyComponent<typeof import("../../app/components/payment/PaymentSummary.vue")['default']>
  LazyReceiptCard: LazyComponent<typeof import("../../app/components/payment/ReceiptCard.vue")['default']>
  LazyProfileForm: LazyComponent<typeof import("../../app/components/profile/ProfileForm.vue")['default']>
  LazyIncomingReservation: LazyComponent<typeof import("../../app/components/reservation/IncomingReservation.vue")['default']>
  LazyReservationCard: LazyComponent<typeof import("../../app/components/reservation/ReservationCard.vue")['default']>
  LazyReservationSummary: LazyComponent<typeof import("../../app/components/reservation/ReservationSummary.vue")['default']>
  LazyReviewCard: LazyComponent<typeof import("../../app/components/review/ReviewCard.vue")['default']>
  LazyReviewForm: LazyComponent<typeof import("../../app/components/review/ReviewForm.vue")['default']>
  LazyStarRating: LazyComponent<typeof import("../../app/components/review/StarRating.vue")['default']>
  LazyNuxtWelcome: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
  LazyNuxtLayout: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
  LazyNuxtErrorBoundary: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  LazyClientOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']>
  LazyDevOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']>
  LazyServerPlaceholder: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
  LazyNuxtLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
  LazyNuxtLoadingIndicator: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
  LazyNuxtTime: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
  LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
  LazyNuxtImg: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
  LazyNuxtPicture: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
  LazyNuxtPage: LazyComponent<typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']>
  LazyNoScript: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
  LazyLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']>
  LazyBase: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']>
  LazyTitle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']>
  LazyMeta: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']>
  LazyStyle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']>
  LazyHead: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']>
  LazyHtml: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']>
  LazyBody: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']>
  LazyNuxtIsland: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

export {}
