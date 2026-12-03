import { Link, useParams } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import { useFavorites } from '../useFavorites.js'
import { useFetch } from '../useFetch.js'
import { TEXT } from '../text.js'

function Detail() {
  const t = useText(TEXT)
  const { id } = useParams()
  const { data: movie, loading, error } = useFetch(`/api/movies/${id}`)
  const { isFavorite, toggle } = useFavorites()

  return (
    <>
      <Link to="/">{t.back}</Link>
      {loading && <p className="movies__status">{t.loading}</p>}
      {error && <p className="movies__error">{t.missing}</p>}
      {movie && (
        <article className="movies__detail">
          <img className="movies__poster" src={movie.poster} alt="" />
          <div>
            <h2 className="movies__title">{movie.title}</h2>
            <p className="movies__meta">
              {movie.year} · {t.rating(movie.rating)}
            </p>
            <p>{movie.overview}</p>
            <button type="button" className="movies__button" onClick={() => toggle(movie)}>
              {isFavorite(movie.id) ? t.removeFavorite : t.addFavorite}
            </button>
          </div>
        </article>
      )}
    </>
  )
}

export default Detail
