import { createContext, useContext } from 'react'
import { useDarkMode } from './useDarkMode.js'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, toggle] = useDarkMode()
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>
}

export function useTheme() {
  return useContext(ThemeContext)
}
