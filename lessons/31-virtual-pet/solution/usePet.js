import { useEffect, useReducer } from 'react'
import petReducer from './petReducer.js'
import { restore, savePet } from './petStorage.js'

// The pet's whole state lives in one reducer. This hook also lets time pass and saves every change.
const usePet = (speed) => {
  // Lazy initial state: the saved pet is loaded once, and the time spent away is replayed.
  const [state, dispatch] = useReducer(petReducer, undefined, () => restore(Date.now()))
  const hasPet = state.pet !== null

  // The clock: one tick per second while there is a pet. The cleanup stops the old timer
  // when the speed changes, when the pet is gone and when the component leaves the page.
  useEffect(() => {
    if (!hasPet) return
    const id = setInterval(() => dispatch({ type: 'tick', now: Date.now(), speed }), 1000)
    return () => clearInterval(id)
  }, [hasPet, speed])

  // Every change is saved together with its timestamp, so the next visit can work out the time away.
  useEffect(() => {
    savePet(state.pet)
  }, [state.pet])

  return [state, dispatch]
}

export default usePet
