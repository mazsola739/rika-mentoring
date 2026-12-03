import { useEffect } from 'react'
import { useFetch } from './useFetch.js'
import { useLocalStorage } from './useLocalStorage.js'

// The rates for one base currency. Every good answer is saved in the browser;
// while the server is slow or failing, the last saved answer is used.
export function useRates(base) {
  const { data, loading, error, reload } = useFetch(`/api/rates?base=${base}`)
  const [saved, setSaved] = useLocalStorage('currency-last-rates', {})
  const fresh = data?.base === base ? data : null

  useEffect(() => {
    if (fresh) setSaved((old) => ({ ...old, [base]: fresh }))
  }, [fresh, base, setSaved])

  const shown = fresh ?? saved[base] ?? null
  return {
    rates: shown?.rates ?? null,
    date: shown?.date ?? null,
    loading,
    stale: !fresh && shown !== null,
    error: shown ? null : error,
    reload,
  }
}
