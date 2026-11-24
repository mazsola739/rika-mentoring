// "Which one should I cancel?" Simple rules over the data, no magic.
// Every subscription in `list` comes with `monthly`: its monthly cost in the display currency.

// How often a subscription is used, from most to least often.
export const USAGE = ['daily', 'weekly', 'monthly', 'rarely']
const usageRank = (sub) => USAGE.indexOf(sub.usage ?? 'weekly')

// A subscription that takes at least this share of the monthly total is "a big slice".
const BIG_SHARE = 0.25

// Each rule looks at one subscription and returns a reason, or null when it does not apply.
const RULES = [
  // 1. Paid for, but hardly used.
  (sub) => (sub.usage === 'rarely' ? { key: 'rarely' } : null),

  // 2. Another one in the same category is used more often (or as often, but costs less).
  (sub, list) => {
    const better = list.find(
      (other) =>
        other.id !== sub.id &&
        other.category === sub.category &&
        (usageRank(other) < usageRank(sub) || (usageRank(other) === usageRank(sub) && other.monthly < sub.monthly)),
    )
    return better ? { key: 'overlap', other: better.name } : null
  },

  // 3. A big slice of the monthly total, and not used every day.
  (sub, list, total) => {
    const share = total > 0 ? sub.monthly / total : 0
    return share >= BIG_SHARE && sub.usage !== 'daily' ? { key: 'bigShare', percent: Math.round(share * 100) } : null
  },
]

// The subscriptions with at least one reason, the most reasons first, then the most expensive.
export const suggestCancellations = (list) => {
  const total = list.reduce((sum, sub) => sum + sub.monthly, 0)
  return list
    .map((sub) => ({ sub, reasons: RULES.map((rule) => rule(sub, list, total)).filter(Boolean) }))
    .filter((s) => s.reasons.length > 0)
    .sort((a, b) => b.reasons.length - a.reasons.length || b.sub.monthly - a.sub.monthly)
}
