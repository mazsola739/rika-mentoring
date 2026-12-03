// The currencies of the converter, and what one euro is worth in each of them.
// A fixed table for the beginner level; at the intermediate level the rates come from the server.
export const PER_EUR = { EUR: 1, USD: 1.08, GBP: 0.85, HUF: 392, JPY: 163, CHF: 0.96, PLN: 4.3, CZK: 25, SEK: 11.4, CAD: 1.47, AUD: 1.65 }

export const CURRENCIES = Object.keys(PER_EUR)
