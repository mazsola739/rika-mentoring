// The currencies a wallet can use, with fixed sample exchange rates.
// perEuro: how much of the currency one euro buys. The numbers are made up for the lesson and never
// change; a real app would download fresh rates from a bank or an exchange-rate service every day.
// decimals: how many decimals people write (nobody pays in fillér, so forints are whole numbers).
export const CURRENCIES = {
  EUR: { perEuro: 1, decimals: 2 },
  HUF: { perEuro: 395, decimals: 0 },
  USD: { perEuro: 1.1, decimals: 2 },
  GBP: { perEuro: 0.86, decimals: 2 },
}

export const CURRENCY_CODES = Object.keys(CURRENCIES)

export const decimalsOf = (currency) => CURRENCIES[currency].decimals

// Every conversion goes through the euro: HUF → EUR → GBP. Amounts stay whole numbers (× 100).
export const convert = (amount, from, to) => Math.round((amount / CURRENCIES[from].perEuro) * CURRENCIES[to].perEuro)
