const pad = (n) => String(n).padStart(2, '0')

// A calendar day in local time, e.g. "2026-11-24" (toISOString would use UTC and switch days at the wrong hour).
export const dayKey = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// The day before `date`, as a new Date.
export const dayBefore = (date) => {
  const previous = new Date(date)
  previous.setDate(previous.getDate() - 1)
  return previous
}

// The last `count` days as Dates, oldest first, today last.
export const lastDays = (count, today = new Date()) => {
  const days = [today]
  while (days.length < count) days.unshift(dayBefore(days[0]))
  return days
}
