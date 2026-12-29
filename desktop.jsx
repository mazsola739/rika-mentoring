import { createContext, useContext, useEffect, useReducer } from 'react'
import { activeId, initialState, windowsReducer } from './windowsReducer.js'

const KEY = 'retro-os-windows'
const DesktopContext = createContext(null)

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && Array.isArray(saved.windows)) return saved
  } catch {
    // damaged data: start with an empty desktop
  }
  return initialState
}

// Holds the windows for the whole desktop. Any component can open, move or close a window with `dispatch`.
export const DesktopProvider = ({ children }) => {
  const [state, dispatch] = useReducer(windowsReducer, null, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  return <DesktopContext.Provider value={{ state, dispatch, active: activeId(state) }}>{children}</DesktopContext.Provider>
}

export const useDesktop = () => useContext(DesktopContext)
