import { useText } from '@shared/i18n.js'
import { CHANNELS, dmId } from '../fakeApi.js'
import { TEXT } from '../text.js'
import Avatar from './Avatar.jsx'

// A button that selects a room, with an optional red number for unread messages.
const Pick = ({ id, current, unread, onSelect, children }) => {
  const t = useText(TEXT)
  return (
    <button type="button" className="ct__pick" aria-current={id === current} onClick={() => onSelect(id)}>
      {children}
      {unread > 0 && (
        <span className="ct__badge" aria-label={`${unread} ${t.unread}`}>
          {unread}
        </span>
      )}
    </button>
  )
}

const Sidebar = ({ me, current, unread, people, onSelect, onLeave }) => {
  const t = useText(TEXT)
  const others = people.filter((name) => name !== me)

  return (
    <nav className="ct__side">
      <div className="ct__me">
        <Avatar name={me} small />
        <span className="ct__pick-name">{me}</span>
        <button type="button" className="ct__pick ct__leave" onClick={onLeave}>
          {t.leave}
        </button>
      </div>
      <h2 className="ct__heading">{t.channels}</h2>
      <ul className="ct__list">
        {CHANNELS.map((id) => (
          <li key={id}>
            <Pick id={id} current={current} unread={unread[id]} onSelect={onSelect}>
              <span className="ct__pick-name"># {id}</span>
            </Pick>
          </li>
        ))}
      </ul>
      <h2 className="ct__heading">{t.people}</h2>
      <ul className="ct__list">
        {others.length === 0 && <li className="ct__heading">{t.nobody}</li>}
        {others.map((name) => {
          const id = dmId(me, name)
          return (
            <li key={name}>
              <Pick id={id} current={current} unread={unread[id]} onSelect={onSelect}>
                <span className="ct__dot" role="img" aria-label={t.online} />
                <span className="ct__pick-name">{name}</span>
              </Pick>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default Sidebar
