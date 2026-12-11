export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_IMAGE_DATA_URL_LENGTH = 64 * 1024
const MIN_IMAGE_SIDE = 256
export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg"]

/** Resizes a PNG/JPG in the browser to a data URL suitable for the harvest API. */
export async function fileToResizedDataUrl(file: File, maxSide = 1200, quality = 0.82): Promise<string> {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) throw new Error("Please choose a PNG or JPG image.")
  if (file.size > MAX_IMAGE_BYTES) {
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(2)
    throw new Error(`This photo is ${sizeInMb} MB and exceeds the 5 MB limit. Choose a smaller photo.`)
  }
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error("That image could not be read."))
      el.src = url
    })
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
    const canvas = document.createElement("canvas")
    let width = Math.round(img.width * scale)
    let height = Math.round(img.height * scale)
    const qualities = [quality, 0.68, 0.54, 0.42, 0.32]

    while (true) {
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("That image could not be processed.")
      ctx.drawImage(img, 0, 0, width, height)

      for (const compressionQuality of qualities) {
        const dataUrl = canvas.toDataURL("image/jpeg", compressionQuality)
        if (dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH) return dataUrl
      }

      const currentMaxSide = Math.max(width, height)
      if (currentMaxSide <= MIN_IMAGE_SIDE) break
      const nextMaxSide = Math.max(MIN_IMAGE_SIDE, Math.floor(currentMaxSide * 0.75))
      const nextScale = nextMaxSide / currentMaxSide
      width = Math.max(1, Math.round(width * nextScale))
      height = Math.max(1, Math.round(height * nextScale))
    }

    throw new Error("This photo could not be compressed enough to upload. Choose a smaller image.")
  } finally {
    URL.revokeObjectURL(url)
  }
}
