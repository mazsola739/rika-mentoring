import { useEffect, useState } from 'react'

const read = (key, initial) => {
  try {
    const saved = localStorage.getItem(key)
    return saved === null ? initial : JSON.parse(saved)
  } catch {
    return initial // broken JSON or blocked storage
  }
}

// useState that is also saved in localStorage under `key`.
export const useLocalStorage = (key, initial) => {
  const [value, setValue] = useState(() => read(key, initial))

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // storage full or blocked: the value still works until the page is closed
    }
  }, [key, value])

  return [value, setValue]
}
