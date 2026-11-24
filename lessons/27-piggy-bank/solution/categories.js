// Categories per transaction type. Labels live in text.js under the same keys.
// Spending categories also get a color for the category chart: CSS variables of the site's peacock palette.
export const CATEGORIES = {
  deposit: [
    { key: 'pocket', icon: '🪙' },
    { key: 'salary', icon: '💼' },
    { key: 'gift', icon: '🎁' },
    { key: 'sale', icon: '🏷️' },
    { key: 'otherIn', icon: '✨' },
  ],
  withdrawal: [
    { key: 'food', icon: '🍎', color: 'var(--orange)' },
    { key: 'transport', icon: '🚌', color: 'var(--sky)' },
    { key: 'fun', icon: '🎨', color: 'var(--violet)' },
    { key: 'shopping', icon: '🛍️', color: 'var(--magenta)' },
    { key: 'bills', icon: '🧾', color: 'var(--blue)' },
    { key: 'otherOut', icon: '📦', color: 'var(--gold)' },
  ],
}

export const ALL_CATEGORIES = [...CATEGORIES.deposit, ...CATEGORIES.withdrawal]

const categoryOf = (key) => ALL_CATEGORIES.find((c) => c.key === key)

export const iconOf = (key) => categoryOf(key)?.icon ?? '•'

export const colorOf = (key) => categoryOf(key)?.color ?? 'var(--ink-soft)'
