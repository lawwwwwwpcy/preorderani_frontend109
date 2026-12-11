<script setup lang="ts">
import type { HarvestSort, MarketFilters } from '~/types/harvest'

/** Search + location + harvest date + price filters and the results row with sorting (v-model). */
const props = defineProps<{ modelValue: MarketFilters; locations: string[]; count: number }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: MarketFilters): void }>()

const set = <K extends keyof MarketFilters>(key: K, value: MarketFilters[K]) =>
  emit('update:modelValue', { ...props.modelValue, [key]: value })
const pick = (e: Event) => (e.target as HTMLSelectElement).value
</script>

<template>
  <div class="filter-bar">
    <div class="search-field">
      <AppIcon name="search" />
      <input :value="modelValue.text" placeholder="Search crops or farmers..." aria-label="Search crops or farmers" @input="set('text', ($event.target as HTMLInputElement).value)" />
    </div>
    <select :value="modelValue.location" aria-label="Location" @change="set('location', pick($event))">
      <option>All locations</option>
      <option v-for="l in locations" :key="l">{{ l }}</option>
    </select>
    <select :value="modelValue.date" aria-label="Harvest date" @change="set('date', pick($event) as MarketFilters['date'])">
      <option value="any">Any harvest date</option>
      <option value="7">Next 7 days</option>
      <option value="30">Next 30 days</option>
    </select>
    <select :value="modelValue.price" aria-label="Price" @change="set('price', pick($event) as MarketFilters['price'])">
      <option value="any">Any price</option>
      <option value="under50">Under ₱50</option>
      <option value="50to100">₱50–₱100</option>
    </select>
  </div>
  <div class="results-row">
    <span><strong>{{ count }}</strong> {{ count === 1 ? 'upcoming harvest' : 'upcoming harvests' }}</span>
    <select :value="modelValue.sort" aria-label="Sort harvests" @change="set('sort', pick($event) as HarvestSort)">
      <option value="date">Harvest date: Soonest</option>
      <option value="price-asc">Price: Low to high</option>
      <option value="price-desc">Price: High to low</option>
      <option value="availability">Most available</option>
    </select>
  </div>
</template>
