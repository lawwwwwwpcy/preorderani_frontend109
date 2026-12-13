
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


export const DashboardActivity: typeof import("../app/components/dashboard/DashboardActivity.vue")['default']
export const DashboardSection: typeof import("../app/components/dashboard/DashboardSection.vue")['default']
export const DashboardStatCard: typeof import("../app/components/dashboard/DashboardStatCard.vue")['default']
export const DashboardWelcome: typeof import("../app/components/dashboard/DashboardWelcome.vue")['default']
export const FarmerPortfolio: typeof import("../app/components/farmer/FarmerPortfolio.vue")['default']
export const AppButton: typeof import("../app/components/global/AppButton.vue")['default']
export const AppConfirmDialog: typeof import("../app/components/global/AppConfirmDialog.vue")['default']
export const AppDropdown: typeof import("../app/components/global/AppDropdown.vue")['default']
export const AppEmptyState: typeof import("../app/components/global/AppEmptyState.vue")['default']
export const AppIcon: typeof import("../app/components/global/AppIcon.vue")['default']
export const AppInput: typeof import("../app/components/global/AppInput.vue")['default']
export const AppLoading: typeof import("../app/components/global/AppLoading.vue")['default']
export const AppLogo: typeof import("../app/components/global/AppLogo.vue")['default']
export const AppModal: typeof import("../app/components/global/AppModal.vue")['default']
export const AppPageHeader: typeof import("../app/components/global/AppPageHeader.vue")['default']
export const AppProgress: typeof import("../app/components/global/AppProgress.vue")['default']
export const AppSelect: typeof import("../app/components/global/AppSelect.vue")['default']
export const AppStatusBadge: typeof import("../app/components/global/AppStatusBadge.vue")['default']
export const AppTextarea: typeof import("../app/components/global/AppTextarea.vue")['default']
export const AppToast: typeof import("../app/components/global/AppToast.vue")['default']
export const HarvestCard: typeof import("../app/components/harvest/HarvestCard.vue")['default']
export const HarvestDetails: typeof import("../app/components/harvest/HarvestDetails.vue")['default']
export const HarvestFilters: typeof import("../app/components/harvest/HarvestFilters.vue")['default']
export const HarvestForm: typeof import("../app/components/harvest/HarvestForm.vue")['default']
export const HarvestGrid: typeof import("../app/components/harvest/HarvestGrid.vue")['default']
export const HarvestMarketplace: typeof import("../app/components/harvest/HarvestMarketplace.vue")['default']
export const HarvestReadiness: typeof import("../app/components/harvest/HarvestReadiness.vue")['default']
export const HarvestTable: typeof import("../app/components/harvest/HarvestTable.vue")['default']
export const AuthNavbar: typeof import("../app/components/navigation/AuthNavbar.vue")['default']
export const AuthStory: typeof import("../app/components/navigation/AuthStory.vue")['default']
export const ConsumerSidebar: typeof import("../app/components/navigation/ConsumerSidebar.vue")['default']
export const DashboardHeader: typeof import("../app/components/navigation/DashboardHeader.vue")['default']
export const DashboardSidebar: typeof import("../app/components/navigation/DashboardSidebar.vue")['default']
export const FarmerSidebar: typeof import("../app/components/navigation/FarmerSidebar.vue")['default']
export const PublicFooter: typeof import("../app/components/navigation/PublicFooter.vue")['default']
export const PublicNavbar: typeof import("../app/components/navigation/PublicNavbar.vue")['default']
export const NotificationBell: typeof import("../app/components/notification/NotificationBell.vue")['default']
export const NotificationDropdown: typeof import("../app/components/notification/NotificationDropdown.vue")['default']
export const PaymentMethod: typeof import("../app/components/payment/PaymentMethod.vue")['default']
export const PaymentSummary: typeof import("../app/components/payment/PaymentSummary.vue")['default']
export const ReceiptCard: typeof import("../app/components/payment/ReceiptCard.vue")['default']
export const ProfileForm: typeof import("../app/components/profile/ProfileForm.vue")['default']
export const IncomingReservation: typeof import("../app/components/reservation/IncomingReservation.vue")['default']
export const ReservationCard: typeof import("../app/components/reservation/ReservationCard.vue")['default']
export const ReservationSummary: typeof import("../app/components/reservation/ReservationSummary.vue")['default']
export const ReviewCard: typeof import("../app/components/review/ReviewCard.vue")['default']
export const ReviewForm: typeof import("../app/components/review/ReviewForm.vue")['default']
export const StarRating: typeof import("../app/components/review/StarRating.vue")['default']
export const NuxtWelcome: typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']
export const NuxtLayout: typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
export const ClientOnly: typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']
export const DevOnly: typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']
export const ServerPlaceholder: typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
export const NuxtLink: typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']
export const NuxtLoadingIndicator: typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
export const NuxtTime: typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
export const NuxtRouteAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
export const NuxtImg: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
export const NuxtPicture: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
export const NuxtPage: typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']
export const NoScript: typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']
export const Link: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']
export const Base: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']
export const Title: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']
export const Meta: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']
export const Style: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']
export const Head: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']
export const Html: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']
export const Body: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']
export const NuxtIsland: typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']
export const LazyDashboardActivity: LazyComponent<typeof import("../app/components/dashboard/DashboardActivity.vue")['default']>
export const LazyDashboardSection: LazyComponent<typeof import("../app/components/dashboard/DashboardSection.vue")['default']>
export const LazyDashboardStatCard: LazyComponent<typeof import("../app/components/dashboard/DashboardStatCard.vue")['default']>
export const LazyDashboardWelcome: LazyComponent<typeof import("../app/components/dashboard/DashboardWelcome.vue")['default']>
export const LazyFarmerPortfolio: LazyComponent<typeof import("../app/components/farmer/FarmerPortfolio.vue")['default']>
export const LazyAppButton: LazyComponent<typeof import("../app/components/global/AppButton.vue")['default']>
export const LazyAppConfirmDialog: LazyComponent<typeof import("../app/components/global/AppConfirmDialog.vue")['default']>
export const LazyAppDropdown: LazyComponent<typeof import("../app/components/global/AppDropdown.vue")['default']>
export const LazyAppEmptyState: LazyComponent<typeof import("../app/components/global/AppEmptyState.vue")['default']>
export const LazyAppIcon: LazyComponent<typeof import("../app/components/global/AppIcon.vue")['default']>
export const LazyAppInput: LazyComponent<typeof import("../app/components/global/AppInput.vue")['default']>
export const LazyAppLoading: LazyComponent<typeof import("../app/components/global/AppLoading.vue")['default']>
export const LazyAppLogo: LazyComponent<typeof import("../app/components/global/AppLogo.vue")['default']>
export const LazyAppModal: LazyComponent<typeof import("../app/components/global/AppModal.vue")['default']>
export const LazyAppPageHeader: LazyComponent<typeof import("../app/components/global/AppPageHeader.vue")['default']>
export const LazyAppProgress: LazyComponent<typeof import("../app/components/global/AppProgress.vue")['default']>
export const LazyAppSelect: LazyComponent<typeof import("../app/components/global/AppSelect.vue")['default']>
export const LazyAppStatusBadge: LazyComponent<typeof import("../app/components/global/AppStatusBadge.vue")['default']>
export const LazyAppTextarea: LazyComponent<typeof import("../app/components/global/AppTextarea.vue")['default']>
export const LazyAppToast: LazyComponent<typeof import("../app/components/global/AppToast.vue")['default']>
export const LazyHarvestCard: LazyComponent<typeof import("../app/components/harvest/HarvestCard.vue")['default']>
export const LazyHarvestDetails: LazyComponent<typeof import("../app/components/harvest/HarvestDetails.vue")['default']>
export const LazyHarvestFilters: LazyComponent<typeof import("../app/components/harvest/HarvestFilters.vue")['default']>
export const LazyHarvestForm: LazyComponent<typeof import("../app/components/harvest/HarvestForm.vue")['default']>
export const LazyHarvestGrid: LazyComponent<typeof import("../app/components/harvest/HarvestGrid.vue")['default']>
export const LazyHarvestMarketplace: LazyComponent<typeof import("../app/components/harvest/HarvestMarketplace.vue")['default']>
export const LazyHarvestReadiness: LazyComponent<typeof import("../app/components/harvest/HarvestReadiness.vue")['default']>
export const LazyHarvestTable: LazyComponent<typeof import("../app/components/harvest/HarvestTable.vue")['default']>
export const LazyAuthNavbar: LazyComponent<typeof import("../app/components/navigation/AuthNavbar.vue")['default']>
export const LazyAuthStory: LazyComponent<typeof import("../app/components/navigation/AuthStory.vue")['default']>
export const LazyConsumerSidebar: LazyComponent<typeof import("../app/components/navigation/ConsumerSidebar.vue")['default']>
export const LazyDashboardHeader: LazyComponent<typeof import("../app/components/navigation/DashboardHeader.vue")['default']>
export const LazyDashboardSidebar: LazyComponent<typeof import("../app/components/navigation/DashboardSidebar.vue")['default']>
export const LazyFarmerSidebar: LazyComponent<typeof import("../app/components/navigation/FarmerSidebar.vue")['default']>
export const LazyPublicFooter: LazyComponent<typeof import("../app/components/navigation/PublicFooter.vue")['default']>
export const LazyPublicNavbar: LazyComponent<typeof import("../app/components/navigation/PublicNavbar.vue")['default']>
export const LazyNotificationBell: LazyComponent<typeof import("../app/components/notification/NotificationBell.vue")['default']>
export const LazyNotificationDropdown: LazyComponent<typeof import("../app/components/notification/NotificationDropdown.vue")['default']>
export const LazyPaymentMethod: LazyComponent<typeof import("../app/components/payment/PaymentMethod.vue")['default']>
export const LazyPaymentSummary: LazyComponent<typeof import("../app/components/payment/PaymentSummary.vue")['default']>
export const LazyReceiptCard: LazyComponent<typeof import("../app/components/payment/ReceiptCard.vue")['default']>
export const LazyProfileForm: LazyComponent<typeof import("../app/components/profile/ProfileForm.vue")['default']>
export const LazyIncomingReservation: LazyComponent<typeof import("../app/components/reservation/IncomingReservation.vue")['default']>
export const LazyReservationCard: LazyComponent<typeof import("../app/components/reservation/ReservationCard.vue")['default']>
export const LazyReservationSummary: LazyComponent<typeof import("../app/components/reservation/ReservationSummary.vue")['default']>
export const LazyReviewCard: LazyComponent<typeof import("../app/components/review/ReviewCard.vue")['default']>
export const LazyReviewForm: LazyComponent<typeof import("../app/components/review/ReviewForm.vue")['default']>
export const LazyStarRating: LazyComponent<typeof import("../app/components/review/StarRating.vue")['default']>
export const LazyNuxtWelcome: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
export const LazyNuxtLayout: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
export const LazyClientOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']>
export const LazyDevOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']>
export const LazyServerPlaceholder: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
export const LazyNuxtLink: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
export const LazyNuxtLoadingIndicator: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
export const LazyNuxtTime: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
export const LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
export const LazyNuxtImg: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
export const LazyNuxtPicture: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
export const LazyNuxtPage: LazyComponent<typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']>
export const LazyNoScript: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
export const LazyLink: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']>
export const LazyBase: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']>
export const LazyTitle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']>
export const LazyMeta: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']>
export const LazyStyle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']>
export const LazyHead: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']>
export const LazyHtml: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']>
export const LazyBody: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']>
export const LazyNuxtIsland: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']>

export const componentNames: string[]
