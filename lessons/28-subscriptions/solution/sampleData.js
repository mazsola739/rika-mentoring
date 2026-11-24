import { addDays, todayISO } from './dates.js'

// Made-up services (never real brands). Prices are in minor units: 349000 = 3490 Ft, 799 = €7.99.
// [name, category, amount, currency, billing cycle, first payment as "days before today", how often it is used]
const SAMPLE = [
  ['Moviemoon', 'streaming', 349000, 'HUF', 'monthly', 88, 'weekly'],
  ['Showshelf', 'streaming', 799, 'EUR', 'monthly', 45, 'rarely'],
  ['Tunetide', 'music', 1099, 'EUR', 'monthly', 58, 'daily'],
  ['Sketchbay Pro', 'software', 2399, 'EUR', 'monthly', 29, 'monthly'],
  ['Cloudpouch 2 TB', 'cloud', 9999, 'USD', 'yearly', 340, 'daily'],
  ['Morning Owl', 'news', 199000, 'HUF', 'monthly', 14, 'daily'],
  ['Stepsprout', 'fitness', 11990000, 'HUF', 'yearly', 200, 'rarely'],
]

// Start dates are relative to today, so the demo always has a mix of near and far renewals.
export const createSamples = (today = todayISO()) =>
  SAMPLE.map(([name, category, amount, currency, cycle, daysAgo, usage], i) => ({
    id: `sample-${i}`,
    name,
    category,
    amount,
    currency,
    cycle,
    startDate: addDays(today, -daysAgo),
    usage,
  }))
