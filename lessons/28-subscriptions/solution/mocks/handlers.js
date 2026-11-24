// The lesson's pretend exchange-rate API (runs in the browser via Mock Service Worker).
// It answers like a typical rates service, the same one as in lesson 14 (Currency Converter):
//   GET /api/rates/latest?from=EUR  →  { amount: 1, base: 'EUR', date: '2026-11-24', rates: { HUF: 373.9, … } }
// The rates are sample data: a small, repeatable daily movement around fixed reference values,
// published on working days only (like central-bank reference rates).
// A real service would need a network request to its server, often an API key, and its terms of use.
import { http, HttpResponse } from 'msw'
import { errorResponse, networkDelay } from '@shared/mock-api/msw.js'

const BASE = 'EUR'

// Reference values (1 EUR = …), the same sample data as lesson 14.
const REFERENCE = {
  CHF: 0.9223,
  CZK: 24.469,
  GBP: 0.83735,
  HUF: 373.55,
  PLN: 4.4583,
  RON: 5.3493,
  SEK: 11.2125,
  USD: 1.099,
}

const DAY = 86_400_000
const iso = (d) => d.toISOString().slice(0, 10)
const isWeekday = (d) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6

// The latest publishing day: today, or the last working day before it.
const latestDay = () => {
  const now = new Date()
  let d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  while (!isWeekday(d)) d = new Date(d - DAY)
  return d
}

// A repeatable pseudo-random number in [-1, 1] for a currency on a day (same input, same output).
const wobble = (code, dayNumber) => {
  let h = 2166136261
  for (const ch of `${code}:${dayNumber}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return ((h >>> 0) / 0xffffffff) * 2 - 1
}

// 1 EUR = ? on a given day: the reference value with a gentle wave and a little daily noise.
const rateOn = (code, day) => {
  const n = Math.floor(day / DAY)
  const wave = Math.sin(n / 23 + code.charCodeAt(0)) * 0.012
  return Number((REFERENCE[code] * (1 + wave + wobble(code, n) * 0.003)).toPrecision(6))
}

const known = (code) => code === BASE || code in REFERENCE

// Rates of every known currency, seen from `from`.
const table = (day, from) => {
  const perEuro = (code) => (code === BASE ? 1 : rateOn(code, day))
  const rates = {}
  for (const code of [BASE, ...Object.keys(REFERENCE)]) {
    if (code !== from) rates[code] = Number((perEuro(code) / perEuro(from)).toPrecision(6))
  }
  return rates
}

// ── Trouble, like a real network ────────────────────────────────────────────
// A practice switch for the loading and error states:
//   'normal'   answers in about half a second
//   'slow'     takes 3 seconds
//   'broken'   every answer is an error (503 Service Unavailable)
//   'offline'  never answers, as if the network was gone (fetch itself fails)
// "Offline" in the browser's developer tools counts as no network too.
const SERVER_MODE = 'normal'

export const handlers = [
  http.get('/api/rates/latest', async ({ request }) => {
    if (SERVER_MODE === 'offline' || navigator.onLine === false) return HttpResponse.error()
    await (SERVER_MODE === 'slow' ? networkDelay(3000, 3000) : networkDelay())
    if (SERVER_MODE === 'broken') {
      return errorResponse(503, 'unavailable', 'The rates service is not available right now. Try again later.')
    }
    const from = new URL(request.url).searchParams.get('from') ?? BASE
    if (!known(from)) return errorResponse(404, 'not_found', `Unknown currency: ${from}`)
    const day = latestDay()
    return HttpResponse.json({ amount: 1, base: from, date: iso(day), rates: table(day, from) })
  }),
]
