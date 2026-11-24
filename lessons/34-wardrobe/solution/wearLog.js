// Helpers for the wear log: a list of { id, date: 'YYYY-MM-DD', items: { top: id, … }, outfitName, weather }.

// The local calendar day as 'YYYY-MM-DD'. (toISOString() would give the day in UTC,
// which can already be tomorrow or still yesterday.)
export const dayKey = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const dateOfKey = (key) => new Date(`${key}T12:00:00`)

const daysBetween = (earlier, later) => Math.round((dateOfKey(later) - dateOfKey(earlier)) / 86_400_000)

// For every item id: on how many days it was worn, and the last of those days.
export const wearStats = (log) => {
  const stats = {}
  for (const entry of log) {
    for (const id of Object.values(entry.items)) {
      if (!id) continue
      const s = stats[id] ?? { count: 0, last: null }
      s.count += 1
      if (!s.last || entry.date > s.last) s.last = entry.date
      stats[id] = s
    }
  }
  return stats
}

// The ids of the pieces worn in the last `days` days (today included).
export const recentlyWorn = (log, days = 3) => {
  const today = dayKey()
  const recent = log.filter((entry) => daysBetween(entry.date, today) < days)
  return new Set(recent.flatMap((entry) => Object.values(entry.items)).filter(Boolean))
}

// Items not worn for `days` days, the never-worn ones first.
export const forgottenItems = (items, stats, days = 30) => {
  const today = dayKey()
  return items
    .filter((item) => !stats[item.id] || daysBetween(stats[item.id].last, today) >= days)
    .sort((a, b) => (stats[a.id]?.last ?? '').localeCompare(stats[b.id]?.last ?? ''))
}
