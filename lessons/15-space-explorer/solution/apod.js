import { useEffect, useState } from 'react'
import { fakeFetch } from '@shared/fake-server/fakeApi.js'

const cache = new Map() // date -> answer, kept while the page is open

// The picture of one day. A day that was loaded once is never asked for again.
export async function getApod(date) {
  if (cache.has(date)) return cache.get(date)
  const res = await fakeFetch(`/api/apod?date=${date}`)
  const body = await res.json()
  if (!res.ok) throw new Error(body.message)
  cache.set(date, body)
  return body
}

export function useApod(date) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    setState({ data: cache.get(date) ?? null, loading: !cache.has(date), error: null })
    getApod(date)
      .then((data) => !ignore && setState({ data, loading: false, error: null }))
      .catch((error) => !ignore && setState({ data: null, loading: false, error: error.message }))
    return () => {
      ignore = true
    }
  }, [date, attempt])

  return { ...state, reload: () => setAttempt((n) => n + 1) }
}
