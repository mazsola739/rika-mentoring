import { Link } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

function MovieCard({ movie, favorite, onToggle }) {
  const t = useText(TEXT)
  return (
    <li className="movies__card">
      <Link to={`/movie/${movie.id}`}>
        <img className="movies__poster" src={movie.poster} alt="" />
        <h2 className="movies__name">{movie.title}</h2>
        <p className="movies__meta">{movie.year}</p>
      </Link>
      <button
        type="button"
        className="movies__heart"
        aria-pressed={favorite}
        aria-label={`${favorite ? t.removeFavorite : t.addFavorite}: ${movie.title}`}
        onClick={() => onToggle(movie)}
      >
        {favorite ? '♥' : '♡'}
      </button>
    </li>
  )
}

export default MovieCard
