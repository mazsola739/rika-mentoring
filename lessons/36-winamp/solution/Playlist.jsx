import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { formatTime } from './formatTime.js'
import { ACCEPT } from './audioFiles.js'

const Badge = ({ track }) => {
  const t = useText(TEXT)
  if (track.broken) return <span className="wa-badge is-error">{t.broken}</span>
  if (track.kind === 'demo') return <span className="wa-badge">{t.demo}</span>
  if (track.kind === 'online') return <span className="wa-badge">{t.online}</span>
  return null
}

const Notice = ({ notice }) => {
  const t = useText(TEXT)
  if (notice?.type === 'added') return t.added(notice.count, notice.skipped)
  if (notice?.type === 'addedOnline') return t.addedOnline(notice.count, notice.source)
  if (notice?.type === 'cannotPlay') return <span className="is-error">{t.cannotPlay(notice.title)}</span>
  return null
}

// The playlist window: the tracks, the file picker (and drop zone), the total length.
const Playlist = ({ player }) => {
  const t = useText(TEXT)
  const [dragging, setDragging] = useState(false)
  const { tracks, current, playing, notice, demoState } = player
  const total = tracks.reduce((sum, track) => sum + (track.duration || 0), 0)

  const onDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer.files.length) player.addFiles(event.dataTransfer.files)
  }

  return (
    <section
      className={`wa-window wa-list${dragging ? ' is-dragging' : ''}`}
      aria-labelledby="wa-list-title"
      onDragOver={(e) => {
        e.preventDefault() // without this the browser would open the dropped file itself
        setDragging(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false)
      }}
      onDrop={onDrop}
    >
      <div className="wa-titlebar">
        <h2 id="wa-list-title" className="wa-titlebar__text">
          {t.playlist}
        </h2>
        <span className="wa-titlebar__lines" aria-hidden="true" />
      </div>

      <div className="wa-screen wa-list__body">
        {demoState === 'loading' && <p className="wa-list__msg">{t.generating}</p>}
        {demoState === 'error' && (
          <p className="wa-list__msg is-error" role="alert">
            {t.demoError}
          </p>
        )}
        {tracks.length === 0 && demoState !== 'loading' && <p className="wa-list__msg">{t.empty}</p>}

        {tracks.length > 0 && (
          <ol className="wa-tracks">
            {tracks.map((track, i) => {
              const isCurrent = current?.id === track.id
              return (
                <li key={track.id} className={`wa-track${isCurrent ? ' is-current' : ''}${track.broken ? ' is-broken' : ''}`}>
                  <button
                    type="button"
                    className="wa-track__play"
                    onClick={() => player.playTrack(track)}
                    aria-current={isCurrent ? 'true' : undefined}
                    aria-label={t.playThis(track.title)}
                  >
                    <span className="wa-track__num">{i + 1}.</span>
                    <span className="wa-track__title">
                      {track.title}
                      <Badge track={track} />
                    </span>
                    <span className="wa-track__time">
                      {isCurrent && playing && <span aria-hidden="true">▶ </span>}
                      {track.duration ? formatTime(track.duration) : '–:––'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="wa-track__remove"
                    onClick={() => player.remove(track.id)}
                    aria-label={t.remove(track.title)}
                    title={t.remove(track.title)}
                  >
                    ×
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      <div className="wa-list__foot">
        <label className="wa-btn wa-btn--wide wa-add">
          + {t.addFiles}
          <input
            type="file"
            accept={ACCEPT}
            multiple
            className="visually-hidden"
            onChange={(e) => {
              if (e.target.files.length) player.addFiles(e.target.files)
              e.target.value = '' // so the same file can be picked again
            }}
          />
        </label>
        <span className="wa-list__hint">{dragging ? t.dropNow : t.dropHint}</span>
        <span className="wa-list__total">{t.total(tracks.length, formatTime(total))}</span>
      </div>

      <p className="wa-notice" aria-live="polite">
        <Notice notice={notice} />
      </p>
    </section>
  )
}

export default Playlist
