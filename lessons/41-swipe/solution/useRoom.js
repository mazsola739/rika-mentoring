import { useEffect, useRef, useState } from 'react'
import { createChannel } from '@shared/mock-api/index.js'

// Every open tab gets its own id, so the tabs can tell each other apart.
const TAB_ID = Math.random().toString(36).slice(2, 10)

// A room for two people: this tab and one other tab of the browser that joined with the same room code.
// createChannel (a BroadcastChannel between the tabs) stands in for the WebSocket connection a real app
// would open to its server; the messages would be the same:
//   hello   "I joined, here are my yeses"      the partner answers with "update"
//   update  "my yeses changed" (the whole list)
//   full    "this room already has two people" (sent to a third tab only)
//   leave   "I left the room"
// room: { code, name } or null · yesIds: my yeses · onMatch(showId, partnerName) · onFull()
const useRoom = ({ room, yesIds, onMatch, onFull }) => {
  const supported = typeof BroadcastChannel !== 'undefined'
  const [partner, setPartner] = useState(null) // { id, name, yes: [show ids] }
  const channelRef = useRef(null)
  const partnerRef = useRef(null) // the same partner, for the channel's listener

  // The listener is created once per room, so it reads the newest props through a ref.
  const latest = useRef({ yesIds, onMatch, onFull })
  useEffect(() => {
    latest.current = { yesIds, onMatch, onFull }
  })

  const code = room?.code
  const name = room?.name

  useEffect(() => {
    if (!code || !supported) return
    const me = () => ({ id: TAB_ID, name, yes: latest.current.yesIds })

    // The partner's newest yeses arrived. A show that is new in their list and that I said yes to is a match.
    const meet = (person) => {
      const before = partnerRef.current?.id === person.id ? partnerRef.current.yes : []
      partnerRef.current = person
      setPartner(person)
      const fresh = person.yes.filter((id) => !before.includes(id) && latest.current.yesIds.includes(id))
      if (fresh.length > 0) latest.current.onMatch(fresh.at(-1), person.name)
    }

    const channel = createChannel(`swipe-room-${code}`, ({ type, from, to }) => {
      if (from.id === TAB_ID || (to && to !== TAB_ID)) return // my own message, or one for another tab
      const someoneElse = partnerRef.current !== null && partnerRef.current.id !== from.id

      switch (type) {
        case 'hello':
          if (someoneElse) {
            channel.send({ type: 'full', from: me(), to: from.id })
          } else {
            meet(from)
            channel.send({ type: 'update', from: me(), to: from.id })
          }
          break
        case 'update':
          if (!someoneElse) meet(from)
          break
        case 'leave':
          if (partnerRef.current?.id === from.id) {
            partnerRef.current = null
            setPartner(null)
          }
          break
        case 'full':
          latest.current.onFull()
          break
        default:
      }
    })
    channelRef.current = channel
    channel.send({ type: 'hello', from: me() })

    // Say goodbye when the tab closes, and when the room changes (the cleanup).
    const leave = () => channel.send({ type: 'leave', from: me() })
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      leave()
      channel.close()
      channelRef.current = null
      partnerRef.current = null
      setPartner(null)
    }
  }, [code, name, supported])

  // Every change of my yeses goes to the partner at once.
  useEffect(() => {
    channelRef.current?.send({ type: 'update', from: { id: TAB_ID, name, yes: yesIds } })
  }, [yesIds, name])

  return { supported, partner }
}

export default useRoom
