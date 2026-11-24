import { addMonths, chargesBetween } from './dates.js'

// What you pay month by month: this month and the next 11.
// Monthly subscriptions appear in every month, yearly ones only in their renewal month.
// `toDisplay(amount, currency)` converts a price into the currency the totals are shown in.
export const monthlySpending = (subs, today, toDisplay) => {
  const first = `${today.slice(0, 7)}-01`
  const end = addMonths(first, 12)
  const months = Array.from({ length: 12 }, (_, i) => ({
    key: addMonths(first, i).slice(0, 7), // "2026-11"
    total: 0,
    charges: [],
  }))

  for (const sub of subs) {
    const amount = toDisplay(sub.amount, sub.currency)
    for (const date of chargesBetween(sub.startDate, sub.cycle, first, end)) {
      const month = months.find((m) => m.key === date.slice(0, 7))
      month.total += amount
      month.charges.push({ id: sub.id, name: sub.name, date, amount })
    }
  }
  return months
}
