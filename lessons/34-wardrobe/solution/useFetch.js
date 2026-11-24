import { useEffect, useState } from 'react'

// Loads JSON from `url` and remembers how the request is going:
// status is 'idle' (no url), 'loading', 'success' or 'error'. A new url, or retry(), starts a new
// request; the previous one is cancelled with an AbortController, so an old, slow answer can
// never overwrite a newer one.
const useFetch = (url) => {
  const [state, setState] = useState({ status: url ? 'loading' : 'idle', data: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!url) {
      setState({ status: 'idle', data: null, error: null })
      return
    }
    const controller = new AbortController()
    setState({ status: 'loading', data: null, error: null })

    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json().catch(() => null)
        if (!response.ok) {
          // fetch only fails on network problems; an HTTP error status has to be turned into an error by hand.
          const error = new Error(body?.message ?? response.statusText)
          error.status = response.status
          throw error
        }
        return body
      })
      .then((data) => setState({ status: 'success', data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', data: null, error })
      })

    return () => controller.abort()
  }, [url, attempt])

  const retry = () => setAttempt((n) => n + 1)
  return { ...state, retry }
}

export default useFetch
