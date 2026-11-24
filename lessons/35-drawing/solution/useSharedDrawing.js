import { useEffect, useReducer, useRef, useState } from 'react'
import { createChannel } from '@shared/mock-api/index.js'
import drawingReducer, { createDrawing, newId } from './drawingReducer.js'

const withoutDraft = (drafts, test) => Object.fromEntries(Object.entries(drafts).filter(([, entry]) => !test(entry)))

// One drawing, shared in real time by every tab of this browser that has the page open.
// createChannel wraps a BroadcastChannel: it plays the part a WebSocket connection to a drawing
// server would play in a real app, and the messages would be the same.
//   hello / welcome  a new tab says hello, the open tabs answer with the whole drawing
//   change           an action of the drawing reducer (add, remove, addLayer, …)
//   draft / dropDraft a stroke or shape that someone is drawing right now
//   leave            a tab is closing
const useSharedDrawing = () => {
  const [me] = useState(newId) // this tab's id
  const [drawing, dispatch] = useReducer(drawingReducer, undefined, createDrawing)
  const [peers, setPeers] = useState([]) // ids of the other open tabs
  const [drafts, setDrafts] = useState({}) // others' strokes in progress: entry id → entry
  const channelRef = useRef(null)
  const drawingRef = useRef(drawing) // the newest drawing, for answering a new tab
  const supported = typeof BroadcastChannel !== 'undefined'

  useEffect(() => {
    drawingRef.current = drawing
  }, [drawing])

  useEffect(() => {
    if (!supported) return
    let welcomed = false
    const meet = (id) => setPeers((list) => (list.includes(id) ? list : [...list, id]))

    const channel = createChannel('drawing', (message) => {
      if (message.from === me) return
      switch (message.type) {
        case 'hello':
          meet(message.from)
          channel.send({ type: 'welcome', from: me, to: message.from, drawing: drawingRef.current })
          break
        case 'welcome':
          if (message.to !== me) break
          meet(message.from)
          // Every open tab has the same drawing, so the first answer is enough.
          if (!welcomed) dispatch({ type: 'load', drawing: message.drawing })
          welcomed = true
          break
        case 'change':
          dispatch(message.action)
          // A finished stroke replaces its draft.
          if (message.action.type === 'add') setDrafts((map) => withoutDraft(map, (entry) => entry.id === message.action.entry.id))
          break
        case 'draft':
          setDrafts((map) => ({ ...map, [message.entry.id]: message.entry }))
          break
        case 'dropDraft':
          setDrafts((map) => withoutDraft(map, (entry) => entry.id === message.id))
          break
        case 'leave':
          setPeers((list) => list.filter((id) => id !== message.from))
          setDrafts((map) => withoutDraft(map, (entry) => entry.by === message.from))
          break
        default:
      }
    })
    channelRef.current = channel
    channel.send({ type: 'hello', from: me })

    // Say goodbye when the tab closes, and in the cleanup (StrictMode runs effects twice in development).
    const leave = () => channel.send({ type: 'leave', from: me })
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      leave()
      channel.close()
      channelRef.current = null
    }
  }, [me, supported])

  // A change runs through the reducer here and, with the same action, in every other tab.
  const apply = (action) => {
    dispatch(action)
    channelRef.current?.send({ type: 'change', from: me, action })
  }

  // Drafts are not part of the drawing: they only let the others watch a stroke grow.
  const shareDraft = (entry) => channelRef.current?.send({ type: 'draft', from: me, entry })
  const dropDraft = (id) => channelRef.current?.send({ type: 'dropDraft', from: me, id })

  return { me, drawing, apply, drafts, shareDraft, dropDraft, peers, supported }
}

export default useSharedDrawing
