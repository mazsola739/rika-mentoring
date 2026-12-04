// Adds months to a date and keeps the day inside the month (31 Jan + 1 month → 28 Feb).
const addMonths = (date, count) => {
  const target = new Date(date.getFullYear(), date.getMonth() + count, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), lastDay))
  return target
}

const midnight = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

// The first payment day that is today or later.
export const nextRenewal = (start, cycle, today = new Date()) => {
  const first = new Date(`${start}T00:00:00`)
  const step = cycle === 'year' ? 12 : 1
  let next = first
  for (let i = step; next < midnight(today); i += step) next = addMonths(first, i)
  return next
}

export const daysUntil = (date, today = new Date()) => Math.round((date - midnight(today)) / 86400000)
export const isoDay = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
