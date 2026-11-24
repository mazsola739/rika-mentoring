import { useEffect, useRef } from 'react'

// Calls onArrow('left' | 'right') for the ← and → keys anywhere on the page,
// except while the user types in a form field (there the arrows move the cursor).
// The listener is added only once; a ref always holds the newest callback.
const useArrowKeys = (onArrow) => {
  const callback = useRef(onArrow)
  useEffect(() => {
    callback.current = onArrow
  })

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.target.closest?.('input, select, textarea, [contenteditable="true"]')) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        callback.current(event.key === 'ArrowRight' ? 'right' : 'left')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}

export default useArrowKeys
