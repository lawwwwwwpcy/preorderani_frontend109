import type { ComputedRef, MaybeRef } from 'vue'

type ComponentProps<T> = T extends new(...args: any) => { $props: infer P } ? NonNullable<P>
  : T extends (props: infer P, ...args: any) => any ? P
  : {}

declare module 'nuxt/app' {
  interface NuxtLayouts {
    auth: ComponentProps<typeof import("C:/Users/USER/Desktop/IT 109_orig/preorderani_frontend109-main/preorderani_frontend109-main/app/layouts/auth.vue").default>,
    consumer: ComponentProps<typeof import("C:/Users/USER/Desktop/IT 109_orig/preorderani_frontend109-main/preorderani_frontend109-main/app/layouts/consumer.vue").default>,
    default: ComponentProps<typeof import("C:/Users/USER/Desktop/IT 109_orig/preorderani_frontend109-main/preorderani_frontend109-main/app/layouts/default.vue").default>,
    farmer: ComponentProps<typeof import("C:/Users/USER/Desktop/IT 109_orig/preorderani_frontend109-main/preorderani_frontend109-main/app/layouts/farmer.vue").default>,
}
  export type LayoutKey = keyof NuxtLayouts extends never ? string : keyof NuxtLayouts
  interface PageMeta {
    layout?: MaybeRef<LayoutKey | false> | ComputedRef<LayoutKey | false>
  }
}