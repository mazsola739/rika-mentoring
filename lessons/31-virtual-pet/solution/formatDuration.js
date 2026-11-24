export const localeOf = (lang) => (lang === 'hu' ? 'hu-HU' : 'en-GB')

// "3 hours 5 minutes" / "3 óra 5 perc": Intl translates the units.
const formatDuration = (ms, lang) => {
  const minutes = Math.max(0, Math.floor(ms / 60000))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const mins = minutes % 60
  const unit = (value, name) => new Intl.NumberFormat(localeOf(lang), { style: 'unit', unit: name, unitDisplay: 'long' }).format(value)
  const parts = []
  if (days) parts.push(unit(days, 'day'))
  if (hours) parts.push(unit(hours, 'hour'))
  if (!days && (mins || !hours)) parts.push(unit(mins, 'minute'))
  return parts.join(' ')
}

export default formatDuration
