import { convert } from './currencies.js'
import { lastMonths, monthKeyOf } from './dates.js'

// Calculations over arrays. Nothing here is kept in state: every number is worked out
// from the transactions on each render, so it can never get out of date.

export const signedAmount = (x) => (x.type === 'deposit' ? x.amount : -x.amount)

// reduce walks the array once and carries one value along: here the running sum.
export const balanceOf = (transactions) => transactions.reduce((sum, x) => sum + signedAmount(x), 0)

// The carried value can be an object too: income and expense in one pass.
export const totalsOf = (items) =>
  items.reduce(
    (acc, x) => {
      acc[x.type === 'deposit' ? 'income' : 'expense'] += x.amount
      return acc
    },
    { income: 0, expense: 0 },
  )

export const inWallet = (items, walletId) => items.filter((x) => x.walletId === walletId)

export const inMonth = (transactions, monthKey) => transactions.filter((x) => monthKeyOf(x.date) === monthKey)

// Income and expense for each of the last `count` months, oldest first: [{ key: '2026-11', income, expense }]
export const monthlySeries = (transactions, today, count = 6) =>
  lastMonths(count, today).map((key) => ({ key, ...totalsOf(inMonth(transactions, key)) }))

// Spending per category in one month, biggest first: [{ key: 'food', amount: 1570 }]
export const spendingByCategory = (transactions, monthKey) => {
  const sums = inMonth(transactions, monthKey)
    .filter((x) => x.type === 'withdrawal')
    .reduce((acc, x) => ({ ...acc, [x.category]: (acc[x.category] ?? 0) + x.amount }), {})
  return Object.entries(sums)
    .map(([key, amount]) => ({ key, amount }))
    .sort((a, b) => b.amount - a.amount)
}

// Every wallet's balance, also converted into one currency, and the sum of all of them.
export const walletTotals = (wallets, transactions, currency) => {
  const rows = wallets.map((wallet) => {
    const balance = balanceOf(inWallet(transactions, wallet.id))
    return { wallet, balance, converted: convert(balance, wallet.currency, currency) }
  })
  return { rows, total: rows.reduce((sum, row) => sum + row.converted, 0) }
}

// Newest first; on the same day the one added later comes first.
export const byNewest = (a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? 0) - (a.createdAt ?? 0)
