import { useEffect, useState } from 'react'

const read = (key, initialValue, isValid) => {
  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) {
      const value = JSON.parse(raw)
      if (isValid(value)) return value
    }
  } catch {
    // unreadable or blocked storage: start from the initial value
  }
  return typeof initialValue === 'function' ? initialValue() : initialValue
}

// Works like useState, but the value survives a page reload.
// `isValid` protects the app from old or hand-edited data in storage.
// The third value, `saveFailed`, is true when the browser refused to store the value:
// uploaded pictures can fill the few megabytes localStorage has.
const useLocalStorage = (key, initialValue, isValid = () => true) => {
  const [value, setValue] = useState(() => read(key, initialValue, isValid))
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }, [key, value])

  return [value, setValue, saveFailed]
}

export default useLocalStorage
