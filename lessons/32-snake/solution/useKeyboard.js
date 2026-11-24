import { useEffect, useRef } from 'react'

// Listens to key presses on the whole window. The listener is added only once;
// it calls the newest handler through a ref, so the handler always sees fresh state.
const useKeyboard = (onKeyDown) => {
  const handlerRef = useRef(onKeyDown)
  useEffect(() => {
    handlerRef.current = onKeyDown
  })

  useEffect(() => {
    const listener = (event) => handlerRef.current(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}

export default useKeyboard
