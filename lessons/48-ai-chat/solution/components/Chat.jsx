import { useEffect, useRef } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import Composer from './Composer.jsx'
import Message from './Message.jsx'

const Chat = ({ chat, streamingId, onSend, onStop, onRegenerate }) => {
  const t = useText(TEXT)
  const list = useRef(null)
  const last = chat.messages.at(-1)

  // Keep the newest words in view while the answer grows.
  useEffect(() => {
    const element = list.current
    element.scrollTop = element.scrollHeight
  }, [chat.messages])

  return (
    <div className="ai__panel">
      <div className="ai__messages" ref={list} aria-live="polite">
        {chat.messages.length === 0 && <p className="ai__empty">{t.empty}</p>}
        {chat.messages.map((message) => (
          <Message key={message.id} message={message} streaming={message.id === streamingId} canRegenerate={!streamingId && message === last && message.role === 'assistant'} onRegenerate={onRegenerate} />
        ))}
      </div>
      <Composer streaming={Boolean(streamingId)} onSend={onSend} onStop={onStop} />
    </div>
  )
}

export default Chat
