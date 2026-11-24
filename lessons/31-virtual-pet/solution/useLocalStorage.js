import { useEffect, useState } from 'react'

// useState that survives a page reload (used for the settings: speed, notifications).
const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw)
    } catch {
      // broken JSON or blocked storage: fall back to the initial value
    }
    return initialValue
  })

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
