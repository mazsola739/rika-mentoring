// Due dates are 'YYYY-MM-DD' strings: the value of <input type="date">.
// Strings in this format sort like the dates themselves, so '2026-11-20' < '2026-12-01' just works.

const pad = (n) => String(n).padStart(2, '0')

// The local date (not UTC), so "today" is the learner's today.
export const toIsoDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const todayIso = () => toIsoDate(new Date())

const toDate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const addDays = (iso, days) => {
  const date = toDate(iso)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

// 'overdue' | 'today' | 'soon' (in the next 2 days) | 'later'
export const dueStatus = (due, today = todayIso()) => {
  if (due < today) return 'overdue'
  if (due === today) return 'today'
  if (due <= addDays(today, 2)) return 'soon'
  return 'later'
}

// "24 Nov" / "nov. 24." (with the year when it is not this year)
export const formatDue = (iso, lang) => {
  const date = toDate(iso)
  const options = { month: 'short', day: 'numeric' }
  if (date.getFullYear() !== new Date().getFullYear()) options.year = 'numeric'
  return new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', options).format(date)
}
