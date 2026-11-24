import { useEffect, useState } from 'react'

// The browser storage to use: localStorage keeps a value for every tab and visit,
// sessionStorage only for this one tab (until it is closed).
const storageOf = (session) => (session ? sessionStorage : localStorage)

const read = (key, fallback, session, isValid) => {
  try {
    const raw = storageOf(session).getItem(key)
    if (raw !== null) {
      const value = JSON.parse(raw)
      if (isValid(value)) return value
    }
  } catch {
    // unreadable or blocked storage: start from the fallback
  }
  return typeof fallback === 'function' ? fallback() : fallback
}

// useState that also lives in the browser's storage, so it survives a reload.
// `isValid` protects the app from old or hand-edited data.
export const useStoredState = (key, initialValue, { session = false, isValid = () => true } = {}) => {
  const [value, setValue] = useState(() => read(key, initialValue, session, isValid))

  useEffect(() => {
    try {
      storageOf(session).setItem(key, JSON.stringify(value))
    } catch {
      // storage full or blocked: the value still works for this visit
    }
  }, [key, value, session])

  return [value, setValue]
}
