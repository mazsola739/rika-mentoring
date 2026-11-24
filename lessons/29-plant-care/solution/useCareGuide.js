import { useEffect, useMemo, useState } from 'react'

// The care guide "API": a JSON file on this site (public/media/plant-care/care.json), fetched like any
// web API. A real plant database would answer from a server, usually with an API key; for fetch() the
// two look the same: a URL in, JSON out. The site root is three folders up from this page.
const CARE_URL = '../../../media/plant-care/care.json'

// Loads the species list once. status: 'loading' | 'ready' | 'error'; retry() tries again.
export const useCareGuide = () => {
  const [state, setState] = useState({ status: 'loading', species: [] })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetch(CARE_URL, { signal: controller.signal })
      .then((response) => {
        // fetch() only fails on network errors; a 404 or 500 has to be checked by hand.
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data?.species)) throw new Error('Unexpected data')
        setState({ status: 'ready', species: data.species })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', species: [] })
      })
    // Leaving the page (or StrictMode's test unmount) cancels the request.
    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setState({ status: 'loading', species: [] })
    setAttempt((n) => n + 1)
  }

  // Look-up by id, for the cards: byId.get('monstera').
  const byId = useMemo(() => new Map(state.species.map((species) => [species.id, species])), [state.species])

  return { ...state, byId, retry }
}
