import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import usePhotoSearch from './usePhotoSearch.js'

// Finds pictures in the lesson's photo service and pins the chosen one to the board.
const PhotoSearch = ({ onAdd }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const photos = usePhotoSearch(lang)
  const [query, setQuery] = useState('')
  const [added, setAdded] = useState('')

  const searchFor = (text) => {
    setQuery(text)
    setAdded('')
    if (text.trim()) photos.search(text)
  }

  const pick = (photo) => {
    onAdd({
      type: 'image',
      src: photo.urls.regular,
      ratio: photo.height / photo.width,
      alt: photo.alt_description,
      credit: photo.user.name,
      w: photo.height > photo.width ? 0.22 : 0.3,
    })
    setAdded(t.pictureAdded(photo.alt_description))
  }

  const statusText = {
    loading: t.searching,
    ready: photos.total ? t.found(photos.total, photos.query) : t.noResults(photos.query),
    limited: t.rateLimited(photos.retryAfter),
    error: t.searchFailed,
  }[photos.status]

  return (
    <section className="mb-section" aria-labelledby="mb-search-title">
      <h2 id="mb-search-title" className="mb-section__title">
        {t.searchTitle}
      </h2>
      <p className="mb-section__note">{t.searchNote}</p>

      <form
        className="mb-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          searchFor(query)
        }}
      >
        <label className="field mb-search__field">
          <span>{t.searchLabel}</span>
          <input className="input" type="search" value={query} placeholder={t.searchPlaceholder} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="submit" className="btn" disabled={!query.trim()}>
          {t.searchButton}
        </button>
      </form>

      <div className="mb-ideas" role="group" aria-label={t.ideas}>
        {t.ideaWords.map((word) => (
          <button key={word} type="button" className="chip mb-small-chip" onClick={() => searchFor(word)}>
            {word}
          </button>
        ))}
      </div>

      <p className={`mb-status${photos.status === 'error' || photos.status === 'limited' ? ' is-error' : ''}`} aria-live="polite">
        {added || statusText}
      </p>
      {(photos.status === 'error' || photos.status === 'limited') && (
        <button type="button" className="btn btn--ghost mb-small" onClick={photos.retry}>
          {t.retry}
        </button>
      )}

      {photos.results.length > 0 && (
        <ul className="mb-results">
          {photos.results.map((photo) => (
            <li key={photo.id}>
              <button type="button" className="mb-result" onClick={() => pick(photo)} aria-label={t.addPicture(photo.alt_description, photo.user.name)}>
                <img src={photo.urls.small} alt="" loading="lazy" width={photo.width} height={photo.height} style={{ background: photo.color }} />
                <span className="mb-result__credit" aria-hidden="true">
                  {photo.user.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {photos.hasMore && photos.status !== 'loading' && (
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setAdded('')
            photos.loadMore()
          }}
        >
          {t.morePictures}
        </button>
      )}
    </section>
  )
}

export default PhotoSearch
