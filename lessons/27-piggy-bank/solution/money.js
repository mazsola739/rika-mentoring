import { decimalsOf } from './currencies.js'
import { fromISODate } from './dates.js'

// Every amount is a whole number: the value × 100 (cents for euros, the same for every currency).
// 0.1 + 0.2 !== 0.3 in JavaScript, but 10 + 20 === 30.

export const localeOf = (lang) => (lang === 'hu' ? 'hu-HU' : 'en-GB')

// All number and date formatting for one language. useFormatters() calls this once per language.
export const makeFormatters = (lang) => {
  const locale = localeOf(lang)
  // One Intl.NumberFormat per currency and number of decimals, made the first time it is needed.
  // narrowSymbol: the short sign people write (€, £, $, Ft) instead of a code like "EUR".
  const moneyFormats = {}
  const moneyFormat = (currency, digits) =>
    (moneyFormats[`${currency}-${digits}`] ??= new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }))
  const money = (cents, currency) => moneyFormat(currency, decimalsOf(currency)).format(cents / 100)

  const day = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
  const monthShort = new Intl.DateTimeFormat(locale, { month: 'short' })
  const monthLong = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 })
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const currencyNames = new Intl.DisplayNames(locale, { type: 'currency' })

  return {
    money,
    // Without decimals, for chart axes: "€30", "12 000 Ft"
    whole: (cents, currency) => moneyFormat(currency, 0).format(cents / 100),
    signed: (cents, type, currency) => `${type === 'deposit' ? '+' : '−'}${money(cents, currency)}`,
    number: (value) => number.format(value),
    day: (iso) => day.format(fromISODate(iso)),
    monthShort: (key) => monthShort.format(fromISODate(`${key}-01`)),
    monthLong: (key) => monthLong.format(fromISODate(`${key}-01`)),
    percent: (ratio) => percent.format(ratio),
    currencyName: (code) => currencyNames.of(code),
  }
}

// "12", "12.5", "12,50" → 1250. With 0 decimals (forints) only whole numbers count. Anything else → NaN.
export const parseAmount = (text, decimals = 2) => {
  const clean = text.trim().replace(/\s/g, '')
  const pattern = decimals > 0 ? /^\d+([.,]\d{1,2})?$/ : /^\d+$/
  if (!pattern.test(clean)) return NaN
  return Math.round(Number(clean.replace(',', '.')) * 100)
}

// 1250 → "12.50" (or "12,50" in Hungarian), to put a saved amount back into an input.
export const centsToInput = (cents, decimals, lang) => {
  const text = (cents / 100).toFixed(decimals)
  return lang === 'hu' ? text.replace('.', ',') : text
}
