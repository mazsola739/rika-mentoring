// Days are local "YYYY-MM-DD" strings: they work as object keys and sort correctly as text.

const pad = (n) => String(n).padStart(2, '0')

export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromISODate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayISO = () => toISODate(new Date())

// "20:05": the time of day as text, so it can be compared with the value of <input type="time">.
export const timeOfDay = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

// Date#setDate rolls over month and year ends by itself (31 Jan + 1 day = 1 Feb).
export const addDays = (iso, days) => {
  const d = fromISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

// A month is { year, month } with month 0–11, like Date#getMonth.
export const monthOf = (iso) => {
  const d = fromISODate(iso)
  return { year: d.getFullYear(), month: d.getMonth() }
}

export const sameMonth = (a, b) => a.year === b.year && a.month === b.month

export const shiftMonth = ({ year, month }, delta) => {
  const d = new Date(year, month + delta, 1)
  return { year: d.getFullYear(), month: d.getMonth() }
}

// Day 0 of the next month is the last day of this one.
export const daysInMonth = ({ year, month }) => new Date(year, month + 1, 0).getDate()

export const dayOfMonth = ({ year, month }, day) => toISODate(new Date(year, month, day))

export const monthDays = (view) => Array.from({ length: daysInMonth(view) }, (_, i) => dayOfMonth(view, i + 1))

// The first day of the week as Date#getDay counts (0 = Sunday, 1 = Monday), as the language suggests:
// Monday in Hungary and in Britain, Sunday in the US. Intl numbers the days 1–7 with Sunday as 7.
// Older browsers have the `weekInfo` property instead of getWeekInfo(); without either we use Monday.
export const firstDayOfWeek = (locale) => {
  try {
    const info = new Intl.Locale(locale)
    const week = info.getWeekInfo?.() ?? info.weekInfo
    if (week?.firstDay) return week.firstDay % 7
  } catch {
    // an unknown locale: fall through to Monday
  }
  return 1
}

// How many days `iso` is past the start of its week (0–6).
const weekOffset = (date, firstDay) => (date.getDay() - firstDay + 7) % 7

export const startOfWeek = (iso, firstDay) => addDays(iso, -weekOffset(fromISODate(iso), firstDay))

export const weekDays = (start) => Array.from({ length: 7 }, (_, i) => addDays(start, i))

// The calendar grid: weeks of 7 cells starting on `firstDay`, with null for the empty cells
// before the 1st and after the last day of the month.
export const monthGrid = (view, firstDay) => {
  const offset = weekOffset(new Date(view.year, view.month, 1), firstDay)
  const cells = [...Array(offset).fill(null), ...monthDays(view)]
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
}

// Weekday names in the page language, starting on `firstDay` (7 January 2024 was a Sunday).
export const weekdayNames = (locale, firstDay, format = 'short') => {
  const names = new Intl.DateTimeFormat(locale, { weekday: format })
  return Array.from({ length: 7 }, (_, i) => names.format(new Date(2024, 0, 7 + firstDay + i)))
}
