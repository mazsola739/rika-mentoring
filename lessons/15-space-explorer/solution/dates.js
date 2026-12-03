// Dates travel as text in the form 2025-03-01 (what <input type="date"> and the server both use).
export const todayISO = () => new Date().toISOString().slice(0, 10)

// The date `days` days after (or, negative, before) `iso`.
export function shiftDate(iso, days) {
  const day = new Date(`${iso}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() + days)
  return day.toISOString().slice(0, 10)
}

export const randomDate = () => shiftDate(todayISO(), -Math.floor(Math.random() * 365))
