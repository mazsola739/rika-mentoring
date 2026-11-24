import { useEffect, useRef } from 'react'

const TEXT_INPUT = /^(text|search|email|url|tel|password|number)$/

// Typing into a field must not start or stop the music.
const isTyping = (el) => el.isContentEditable || ['TEXTAREA', 'SELECT'].includes(el.tagName) || (el.tagName === 'INPUT' && TEXT_INPUT.test(el.type))

// Runs actions[key] for single keys pressed anywhere on the page, for example { x: play }.
// A ref holds the latest actions, so the listener is added only once.
export const useKeyboardShortcuts = (actions) => {
  const actionsRef = useRef(actions)
  useEffect(() => {
    actionsRef.current = actions
  })

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || isTyping(e.target)) return
      if (e.target.closest?.('dialog')) return // keys in a dialog (the login page) belong to it
      const action = actionsRef.current[e.key.toLowerCase()]
      if (action) {
        e.preventDefault()
        action()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
