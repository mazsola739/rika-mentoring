import { useEffect, useReducer } from 'react'
import { todayISO } from './dates.js'
import { bookDueRecurring } from './recurring.js'
import { createSampleState } from './sampleData.js'
import { createEmptyState, walletReducer } from './walletReducer.js'

const STORAGE_KEY = 'rika:piggy-bank:state'

// The saved state, or the sample wallets the very first time.
const loadState = (today) => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    // Missing fields (from an older save) get their empty defaults.
    if (saved && Array.isArray(saved.wallets) && saved.wallets.length > 0) return { ...createEmptyState(), ...saved }
  } catch {
    // broken JSON or blocked storage: start with the sample
  }
  return createSampleState(today)
}

// The whole wallet lives in one reducer. The hook loads it once (the lazy initializer of
// useReducer runs only on the first render), books the recurring items that fell due while
// the app was closed, and saves every new state.
const useWallet = () => {
  const [state, dispatch] = useReducer(walletReducer, undefined, () => {
    const today = todayISO()
    return bookDueRecurring(loadState(today), today)
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full or blocked: keep working in memory
    }
  }, [state])

  return [state, dispatch]
}

export default useWallet
