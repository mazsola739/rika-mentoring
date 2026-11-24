import { useLang, useText } from '@shared/i18n.js'
import { TEXT, genreLabel } from './text.js'

// The shows that got a yes, newest first. ✕ takes a yes back; "Start over" clears every choice.
const LikedList = ({ shows, onRemove, onStartOver, canStartOver }) => {
  const lang = useLang()
  const t = useText(TEXT)

  return (
    <section className="sw-panel" aria-labelledby="sw-liked-title">
      <div className="sw-panel__head">
        <h3 id="sw-liked-title">{t.liked}</h3>
        <span className="sw-count">{shows.length}</span>
      </div>

      {shows.length > 0 ? (
        <ul className="sw-list">
          {shows.map((show) => (
            <li key={show.id} className="sw-list__item">
              <img src={show.thumb} alt="" />
              <div className="sw-list__text">
                <strong>{show.name}</strong>
                <span>{[show.year, ...show.genres.slice(0, 2).map((g) => genreLabel(g, lang))].filter(Boolean).join(' · ')}</span>
              </div>
              <button
                type="button"
                className="sw-remove"
                aria-label={t.removeLike(show.name)}
                title={t.removeLike(show.name)}
                onClick={() => onRemove(show)}
              >
                <span aria-hidden="true">✕</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sw-muted">{t.noLikes}</p>
      )}

      {canStartOver && (
        <button type="button" className="sw-link" onClick={onStartOver}>
          {t.startOver}
        </button>
      )}
    </section>
  )
}

export default LikedList
