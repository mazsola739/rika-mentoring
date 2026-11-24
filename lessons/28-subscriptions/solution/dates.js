// Date math on plain "YYYY-MM-DD" strings (local calendar days, no time zones involved).
// Such strings also sort and compare correctly as text: '2026-02-01' < '2026-10-01'.

const pad = (n) => String(n).padStart(2, '0')
export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromISODate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const todayISO = () => toISODate(new Date())

export const addDays = (iso, days) => {
  const d = fromISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

// Adding months is tricky: Jan 31 + 1 month must be Feb 28 (or 29), not March 3.
// So we clamp the day to the last day of the target month.
export const addMonths = (iso, months) => {
  const d = fromISODate(iso)
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(d.getDate(), lastDay))
  return toISODate(target)
}

// Whole days from `fromIso` to `toIso`. UTC avoids the 23/25-hour days around DST changes.
export const daysBetween = (fromIso, toIso) => {
  const utc = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((utc(toIso) - utc(fromIso)) / 86_400_000)
}

const monthsPerCycle = (cycle) => (cycle === 'yearly' ? 12 : 1)

// The k-th charge of a subscription: the first payment plus k billing cycles.
// Always counted from the start date, so a short month never shifts the later renewals.
const chargeAt = (startIso, cycle, k) => addMonths(startIso, k * monthsPerCycle(cycle))

// The number (k) of the first charge on or after `dayIso`.
const firstChargeFrom = (startIso, cycle, dayIso) => {
  if (startIso >= dayIso) return 0
  const [sy, sm] = startIso.split('-').map(Number)
  const [dy, dm] = dayIso.split('-').map(Number)
  // Jump close with month arithmetic, then step forward until we reach the day.
  let k = Math.max(0, Math.floor(((dy - sy) * 12 + (dm - sm)) / monthsPerCycle(cycle)) - 1)
  while (chargeAt(startIso, cycle, k) < dayIso) k += 1
  return k
}

// The next charge on or after today.
export const nextRenewal = (startIso, cycle, today = todayISO()) =>
  chargeAt(startIso, cycle, firstChargeFrom(startIso, cycle, today))

// Every charge from `fromIso` (included) to `toIso` (not included), e.g. for a 12-month chart.
export const chargesBetween = (startIso, cycle, fromIso, toIso) => {
  const dates = []
  for (let k = firstChargeFrom(startIso, cycle, fromIso); ; k += 1) {
    const date = chargeAt(startIso, cycle, k)
    if (date >= toIso) return dates
    dates.push(date)
  }
}
