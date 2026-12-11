import { PHOTOS } from "~/utils/photos"

/** The crop choices of the original "Post a harvest" form, with the listing name and photo each one uses. */
export interface CropChoice { label: string; name: string; image: string; unit: string }

export const CROPS: CropChoice[] = [
  { label: "Tomatoes", name: "Vine-ripened Tomatoes", image: PHOTOS.tomatoes, unit: "kg" },
  { label: "Eggplants", name: "Native Eggplants", image: PHOTOS.eggplant, unit: "kg" },
  { label: "Squash", name: "Golden Squash", image: PHOTOS.squash, unit: "kg" },
  { label: "Cardava Bananas", name: "Cardava Bananas", image: PHOTOS.bananas, unit: "kg" },
  { label: "Pechay", name: "Fresh Pechay", image: PHOTOS.greens, unit: "bundle" },
]

export const UNIT_OPTIONS = [
  { label: "Kilograms (kg)", value: "kg" },
  { label: "Pieces (pc)", value: "pc" },
  { label: "Bundles", value: "bundle" },
]
