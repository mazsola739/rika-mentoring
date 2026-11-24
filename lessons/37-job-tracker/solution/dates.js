// Date helpers. Dates are stored as local text, exactly in the form the inputs give and take:
//   <input type="date">           → "2026-11-24"
//   <input type="datetime-local"> → "2026-11-24T10:30"
// Local text has no time zone in it, so an interview at 10:30 stays at 10:30.

export const localeOf = (lang) => (lang === 'hu' ? 'hu-HU' : 'en-GB')

const pad = (n) => String(n).padStart(2, '0')

export const toISODate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const toLocalDateTime = (date) => `${toISODate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`

export const isISODate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

export const isLocalDateTime = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)

// "2026-11-24" or "2026-11-24T10:30" → a Date in local time.
// (new Date("2026-11-24") would read a date without a time as UTC midnight.)
export const parseLocal = (value) => {
  const [y, m, d, hours = 0, minutes = 0] = value.split(/[-T:]/).map(Number)
  return new Date(y, m - 1, d, hours, minutes)
}

// The date `days` days from today, as "YYYY-MM-DD" (negative: in the past).
export const shiftDays = (days, from = new Date()) => {
  const date = new Date(from)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

// Whole calendar days between today and the given date (negative: in the past).
export const daysFromToday = (value, now = Date.now()) => {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const day = parseLocal(value)
  day.setHours(0, 0, 0, 0)
  return Math.round((day - today) / 86_400_000)
}

export const formatDate = (value, lang) => {
  const date = parseLocal(value)
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return new Intl.DateTimeFormat(localeOf(lang), {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date)
}

export const formatTime = (value, lang) =>
  new Intl.DateTimeFormat(localeOf(lang), { hour: 'numeric', minute: '2-digit' }).format(parseLocal(value))

// "tomorrow", "in 3 days", "holnap", "3 nap múlva": the browser knows the grammar of every language.
export const relativeDays = (days, lang) =>
  new Intl.RelativeTimeFormat(localeOf(lang), { numeric: 'auto' }).format(days, 'day')

// The day in words and the time: ["tomorrow", "10:00"]. The text of the app puts them together
// ("tomorrow at 10:00", "holnap 10:00-kor"), because the word order differs between languages.
export const dayAndTime = (value, now, lang) => [relativeDays(daysFromToday(value, now), lang), formatTime(value, lang)]
