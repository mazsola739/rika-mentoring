// Exchange rates. The live ones come from the lesson's pretend rates API (mocks/handlers.js),
// which answers fetch('/api/rates/latest') in the browser like a real rates service would.
// VITE_RATES_API in a .env file can point the app at a real service instead.
export const RATES_API = import.meta.env.VITE_RATES_API ?? '/api/rates'

// Built-in rates (1 EUR = …) for when the API cannot be reached. The UI marks them as not live.
export const FALLBACK_RATES = {
  base: 'EUR',
  date: '2026-11-20',
  rates: { GBP: 0.83735, HUF: 373.55, USD: 1.099 },
}

// Every table is based on one currency (EUR), so any pair is a cross rate: amount ÷ (base → from) × (base → to).
export const convert = (amount, from, to, table) => {
  if (from === to) return amount
  const perBase = (code) => (code === table.base ? 1 : table.rates[code])
  return Math.round((amount / perBase(from)) * perBase(to))
}
