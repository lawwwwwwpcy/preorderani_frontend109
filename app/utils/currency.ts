export function formatPeso(value: number): string {
  const hasCents = Math.round(value * 100) % 100 !== 0
  return "₱" + value.toLocaleString("en-PH", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })
}

