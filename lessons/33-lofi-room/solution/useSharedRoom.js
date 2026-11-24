import { useEffect, useRef, useState } from 'react'
import { createChannel } from '@shared/mock-api/index.js'

const HEARTBEAT_MS = 4000 // "I am still here" every 4 seconds
const GONE_AFTER_MS = 11000 // no news for 11 seconds = the tab was closed
const MY_ID = Math.random().toString(36).slice(2, 10) // one id per open tab

const without = (map, key) => {
  if (!(key in map)) return map
  const next = { ...map }
  delete next[key]
  return next
}

// Returns the same object when nobody left, so React can skip the re-render.
const prune = (map, since) => {
  const entries = Object.entries(map)
  const kept = entries.filter(([, person]) => person.seenAt >= since)
  return kept.length === entries.length ? map : Object.fromEntries(kept)
}

// A study room shared by every open tab of this browser. The channel (BroadcastChannel) plays the
// part a WebSocket connection to a real server would play: each tab tells the others its name and
// its timer, and "focus together" starts the same focus block everywhere.
// `me` is { name, mode, running, endsAt, left }; onFocusTogether(endsAt, name) runs when a friend starts one.
export const useSharedRoom = (me, onFocusTogether) => {
  const supported = typeof BroadcastChannel !== 'undefined'
  const [people, setPeople] = useState({}) // id → { id, name, mode, running, endsAt, left, seenAt }
  const channelRef = useRef(null)

  // The channel's listener is created once, so it reads the latest values through a ref.
  const latestRef = useRef({ me, onFocusTogether })
  useEffect(() => {
    latestRef.current = { me, onFocusTogether }
  })

  // Join: listen to the others, say hello, then keep sending a heartbeat.
  // The cleanup says goodbye and closes the channel (StrictMode runs it once in development too).
  useEffect(() => {
    if (!supported) return
    const card = () => ({ id: MY_ID, ...latestRef.current.me })
    const seen = (person) => setPeople((list) => ({ ...list, [person.id]: { ...person, seenAt: Date.now() } }))

    const channel = createChannel('lofi-room', (message) => {
      switch (message?.type) {
        case 'hello':
          // A new tab joined: answer at once, so it does not wait for our next heartbeat.
          seen(message.person)
          channel.send({ type: 'presence', person: card() })
          break
        case 'presence':
          seen(message.person)
          break
        case 'leave':
          setPeople((list) => without(list, message.id))
          break
        case 'focus-together':
          seen(message.person)
          latestRef.current.onFocusTogether?.(message.endsAt, message.person.name)
          break
        default:
      }
    })
    channelRef.current = channel

    channel.send({ type: 'hello', person: card() })
    const heartbeat = setInterval(() => channel.send({ type: 'presence', person: card() }), HEARTBEAT_MS)
    const leave = () => channel.send({ type: 'leave', id: MY_ID })
    window.addEventListener('pagehide', leave)

    return () => {
      clearInterval(heartbeat)
      window.removeEventListener('pagehide', leave)
      leave()
      channel.close()
      channelRef.current = null
    }
  }, [supported])

  // Every change of my name or timer goes out at once, not only with the next heartbeat.
  const { name, mode, running, endsAt, left } = me
  useEffect(() => {
    channelRef.current?.send({ type: 'presence', person: { id: MY_ID, name, mode, running, endsAt, left } })
  }, [name, mode, running, endsAt, left])

  // Forget tabs that stopped sending heartbeats (closed without saying goodbye).
  useEffect(() => {
    const id = setInterval(() => setPeople((list) => prune(list, Date.now() - GONE_AFTER_MS)), 1000)
    return () => clearInterval(id)
  }, [])

  return {
    supported,
    friends: Object.values(people),
    // Start a focus block in every tab of the room; it ends at the same moment everywhere.
    focusTogether: (endsAt) => channelRef.current?.send({ type: 'focus-together', endsAt, person: { id: MY_ID, ...me } }),
  }
}
