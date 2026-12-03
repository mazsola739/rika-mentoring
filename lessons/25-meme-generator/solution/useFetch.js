import { useEffect, useState } from 'react'
import { fakeFetch } from '@shared/fake-server/fakeApi.js'

// Loads JSON from `url` and says whether it is still loading or failed.
// Pass null as the url to load nothing. `reload()` asks again.
export function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: url !== null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (url === null) {
      setState({ data: null, loading: false, error: null })
      return
    }
    let ignore = false // set when the url changed before the answer came back
    setState((old) => ({ ...old, loading: true, error: null }))
    fakeFetch(url)
      .then(async (res) => {
        const body = await res.json()
        if (!res.ok) throw new Error(body.message)
        return body
      })
      .then((data) => {
        if (!ignore) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, loading: false, error: error.message })
      })
    return () => {
      ignore = true
    }
  }, [url, attempt])

  return { ...state, reload: () => setAttempt((n) => n + 1) }
}
