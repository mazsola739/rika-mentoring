// Prices are stored in minor units (cents, fillér) as integers, so sums never drift.
export const CURRENCIES = ['HUF', 'EUR', 'USD', 'GBP']

// Monthly or yearly equivalent of one subscription, in its own currency.
export const costPer = (view, sub) => {
  if (view === 'monthly') return sub.cycle === 'monthly' ? sub.amount : Math.round(sub.amount / 12)
  return sub.cycle === 'yearly' ? sub.amount : sub.amount * 12
}

// "12", "12.5", "12,50" → 1250. Anything else → NaN.
export const parseAmount = (text) => {
  const clean = text.trim().replace(/\s/g, '')
  if (!/^\d+([.,]\d{1,2})?$/.test(clean)) return NaN
  return Math.round(Number(clean.replace(',', '.')) * 100)
}

export const amountToInput = (amount, currency) =>
  currency === 'HUF' ? String(Math.round(amount / 100)) : (amount / 100).toFixed(2)

const localeOf = (lang) => (lang === 'hu' ? 'hu-HU' : 'en-GB')

// money(1099, 'EUR') → "€10.99" (or "10,99 €" in Hungarian).
export const moneyFormatter = (lang) => {
  const cache = {}
  return (amount, currency) => {
    cache[currency] ??= new Intl.NumberFormat(localeOf(lang), {
      style: 'currency',
      currency,
      // Forint prices are shown without fillér.
      maximumFractionDigits: currency === 'HUF' ? 0 : 2,
      minimumFractionDigits: currency === 'HUF' ? 0 : 2,
    })
    return cache[currency].format(amount / 100)
  }
}

// Short amounts for a chart: "€40", "€1.2K", "140 E Ft". Takes whole units, not minor units.
export const compactMoney = (lang, currency) =>
  new Intl.NumberFormat(localeOf(lang), { style: 'currency', currency, notation: 'compact', maximumSignificantDigits: 3 }).format
