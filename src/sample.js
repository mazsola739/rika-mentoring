// Pretend subscriptions with made-up names. The start dates are relative to today, so some renewals are always coming up.
const daysAgo = (days) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const sampleSubscriptions = [
  { name: 'StreamBox', price: 9.99, cycle: 'month', start: daysAgo(27), category: 'Video' },
  { name: 'TuneBird', price: 4.99, cycle: 'month', start: daysAgo(10), category: 'Music' },
  { name: 'CloudNest', price: 29.99, cycle: 'year', start: daysAgo(340), category: 'Storage' },
  { name: 'PixelPlay', price: 12, cycle: 'month', start: daysAgo(3), category: 'Games' },
  { name: 'FitLoop', price: 8, cycle: 'month', start: daysAgo(18), category: 'Other' },
  { name: 'NewsLeaf', price: 60, cycle: 'year', start: daysAgo(120), category: 'Other' },
]
