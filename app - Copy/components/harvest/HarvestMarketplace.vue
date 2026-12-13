<script setup lang="ts">
import type { HarvestQuery, MarketFilters } from '~/types/harvest'
import { useHarvestStore } from '~/stores/harvest.store'
import { addDaysIso, todayIso } from '~/utils/date'

/** The marketplace screen. Used by /marketplace (public) and /consumer/marketplace. */
const props = defineProps<{ area: 'public' | 'consumer' }>()
const harvests = useHarvestStore()
const route = useRoute()

const blank = (): MarketFilters => ({ text: '', location: 'All locations', date: 'any', price: 'any', sort: 'date' })
const filters = ref<MarketFilters>({ ...blank(), text: String(route.query.q ?? '') })
// The top-bar search sends ?q=... even when this screen is already open.
watch(() => route.query.q, (q) => { filters.value = { ...filters.value, text: String(q ?? '') } })

/** Open listings only: UPCOMING and READY (drafts, cancelled and completed listings are not browsable). */
const open = computed(() => harvests.marketplace.filter((h) => h.status !== 'COMPLETED'))
/** Location choices come from the real listings (the part before the first comma). */
const locations = computed(() => [...new Set(open.value.map((h) => h.location.split(',')[0]!.trim()))].sort())

const query = computed<HarvestQuery>(() => {
  const f = filters.value
  const q: HarvestQuery = { text: f.text, sort: f.sort }
  if (f.location !== 'All locations') q.location = f.location
  if (f.date !== 'any') { q.dateFrom = todayIso(); q.dateTo = addDaysIso(Number(f.date)) }
  if (f.price === 'under50') q.maxPrice = 49.99
  if (f.price === '50to100') { q.minPrice = 50; q.maxPrice = 100 }
  return q
})
const results = computed(() => harvests.search(query.value).filter((h) => h.status !== 'COMPLETED'))
const clear = () => { filters.value = blank() }
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="Local marketplace" title="Upcoming harvests"
      subtitle="Reserve fresh produce directly from farmers in your community."
    />
    <div v-if="harvests.loadError" class="empty-state" role="alert">
      <div class="section-title" style="font-size:22px">Harvest listings are unavailable</div>
      <p>{{ harvests.loadError }}</p>
      <AppButton :loading="harvests.loading" @click="harvests.load()">Retry</AppButton>
    </div>
    <template v-else>
      <HarvestFilters v-model="filters" :locations="locations" :count="results.length" />
      <HarvestGrid :harvests="results" :area="props.area" show-clear @clear="clear" />
    </template>
  </div>
</template>
