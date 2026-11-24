// Dates are local calendar days as "YYYY-MM-DD" strings, months as "YYYY-MM":
// easy to sort, compare (as text) and store.
const pad = (n) => String(n).padStart(2, '0')

export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromISODate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayISO = () => toISODate(new Date())

export const monthKeyOf = (iso) => iso.slice(0, 7)

export const dayOf = (iso) => Number(iso.slice(8, 10))

// addMonths('2026-11', 2) → '2027-01'. The Date object handles the year change.
export const addMonths = (monthKey, count) => {
  const [y, m] = monthKey.split('-').map(Number)
  return toISODate(new Date(y, m - 1 + count, 1)).slice(0, 7)
}

// The last `count` months up to the month of `today`, oldest first.
export const lastMonths = (count, today) =>
  Array.from({ length: count }, (_, i) => addMonths(monthKeyOf(today), i - count + 1))

// Day `day` of a month. A short month uses its last day instead (31 → 30 in November).
export const dateInMonth = (monthKey, day) => {
  const [y, m] = monthKey.split('-').map(Number)
  const lastDay = new Date(y, m, 0).getDate()
  return `${monthKey}-${pad(Math.min(day, lastDay))}`
}
