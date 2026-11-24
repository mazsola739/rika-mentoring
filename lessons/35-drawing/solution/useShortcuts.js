import { useEffect, useRef } from 'react'

const isTyping = (el) =>
  el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && ['text', 'search', 'email', 'number'].includes(el.type))

// Keyboard shortcuts: { 'mod+z': undo, b: pickBrush, … }. "mod" is Ctrl (Cmd on a Mac).
// The ref always holds the newest handlers, so the listener is attached only once.
const useShortcuts = (shortcuts) => {
  const ref = useRef(shortcuts)

  useEffect(() => {
    ref.current = shortcuts
  })

  useEffect(() => {
    const onKey = (event) => {
      if (isTyping(event.target)) return
      // AltGr is Ctrl + Alt: on many keyboards it types characters such as [ and ], so it is no "mod".
      const mod = (event.ctrlKey || event.metaKey) && !event.altKey
      const key = event.key.toLowerCase()
      const run = ref.current[mod ? `mod+${event.shiftKey ? 'shift+' : ''}${key}` : key]
      if (!run) return
      event.preventDefault()
      run()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

export default useShortcuts
