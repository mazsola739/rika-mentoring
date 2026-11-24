import { addMonths, dateInMonth } from './dates.js'

// A recurring item is a rule, not a transaction: "this amount, every month on day `day`".
// `next` is the month ("YYYY-MM") of its next booking.
export const nextDateOf = (rule) => dateInMonth(rule.next, rule.day)

// Books every occurrence that is due by `today` and moves each rule's `next` on.
// It is pure, so the reducer can use it: `today` comes in as an argument, and each id is made
// from the rule and the date, so the same state and day always give exactly the same result.
export const bookDueRecurring = (state, today) => {
  const booked = []
  const recurring = state.recurring.map((rule) => {
    let next = rule.next
    while (dateInMonth(next, rule.day) <= today) {
      const date = dateInMonth(next, rule.day)
      booked.push({
        id: `${rule.id}:${date}`,
        walletId: rule.walletId,
        type: rule.type,
        amount: rule.amount,
        category: rule.category,
        note: rule.note,
        date,
        createdAt: 0,
        recurringId: rule.id,
      })
      next = addMonths(next, 1)
    }
    return next === rule.next ? rule : { ...rule, next }
  })
  if (booked.length === 0) return state
  return { ...state, recurring, transactions: [...state.transactions, ...booked] }
}
