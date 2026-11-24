import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { PEACOCK_COLORS } from '@shared/ui/palette.js'
import { TEXT } from './text.js'
import { DURATIONS } from './useFocusTimer.js'
import { formatClock } from './clock.js'
import Icon from './Icon.jsx'

// What a timer is doing, from the numbers a tab shares: { key, ms }.
const statusOf = ({ mode, running, endsAt, left }, now) => {
  if (running) return { key: mode, ms: Math.min(DURATIONS[mode], Math.max(0, endsAt - now)) }
  if (left < DURATIONS[mode]) return { key: 'paused', ms: left }
  return { key: 'ready' }
}

// Every friend gets one of the bright palette colors, always the same one for the same tab.
const colorOf = (id) => PEACOCK_COLORS[1 + ([...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 6)]

const Person = ({ name, status, color, you }) => {
  const t = useText(TEXT)
  const shownName = name.trim() || t.guest
  const label = t.status[status.key]

  return (
    <li className="lr-person">
      <span className="lr-avatar" style={{ '--avatar': color }} aria-hidden="true">
        {shownName[0].toUpperCase()}
      </span>
      <span className="lr-person__text">
        <strong>
          {shownName}
          {you && <span className="lr-person__you"> ({t.you})</span>}
        </strong>
        <span className={`lr-person__status is-${status.key}`}>
          {status.key === 'ready' ? label : t.statusLine(label, formatClock(status.ms))}
        </span>
      </span>
    </li>
  )
}

const SharedRoom = ({ supported, name, onName, timer, friends, notice, onFocusTogether }) => {
  const t = useText(TEXT)
  const [now, setNow] = useState(() => Date.now())

  // Friends' timers count down here too, once a second, but only while one of them runs.
  const ticking = friends.some((friend) => friend.running)
  useEffect(() => {
    if (!ticking) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [ticking])

  // My own line uses my timer directly, so it changes together with the big clock.
  const myStatus = timer.running ? { key: timer.mode, ms: timer.remaining } : statusOf({ mode: timer.mode, left: timer.remaining }, now)

  return (
    <section className="lr-card lr-shared" aria-labelledby="lr-shared-title">
      <div className="lr-card__head">
        <h2 id="lr-shared-title" className="lr-card__title">
          <Icon name="people" /> {t.shared}
        </h2>
        {supported && <span className="lr-count">{t.inRoom(friends.length + 1)}</span>}
      </div>

      {!supported ? (
        <p className="lr-empty">{t.noChannel}</p>
      ) : (
        <>
          <label className="lr-field lr-name">
            <span>{t.yourName}</span>
            <input className="lr-input" value={name} maxLength={20} onChange={(e) => onName(e.target.value)} />
          </label>

          <ul className="lr-people">
            <Person name={name} status={myStatus} color="var(--solid)" you />
            {friends.map((friend) => (
              <Person key={friend.id} name={friend.name} status={statusOf(friend, now)} color={colorOf(friend.id)} />
            ))}
          </ul>

          <p className="lr-hint">
            {friends.length === 0 && <>{t.alone} </>}
            <a className="lr-link" href="?view=solution" target="_blank" rel="noopener noreferrer">
              {t.openTab}
              <Icon name="external" size={16} />
              <span className="visually-hidden"> {t.newTab}</span>
            </a>
          </p>

          <div className="lr-together">
            <button type="button" className="btn lr-btn" onClick={onFocusTogether} aria-describedby="lr-together-hint">
              <Icon name="people" /> {t.focusTogether}
            </button>
            <p id="lr-together-hint" className="lr-together__hint">
              {t.focusTogetherHint}
            </p>
          </div>

          <p className="lr-notice" aria-live="polite">
            {notice}
          </p>
        </>
      )}
    </section>
  )
}

export default SharedRoom
