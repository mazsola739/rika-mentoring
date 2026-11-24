import { useEffect, useState } from 'react'

// The lesson's own TV API. Mock Service Worker answers it in the browser (see mocks/handlers.js);
// VITE_TV_API in a .env file could point the app to another server.
const API = import.meta.env.VITE_TV_API ?? '/api/tv'

// The API sends summaries as a little HTML (<p>, <b>). DOMParser turns it into plain text without running anything.
const toPlainText = (html) => (html ? new DOMParser().parseFromString(html, 'text/html').body.textContent.trim() : '')

// Keep only what a card needs, in our own shape.
const toShow = (raw) => ({
  id: raw.id,
  name: raw.name,
  year: raw.premiered ? raw.premiered.slice(0, 4) : '',
  genres: raw.genres,
  rating: raw.rating.average,
  image: raw.image.original, // the big poster for the card
  thumb: raw.image.medium, // the small one for lists
  summary: toPlainText(raw.summary), // the API only has English summaries
})

// Loads the first page of shows (40 of them). "Try again" counts `attempt` up, so the effect runs again.
// The AbortController cancels the request if the component unmounts (StrictMode does that once in development).
const useShows = () => {
  const [shows, setShows] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const load = async () => {
      try {
        const response = await fetch(`${API}/shows?page=1`, { signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const data = await response.json()
        // A show still in development has no poster yet: it does not get a card.
        setShows(data.filter((raw) => raw.image).map(toShow))
        setStatus('ready')
      } catch (error) {
        if (error.name !== 'AbortError') setStatus('error')
      }
    }

    load()
    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }

  return { shows, status, retry }
}

export default useShows
