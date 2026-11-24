import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import Inline from '@shared/ui/Inline.jsx'
import { TEXT } from './text.js'
import { formatTime } from './formatTime.js'
import { SERVICE } from './musicService.js'

const initials = (name) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')

// One playlist of the service, with a button that downloads its previews into the player.
const OnlinePlaylist = ({ playlist, state, onAdd }) => {
  const t = useText(TEXT).service
  const seconds = playlist.tracks.reduce((sum, track) => sum + track.durationMs, 0) / 1000
  const artists = [...new Set(playlist.tracks.map((track) => track.artist))].join(', ')
  const label = { loading: t.adding, done: t.addedDone, error: t.addFailed }[state] ?? t.add

  return (
    <li className="wa-online">
      <p className="wa-online__info">
        <strong>{playlist.name}</strong>
        <small>
          {t.tracks(playlist.tracks.length)} · {formatTime(seconds)}
        </small>
        <small className="wa-online__artists">{artists}</small>
      </p>
      <button
        type="button"
        className={`wa-btn wa-btn--wide${state === 'error' ? ' is-error' : ''}`}
        onClick={onAdd}
        disabled={state === 'loading' || state === 'done'}
        aria-label={`${label} – ${playlist.name}`}
      >
        {label}
      </button>
    </li>
  )
}

// The logged-in part. It unmounts on logout, so its download states start fresh with the next login.
const Library = ({ service, onAdd }) => {
  const t = useText(TEXT).service
  const lang = useLang()
  const [downloads, setDownloads] = useState({}) // playlist id → 'loading' | 'done' | 'error'
  const { profile, playlists } = service
  const until = new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { hour: '2-digit', minute: '2-digit' }).format(service.expiresAt)

  const add = async (playlist) => {
    setDownloads((d) => ({ ...d, [playlist.id]: 'loading' }))
    try {
      onAdd(await service.download(playlist), playlist.name)
      setDownloads((d) => ({ ...d, [playlist.id]: 'done' }))
    } catch {
      setDownloads((d) => ({ ...d, [playlist.id]: 'error' }))
    }
  }

  return (
    <>
      <div className="wa-user">
        <span className="wa-user__avatar" aria-hidden="true">
          {initials(profile.displayName)}
        </span>
        <p className="wa-user__text">
          <span>
            {t.loggedInAs} <strong>{profile.displayName}</strong>
          </span>
          <small>{t.validUntil(until)}</small>
        </p>
        <button type="button" className="wa-btn wa-btn--wide" onClick={service.logout}>
          {t.logout}
        </button>
      </div>

      <h3 className="wa-service__heading">{t.playlistsTitle}</h3>
      {playlists.length === 0 ? (
        <p className="wa-service__text">{t.noPlaylists}</p>
      ) : (
        <ul className="wa-online-list">
          {playlists.map((playlist) => (
            <OnlinePlaylist key={playlist.id} playlist={playlist} state={downloads[playlist.id]} onAdd={() => add(playlist)} />
          ))}
        </ul>
      )}
    </>
  )
}

// The window of the online music service: log in, see the playlists, add them to the player.
const ServicePanel = ({ service, onAdd }) => {
  const t = useText(TEXT).service
  const { status, error, log } = service

  return (
    <section className="wa-window wa-service" aria-labelledby="wa-service-title">
      <div className="wa-titlebar">
        <h2 id="wa-service-title" className="wa-titlebar__text">
          {t.title}
        </h2>
        <span className="wa-titlebar__lines" aria-hidden="true" />
      </div>

      <div className="wa-service__body">
        {service.signedIn ? (
          <Library service={service} onAdd={onAdd} />
        ) : (
          <>
            {error && (
              <p className="wa-service__error" role="alert">
                {t.errors[error]}
              </p>
            )}
            <p className="wa-service__text" role="status">
              {status === 'connecting' ? t.connecting : status === 'consent' ? t.opening : t.intro}
            </p>
            <button type="button" className="wa-btn wa-btn--wide" onClick={service.login} disabled={status !== 'signedOut'}>
              {error ? t.retry : t.login(SERVICE.name)}
            </button>
            <p className="wa-service__small">{t.pretend}</p>
          </>
        )}
      </div>

      {log.length > 0 && (
        <details className="wa-service__log">
          <summary>{t.howTitle}</summary>
          <ol>
            {log.map((entry, i) => (
              <li key={i}>
                <Inline text={t.log[entry.step](entry)} />
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  )
}

export default ServicePanel
