import { useEffect, useRef, useState } from 'react'

// The lesson's pretend photo service (mocks/handlers.js); VITE_PHOTOS_API in a .env file can point elsewhere.
const API = import.meta.env.VITE_PHOTOS_API ?? '/api/photos'
const PER_PAGE = 12

const EMPTY = { status: 'idle', query: '', page: 0, totalPages: 0, total: 0, results: [], retryAfter: 0 }

// Searches pictures. The requests start from event handlers (the search button, "More pictures"),
// so this hook only has to remember the results and cancel a request nobody waits for any more.
const usePhotoSearch = (lang) => {
  const [state, setState] = useState(EMPTY)
  const controllerRef = useRef(null)
  const lastRequest = useRef(null) // { query, page } for "Try again"

  // Cancel a running request when the component goes away.
  useEffect(() => () => controllerRef.current?.abort(), [])

  const load = async (query, page) => {
    controllerRef.current?.abort() // a new search replaces the old one
    const controller = new AbortController()
    controllerRef.current = controller
    lastRequest.current = { query, page }
    // Page 1 is a new search: forget the old results. Later pages are added to them.
    setState((prev) => ({ ...(page === 1 ? { ...EMPTY, query } : prev), status: 'loading' }))

    const params = new URLSearchParams({ query, page, per_page: PER_PAGE, lang })
    try {
      const res = await fetch(`${API}/search?${params}`, { signal: controller.signal })
      if (res.status === 429) {
        setState((prev) => ({ ...prev, status: 'limited', retryAfter: Number(res.headers.get('Retry-After')) || 10 }))
        return
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setState((prev) => ({
        status: 'ready',
        query,
        page,
        total: data.total,
        totalPages: data.total_pages,
        results: page === 1 ? data.results : [...prev.results, ...data.results],
        retryAfter: 0,
      }))
    } catch (error) {
      if (error.name === 'AbortError') return
      setState((prev) => ({ ...prev, status: 'error' }))
    }
  }

  return {
    ...state,
    hasMore: state.page < state.totalPages,
    search: (query) => load(query.trim(), 1),
    loadMore: () => load(state.query, state.page + 1),
    retry: () => lastRequest.current && load(lastRequest.current.query, lastRequest.current.page),
  }
}

export default usePhotoSearch
