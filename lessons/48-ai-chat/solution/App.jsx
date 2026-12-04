import { useEffect, useReducer, useRef, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import './app.css'
import { makeAnswer } from './answers.js'
import { chatReducer, newChat } from './chatReducer.js'
import Chat from './components/Chat.jsx'
import Sidebar from './components/Sidebar.jsx'
import { NOTES } from './notes.js'
import { sleep, streamWords } from './stream.js'
import { TEXT } from './text.js'

const KEY = 'ai-chat-state'

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.chats?.length) return saved
  } catch {
    // damaged data: start fresh
  }
  const first = newChat(crypto.randomUUID())
  return { current: first.id, chats: [first] }
}

const App = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const [state, dispatch] = useReducer(chatReducer, null, load)
  const [streamingId, setStreamingId] = useState(null) // the id of the answer that is arriving, or null
  const controller = useRef(null)
  const chat = state.chats.find((item) => item.id === state.current)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  // Leaving the page stops the stream.
  useEffect(() => () => controller.current?.abort(), [])

  // Streams one answer into the message `assistantId` of a chat, word by word.
  const run = async (chatId, assistantId, question) => {
    const mine = new AbortController()
    controller.current = mine
    setStreamingId(assistantId)
    try {
      await sleep(600) // the "thinking" pause
      const notes = NOTES.map((note) => ({ title: note.title[lang], text: note.text[lang] }))
      for await (const piece of streamWords(makeAnswer(question, lang, notes), { signal: mine.signal })) {
        dispatch({ type: 'append', chatId, id: assistantId, text: piece })
      }
    } finally {
      if (controller.current === mine) setStreamingId(null)
    }
  }

  const send = (text) => {
    const assistantId = crypto.randomUUID()
    dispatch({ type: 'send', chatId: chat.id, userId: crypto.randomUUID(), assistantId, text })
    run(chat.id, assistantId, text)
  }

  const regenerate = () => {
    const [question, answer] = chat.messages.slice(-2)
    dispatch({ type: 'reset', chatId: chat.id, id: answer.id })
    run(chat.id, answer.id, question.text)
  }

  return (
    <main className="ai">
      <h1 className="ai__title">{t.title}</h1>
      <p className="ai__notice">{t.notice}</p>
      <div className="ai__layout">
        <Sidebar state={state} onNew={() => dispatch({ type: 'new', id: crypto.randomUUID() })} onSelect={(id) => dispatch({ type: 'select', id })} onDelete={(id) => dispatch({ type: 'delete', id, freshId: crypto.randomUUID() })} />
        <Chat key={chat.id} chat={chat} streamingId={streamingId} onSend={send} onStop={() => controller.current?.abort()} onRegenerate={regenerate} />
      </div>
    </main>
  )
}

export default App
