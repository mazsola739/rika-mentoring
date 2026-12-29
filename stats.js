export const average = (numbers) => (numbers.length === 0 ? null : numbers.reduce((sum, n) => sum + n, 0) / numbers.length)

// One row per day for the last `count` days; days without an entry have mood null (a gap in the line).
export const lastDays = (entries, count) =>
  Array.from({ length: count }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (count - 1 - i))
    const key = date.toLocaleDateString('sv-SE')
    return { key, label: key.slice(5), mood: entries[key]?.mood ?? null }
  })
