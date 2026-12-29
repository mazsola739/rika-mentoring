import { useEffect, useRef } from 'react'

// Calls `onVisible` whenever the element that gets the returned ref scrolls into view (or near it).
export const useSentinel = (onVisible, enabled) => {
  const ref = useRef(null)

  useEffect(() => {
    if (!enabled || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onVisible(), { rootMargin: '200px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [enabled, onVisible])

  return ref
}
