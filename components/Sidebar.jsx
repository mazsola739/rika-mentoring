import { useLang, useText } from '@shared/i18n.js'
import { NOTES } from '../notes.js'
import { TEXT } from '../text.js'

const Sidebar = ({ state, onNew, onSelect, onDelete }) => {
  const t = useText(TEXT)
  const lang = useLang()

  return (
    <aside className="ai__side">
      <button type="button" className="ai__button" onClick={onNew}>
        + {t.newChat}
      </button>
      <ul className="ai__chats">
        {state.chats.map((chat) => (
          <li key={chat.id} className="ai__chat-row">
            <button type="button" className="ai__chat-pick" aria-current={chat.id === state.current} onClick={() => onSelect(chat.id)}>
              {chat.title || t.untitled}
            </button>
            <button type="button" className="ai__icon" aria-label={`${t.deleteChat}: ${chat.title || t.untitled}`} onClick={() => onDelete(chat.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
      <p className="ai__muted">
        <strong>{t.notesTitle}</strong> {t.notesHint}
      </p>
      <ul className="ai__notes">
        {NOTES.map((note) => (
          <li key={note.id}>{note.title[lang]}</li>
        ))}
      </ul>
    </aside>
  )
}

export default Sidebar
