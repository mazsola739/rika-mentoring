import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import MovieCard from '../components/MovieCard.jsx'
import { useDebounce } from '../useDebounce.js'
import { useFavorites } from '../useFavorites.js'
import { useFetch } from '../useFetch.js'
import { TEXT } from '../text.js'

function Search() {
  const t = useText(TEXT)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const page = Number(params.get('page')) || 1
  const [text, setText] = useState(q)
  const typed = useDebounce(text, 400)
  const { isFavorite, toggle } = useFavorites()
  const { data, loading, error, reload } = useFetch(`/api/movies?q=${encodeURIComponent(q)}&page=${page}`)

  // The search lives in the address: once typing stops, the new text goes into ?q= (and the page starts again at 1).
  useEffect(() => {
    if (typed !== q) setParams(typed ? { q: typed } : {})
  }, [typed]) // eslint-disable-line react-hooks/exhaustive-deps

  // The address changed without typing (the Back button, a link): show its text in the box.
  useEffect(() => {
    if (q !== typed) setText(q)
  }, [q]) // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = (next) => setParams(q ? { q, page: next } : { page: next })

  return (
    <>
      <input
        className="movies__input"
        type="search"
        value={text}
        placeholder={t.placeholder}
        aria-label={t.search}
        onChange={(event) => setText(event.target.value)}
      />

      {error && (
        <p className="movies__error">
          {t.failed(error)}{' '}
          <button type="button" className="movies__button" onClick={reload}>
            {t.retry}
          </button>
        </p>
      )}
      {loading && !data && <p className="movies__status">{t.loading}</p>}
      {data && data.results.length === 0 && <p className="movies__status">{t.empty(q)}</p>}
      {data && data.results.length > 0 && (
        <>
          <ul className="movies__grid">
            {data.results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} favorite={isFavorite(movie.id)} onToggle={toggle} />
            ))}
          </ul>
          <div className="movies__pager">
            <button type="button" className="movies__button movies__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>
              {t.prev}
            </button>
            <span>{t.page(data.page, data.totalPages)}</span>
            <button type="button" className="movies__button movies__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>
              {t.next}
            </button>
          </div>
        </>
      )}
    </>
  )
}

export default Search
