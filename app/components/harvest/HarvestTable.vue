<script setup lang="ts">
import type { Harvest } from '~/types/harvest'
import { useHarvestStore } from '~/stores/harvest.store'
import { formatDate } from '~/utils/date'
import { formatPeso } from '~/utils/currency'

/** The farmer's harvest table (dashboard + My harvests). */
defineProps<{ harvests: Harvest[] }>()
const store = useHarvestStore()
const manage = (h: Harvest) => navigateTo(`/farmer/harvests/${h.id}/readiness`)
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Harvest</th>
          <th>Quantity</th>
          <th>Reserved</th>
          <th>Price</th>
          <th>Harvest date</th>
          <th>Status</th>
          <th />
        </tr>
      </thead>
      <tbody>
        <tr v-for="h in harvests" :key="h.id">
          <td>
            <div class="table-crop">
              <img :src="h.image" alt="" width="1200" height="800" />
              <div>
                <strong>{{ h.name }}</strong>
                <span>{{ h.location }}</span>
              </div>
            </div>
          </td>
          <td>{{ h.totalQuantity }} {{ h.unit }}</td>
          <td>
            <strong>{{ h.reservedQuantity }} {{ h.unit }}</strong>
            <AppProgress :value="(h.reservedQuantity / h.totalQuantity) * 100" />
          </td>
          <td>{{ formatPeso(h.pricePerUnit) }}/{{ h.unit }}</td>
          <td>{{ formatDate(h.expectedDate) }}</td>
          <td><AppStatusBadge :status="store.displayStatus(h)" /></td>
          <td><AppButton variant="ghost" @click="manage(h)">Manage</AppButton></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
