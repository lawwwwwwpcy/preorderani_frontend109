import { defineStore } from "pinia"
import type {
  CropLookup,
  HarvestStatusLookup,
  PaymentMethodLookup,
  PaymentStatusLookup,
  PreOrderStatusLookup,
  RoleLookup,
  UnitLookup,
} from "~/services/apiTypes"
import { lookupService } from "~/services/lookupService"

export const useLookupStore = defineStore("lookup", {
  state: () => ({
    crops: [] as CropLookup[],
    units: [] as UnitLookup[],
    roles: [] as RoleLookup[],
    harvestStatuses: [] as HarvestStatusLookup[],
    preOrderStatuses: [] as PreOrderStatusLookup[],
    paymentMethods: [] as PaymentMethodLookup[],
    paymentStatuses: [] as PaymentStatusLookup[],
    loadErrors: [] as string[],
  }),
  getters: {
    apiLookups: (state) => ({
      crops: state.crops,
      units: state.units,
      roles: state.roles,
      harvestStatuses: state.harvestStatuses,
      preOrderStatuses: state.preOrderStatuses,
      paymentMethods: state.paymentMethods,
      paymentStatuses: state.paymentStatuses,
    }),
    cropById: (state) => (id: number) => state.crops.find((item) => item.crop_id === id),
    unitById: (state) => (id: number) => state.units.find((item) => item.unit_id === id),
    roleByName: (state) => (name: string) => state.roles.find((item) => item.role_name.toLowerCase() === name.toLowerCase()),
    harvestStatusById: (state) => (id: number) => state.harvestStatuses.find((item) => item.harvest_status_id === id),
    preOrderStatusById: (state) => (id: number) => state.preOrderStatuses.find((item) => item.pre_order_status_id === id),
    paymentMethodByName: (state) => (name: string) => state.paymentMethods.find((item) => item.payment_method_name.toLowerCase() === name.toLowerCase()),
    paymentStatusById: (state) => (id: number) => state.paymentStatuses.find((item) => item.payment_status_id === id),
  },
  actions: {
    async loadCrops() {
      this.crops = await lookupService.getCrops()
    },
    async load() {
      const data = await lookupService.getAll()
      const { errors, ...lookups } = data
      Object.assign(this, lookups)
      this.loadErrors = errors
    },
  },
})
