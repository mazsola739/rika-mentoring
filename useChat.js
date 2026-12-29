import { useEffect, useReducer, useRef, useState } from 'react'
import { BOTS, botReply, createChannel } from './fakeApi.js'
import { chatReducer, initChat } from './chatReducer.js'
import { saveMessages } from './store.js'

const ONLINE_FOR = 10_000 // a tab is online if we heard from it in the last 10 seconds
const TYPING_FOR = 3_000

// Everything "real-time" in one place: the line between tabs, the messages, who is online, who is typing, and the bots.
export const useChat = (me, lang) => {
  const [state, dispatch] = useReducer(chatReducer, me, initChat)
  const [seen, setSeen] = useState({}) // name -> when we last heard from that tab
  const [typing, setTyping] = useState({}) // `name>channel` -> when they last typed
  const [now, setNow] = useState(() => Date.now())
  const emit = useRef(() => {})
  const timers = useRef([])
  const lastTyping = useRef(0)

  useEffect(() => {
    const line = createChannel('rika-chat')

    // Every event, from another tab or from this one, ends up here.
    const handle = (event) => {
      if (event.type === 'message') {
        const { channel, author } = event.message
        dispatch({ type: 'receive', message: event.message })
        setTyping((old) => ({ ...old, [`${author}>${channel}`]: 0 })) // a message ends "typing"
      } else if (event.type === 'typing') {
        setTyping((old) => ({ ...old, [`${event.author}>${event.channel}`]: Date.now() }))
      } else if (event.type === 'presence') {
        setSeen((old) => ({ ...old, [event.author]: event.online ? Date.now() : 0 }))
      }
    }

    // The line never echoes to the tab that sent: so we handle the event here, and send it to the others.
    emit.current = (event) => {
      handle(event)
      line.send(event)
    }

    const unsubscribe = line.subscribe(handle)
    const beat = () => line.send({ type: 'presence', author: me, online: true })
    const bye = () => line.send({ type: 'presence', author: me, online: false })
    beat()
    const heartbeat = setInterval(beat, 4000)
    const tick = setInterval(() => setNow(Date.now()), 1500)
    window.addEventListener('pagehide', bye)

    return () => {
      timers.current.forEach(clearTimeout)
      clearInterval(heartbeat)
      clearInterval(tick)
      window.removeEventListener('pagehide', bye)
      bye()
      unsubscribe()
      line.close()
    }
  }, [me])

  useEffect(() => {
    saveMessages(state.messages)
  }, [state.messages])

  const later = (ms, action) => timers.current.push(setTimeout(action, ms))

  const send = (text) => {
    const channel = state.current
    emit.current({ type: 'message', message: { id: crypto.randomUUID(), channel, author: me, text, time: Date.now() } })
    const reply = botReply(channel, text, lang)
    if (!reply) return
    const author = reply.bot.name
    later(500, () => emit.current({ type: 'typing', channel, author }))
    later(reply.delay, () => emit.current({ type: 'message', message: { id: crypto.randomUUID(), channel, author, text: reply.text, time: Date.now() } }))
  }

  // Tells the others "I am typing", at most once every 1.5 seconds.
  const notifyTyping = () => {
    if (Date.now() - lastTyping.current < 1500) return
    lastTyping.current = Date.now()
    emit.current({ type: 'typing', channel: state.current, author: me })
  }

  const people = [...BOTS.map((bot) => bot.name), ...Object.keys(seen).filter((name) => name !== me && now - seen[name] < ONLINE_FOR)]
  const typers = Object.keys(typing)
    .filter((key) => now - typing[key] < TYPING_FOR)
    .map((key) => key.split('>'))
    .filter(([name, channel]) => channel === state.current && name !== me)
    .map(([name]) => name)

  return { state, people, typers, send, notifyTyping, select: (id) => dispatch({ type: 'select', id }) }
}
