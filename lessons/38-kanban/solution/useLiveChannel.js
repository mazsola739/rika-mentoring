import { useCallback, useEffect, useRef, useState } from 'react'
import { createChannel } from '@shared/mock-api/index.js'
import { createId } from './kanbanReducer.js'

// Real time between the open tabs of this page. createChannel wraps a BroadcastChannel: it plays the part
// a WebSocket connection to the board's server would play in a real app (the messages would be the same).
//   hello   a new tab says hello; the open tabs answer with "here"
//   here    "I am open too"
//   leave   a tab is closing
//   action  a change made in another tab: run it through our reducer too
//   reload  the boards were reset in another tab: load them again from the server
const useLiveChannel = ({ onAction, onReload }) => {
  const [tabId] = useState(createId) // this tab's id
  const [others, setOthers] = useState([]) // ids of the other open tabs
  const channelRef = useRef(null)
  const handlers = useRef({ onAction, onReload })

  // The newest callbacks, without opening a new channel on every render.
  useEffect(() => {
    handlers.current = { onAction, onReload }
  })

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return // very old browser: the board works in this tab only
    const meet = (id) => setOthers((list) => (list.includes(id) ? list : [...list, id]))

    const channel = createChannel('kanban', (message) => {
      if (message.from === tabId) return
      switch (message.type) {
        case 'hello':
          meet(message.from)
          channel.send({ type: 'here', from: tabId })
          break
        case 'here':
          meet(message.from)
          break
        case 'leave':
          setOthers((list) => list.filter((id) => id !== message.from))
          break
        case 'action':
          handlers.current.onAction(message.action)
          break
        case 'reload':
          handlers.current.onReload()
          break
        default:
      }
    })
    channelRef.current = channel
    channel.send({ type: 'hello', from: tabId })

    // Say goodbye when the tab closes, and in the cleanup (StrictMode runs effects twice in development).
    const leave = () => channel.send({ type: 'leave', from: tabId })
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      leave()
      channel.close()
      channelRef.current = null
    }
  }, [tabId])

  const send = useCallback((message) => channelRef.current?.send({ ...message, from: tabId }), [tabId])

  return { others: others.length, send }
}

export default useLiveChannel
