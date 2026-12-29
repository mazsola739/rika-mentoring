import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import Markdown from './Markdown.jsx'

const Message = ({ message, streaming, canRegenerate, onRegenerate }) => {
  const t = useText(TEXT)

  if (message.role === 'user') {
    return (
      <div className="ai__message ai__message--user" aria-label={t.you}>
        {message.text}
      </div>
    )
  }

  return (
    <div className="ai__message ai__message--assistant" aria-label={t.assistant}>
      {message.text === '' && streaming ? (
        <span className="ai__dots" role="status" aria-label={t.thinking}>
          <span />
          <span />
          <span />
        </span>
      ) : (
        <Markdown text={message.text} />
      )}
      {canRegenerate && (
        <div className="ai__tools">
          <button type="button" className="ai__link" onClick={onRegenerate}>
            ↻ {t.regenerate}
          </button>
        </div>
      )}
    </div>
  )
}

export default Message
