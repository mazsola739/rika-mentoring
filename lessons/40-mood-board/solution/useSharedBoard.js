import { useEffect, useState } from 'react'
import { decodeBoard, readShareCode } from './share.js'

// A board that arrived in the address (…#board=…).
// Returns { status: 'none' | 'loading' | 'ready' | 'broken', board, clear }.
const useSharedBoard = () => {
  const [incoming, setIncoming] = useState({ status: 'none', board: null })

  useEffect(() => {
    let ignore = false
    const read = () => {
      const code = readShareCode(window.location.hash)
      if (!code) return setIncoming({ status: 'none', board: null })
      setIncoming({ status: 'loading', board: null })
      decodeBoard(code)
        .then((board) => !ignore && setIncoming({ status: 'ready', board }))
        .catch(() => !ignore && setIncoming({ status: 'broken', board: null }))
    }
    read()
    // Pasting another share link into the address bar of this page changes only the hash.
    window.addEventListener('hashchange', read)
    return () => {
      ignore = true
      window.removeEventListener('hashchange', read)
    }
  }, [])

  // Removes the board from the address, so a reload does not offer it again.
  const clear = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setIncoming({ status: 'none', board: null })
  }

  return { ...incoming, clear }
}

export default useSharedBoard
