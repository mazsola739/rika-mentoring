// "5 minutes ago", "yesterday": the browser's own Intl.RelativeTimeFormat does the wording, in either language.
const UNITS = [
  ['day', 1440],
  ['hour', 60],
  ['minute', 1],
]

export const timeAgo = (iso, lang) => {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60000) // negative: in the past
  const formatter = new Intl.RelativeTimeFormat(lang === 'hu' ? 'hu' : 'en', { numeric: 'auto' })
  for (const [unit, size] of UNITS) {
    if (Math.abs(minutes) >= size) return formatter.format(Math.round(minutes / size), unit)
  }
  return formatter.format(0, 'minute')
}
