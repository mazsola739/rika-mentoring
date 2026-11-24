import { useEffect, useState } from 'react'
import { FALLBACK_RATES, RATES_API } from './rates.js'

// Loads today's exchange rates once. Until they arrive, or when the API fails,
// the built-in rates are used, so the totals are never empty.
// status: 'loading' | 'live' | 'error'
export const useRates = () => {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ status: 'loading', table: FALLBACK_RATES })

  useEffect(() => {
    // The cleanup aborts the request, so StrictMode's double mount (or a quick retry) never answers twice.
    const controller = new AbortController()
    fetch(`${RATES_API}/latest?from=EUR`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => setState({ status: 'live', table: { base: data.base, date: data.date, rates: data.rates } }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error', table: FALLBACK_RATES })
      })
    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setState((s) => ({ ...s, status: 'loading' }))
    setAttempt((n) => n + 1)
  }

  return { ...state, retry }
}
