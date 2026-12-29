import { useEffect } from 'react'

// Sets the browser tab's title while the component is on the screen, then puts the old one back.
export function usePageTitle(title) {
  useEffect(() => {
    if (!title) return
    const before = document.title
    document.title = title
    return () => {
      document.title = before
    }
  }, [title])
}
