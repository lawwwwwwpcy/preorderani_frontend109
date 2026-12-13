<script setup lang="ts">
import {
  House, LayoutGrid, Leaf, Calendar, MapPin, Users, User, Search, Plus, ArrowRight, Menu, X, Bell, Copy, Phone,
  LogOut, ShoppingBag, Eye, EyeOff, Settings, CreditCard, Receipt, Star, Check, ChevronRight, Minus, Wallet,
} from "lucide-vue-next"

/** Maps the prototype icon names to Lucide icons. */
const ICONS = {
  home: House, grid: LayoutGrid, leaf: Leaf, calendar: Calendar, pin: MapPin, users: Users, user: User,
  search: Search, plus: Plus, arrow: ArrowRight, menu: Menu, close: X, bell: Bell, logout: LogOut,
  bag: ShoppingBag, eye: Eye, "eye-off": EyeOff, settings: Settings, card: CreditCard, receipt: Receipt, wallet: Wallet, star: Star,
  check: Check, chevron: ChevronRight, minus: Minus, copy: Copy, phone: Phone,
} as const

const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 20 })
const icon = computed(() => (ICONS as Record<string, unknown>)[props.name] ?? Leaf)
</script>

<template>
  <component :is="icon" :size="size" :stroke-width="1.8" aria-hidden="true" />
</template>
