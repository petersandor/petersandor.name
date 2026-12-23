export function getPostImages(value: unknown, fallback: string): string[] {
  const entries = Array.isArray(value) ? value : [value]
  const images = entries.flatMap((entry) =>
    typeof entry === 'string' && entry.trim() ? [entry.trim()] : []
  )
  return images.length ? images : [fallback]
}
