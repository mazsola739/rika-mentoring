// "2026-03-14" for a year, a month (0-11) and a day.
export const dayKey = (year, month, day) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

export const todayKey = () => new Date().toLocaleDateString('sv-SE')

// The cells of a month, Monday first: empty cells (null) before the 1st, then the days 1, 2, 3 …
export const monthGrid = (year, month) => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
}
