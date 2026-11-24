import { useEffect, useState } from 'react'

// Works like useState, but the value is kept in sessionStorage: it survives a reload of the tab,
// and every tab has its own copy. In this app every tab is one person, so localStorage
// (one copy for all the tabs) would mix up the two people of a room.
// `isValid` protects the app from old or hand-edited data.
const useSessionStorage = (key, initialValue, isValid = () => true) => {
  const [value, setValue] = useState(() => {
    try {
      const saved = sessionStorage.getItem(key)
      if (saved !== null) {
        const parsed = JSON.parse(saved)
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
      sessionStorage.setItem(key, JSON.stringify(value))
    } catch {
      // storage full or blocked: the app keeps working in memory
    }
  }, [key, value])

  return [value, setValue]
}

export default useSessionStorage
