import { useText } from '@shared/i18n.js'
import JoinRoomForm from './JoinRoomForm.jsx'
import { TEXT } from './text.js'

// Opens this page in a new tab with the room code in the address, so the code is filled in there.
// 'noopener' gives the new tab its own, empty sessionStorage: a second person.
const openSecondTab = (code) => {
  const url = new URL(window.location.href)
  url.searchParams.set('view', 'solution')
  url.searchParams.set('room', code)
  url.hash = ''
  window.open(url, '_blank', 'noopener')
}

// "Swipe together": the join form, or the room with the partner and the matches.
// room: { name, code } or null · partner: { name, yes } or null · matches: shows both said yes to
const RoomPanel = ({ supported, room, partner, matches, notice, onJoin, onLeave }) => {
  const t = useText(TEXT)

  return (
    <section className="sw-panel sw-room" aria-labelledby="sw-room-title">
      <div className="sw-panel__head">
        <h3 id="sw-room-title">{t.roomTitle}</h3>
        {room && (
          <span className="sw-room__code">
            <span className="visually-hidden">{t.room} </span>
            {room.code}
          </span>
        )}
      </div>

      {!supported && <p className="sw-muted">{t.noChannel}</p>}
      {supported && !room && <JoinRoomForm notice={notice} onJoin={onJoin} />}

      {supported && room && (
        <>
          <p className="sw-room__you">{t.you(room.name)}</p>
          {/* Announced when the friend arrives or leaves. */}
          <p className="sw-room__status" aria-live="polite">
            <span className={`sw-dot${partner ? ' is-on' : ''}`} aria-hidden="true" />
            {partner ? t.partnerHere(partner.name, partner.yes.length) : t.waiting(room.code)}
          </p>
          {!partner && (
            <button type="button" className="btn btn--ghost" onClick={() => openSecondTab(room.code)}>
              {t.openTab}
            </button>
          )}

          {partner && (
            <div className="sw-matches">
              <h4>
                {t.matches} <span className="sw-count">{matches.length}</span>
              </h4>
              {matches.length > 0 ? (
                <ul className="sw-list">
                  {matches.map((show) => (
                    <li key={show.id} className="sw-list__item sw-list__item--match">
                      <img src={show.thumb} alt="" />
                      <div className="sw-list__text">
                        <strong>{show.name}</strong>
                        <span>{show.year}</span>
                      </div>
                      <span className="sw-heart" aria-hidden="true">
                        ♥
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sw-muted">{t.noMatches}</p>
              )}
            </div>
          )}

          <p className="sw-note">{t.roomNote}</p>
          <button type="button" className="sw-link" onClick={onLeave}>
            {t.leaveRoom}
          </button>
        </>
      )}
    </section>
  )
}

export default RoomPanel
