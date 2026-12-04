import { useEffect, useRef } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import Avatar from './Avatar.jsx'

const Messages = ({ messages }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const list = useRef(null)

  // Keep the newest message in view.
  useEffect(() => {
    list.current.scrollTop = list.current.scrollHeight
  }, [messages.length])

  return (
    <div className="ct__messages" ref={list} aria-live="polite">
      {messages.length === 0 && <p className="ct__empty">{t.empty}</p>}
      {messages.map((message) => (
        <div key={message.id} className="ct__msg">
          <Avatar name={message.author} />
          <div className="ct__msg-body">
            <div className="ct__msg-meta">
              <span className="ct__author">{message.author}</span>
              <time className="ct__time" dateTime={new Date(message.time).toISOString()}>
                {new Date(message.time).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}
              </time>
            </div>
            <p className="ct__text">{message.text}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Messages
