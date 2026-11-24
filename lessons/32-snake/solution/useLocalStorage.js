import { useEffect, useState } from 'react'

// Works like useState, but the value survives a page reload.
// `isValid` protects the app from old or hand-edited data in storage.
const useLocalStorage = (key, initialValue, isValid = () => true) => {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) {
        const parsed = JSON.parse(raw)
        if (isValid(parsed)) return parsed
      }
    } catch {
      // unreadable or blocked storage: start from the initial value
    }
    return initialValue
  })

  // Save after every change.
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // storage full or blocked: the value still works for this visit
    }
  }, [key, value])

  return [value, setValue]
}

export default useLocalStorage
