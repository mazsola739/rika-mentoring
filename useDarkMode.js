import { useEffect, useState } from 'react'

const KEY = 'dark-mode-theme'
const QUERY = '(prefers-color-scheme: dark)'

// The saved choice wins; without one we follow the system setting.
function readTheme() {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia(QUERY).matches ? 'dark' : 'light'
}

export function useDarkMode() {
  const [theme, setTheme] = useState(readTheme)

  // While nothing is saved, follow the system when it changes.
  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const onChange = (event) => {
      if (!localStorage.getItem(KEY)) setTheme(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(KEY, next)
    setTheme(next)
  }

  return [theme, toggle]
}
