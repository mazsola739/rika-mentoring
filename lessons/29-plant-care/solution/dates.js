// Today as "2026-03-14" in the local time zone (the Swedish format happens to be year-month-day).
export const today = () => new Date().toLocaleDateString('sv-SE')

// How many whole days ago was that date?
export const daysSince = (isoDate) => {
  const then = new Date(`${isoDate}T00:00:00`)
  const now = new Date(`${today()}T00:00:00`)
  return Math.round((now - then) / 86400000)
}
