// Ready-made entries for the chart: a few months of pretend pocket money.
const day = (monthsAgo, dayOfMonth) => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() - monthsAgo, dayOfMonth, 12).toISOString()
}

export const sampleEntries = [
  { type: 'out', amount: 9, category: 'games', note: 'New level pack', date: day(0, 3) },
  { type: 'in', amount: 20, category: 'allowance', note: 'Pocket money', date: day(0, 1) },
  { type: 'out', amount: 14, category: 'food', note: 'Pizza with friends', date: day(1, 18) },
  { type: 'in', amount: 25, category: 'gift', note: 'Birthday card', date: day(1, 12) },
  { type: 'in', amount: 20, category: 'allowance', note: 'Pocket money', date: day(1, 1) },
  { type: 'out', amount: 18, category: 'games', note: 'Board game', date: day(2, 20) },
  { type: 'in', amount: 20, category: 'allowance', note: 'Pocket money', date: day(2, 1) },
  { type: 'out', amount: 6, category: 'food', note: 'Ice cream', date: day(3, 9) },
  { type: 'in', amount: 20, category: 'allowance', note: 'Pocket money', date: day(3, 1) },
  { type: 'in', amount: 15, category: 'other', note: 'Sold old books', date: day(4, 15) },
  { type: 'in', amount: 20, category: 'allowance', note: 'Pocket money', date: day(4, 1) },
]
