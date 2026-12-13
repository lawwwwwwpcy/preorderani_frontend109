export interface NavItem {
  to: string
  icon: string
  label: string
  badge?: number
  /** Active only on this exact path. */
  exact?: boolean
  /** Extra path prefixes that keep this item highlighted (detail/sub screens). */
  match?: string[]
  /** Path prefixes that belong to a sibling item and must not highlight this one. */
  exclude?: string[]
}
