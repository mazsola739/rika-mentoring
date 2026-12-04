import { useEffect, useState } from 'react'

// A "room" is a name two people type in. Their likes are kept in localStorage under that name, and the browser's `storage`
// event tells every OTHER tab of the same site when it changes: so two tabs share state live, with no server.
const key = (room) => `swipe-room:${room}`

const read = (room) => {
  try {
    return JSON.parse(localStorage.getItem(key(room))) ?? {}
  } catch {
    return {}
  }
}

// Each tab is one "person": a short random name, kept while the tab lives.
const whoAmI = () => {
  let who = sessionStorage.getItem('swipe-who')
  if (!who) {
    who = Math.random().toString(36).slice(2, 6)
    sessionStorage.setItem('swipe-who', who)
  }
  return who
}

export const useRoom = (room) => {
  const [votes, setVotes] = useState(() => (room ? read(room) : {}))
  const [who] = useState(whoAmI)

  useEffect(() => {
    if (!room) return
    setVotes(read(room))
    const onStorage = (event) => {
      if (event.key === key(room)) setVotes(read(room))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [room])

  const like = (id) => {
    if (!room) return
    const next = read(room)
    next[id] = [...new Set([...(next[id] ?? []), who])]
    localStorage.setItem(key(room), JSON.stringify(next))
    setVotes(next)
  }

  // A match: at least two different people liked it.
  const matches = room ? Object.keys(votes).filter((id) => votes[id].length >= 2) : []
  return { like, matches, people: new Set(Object.values(votes).flat()).size }
}
