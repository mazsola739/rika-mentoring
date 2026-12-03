import { useText } from '@shared/i18n.js'
import MovieCard from '../components/MovieCard.jsx'
import { useFavorites } from '../useFavorites.js'
import { TEXT } from '../text.js'

function Favorites() {
  const t = useText(TEXT)
  const { favorites, isFavorite, toggle } = useFavorites()

  if (favorites.length === 0) return <p className="movies__status">{t.noFavorites}</p>
  return (
    <ul className="movies__grid">
      {favorites.map((movie) => (
        <MovieCard key={movie.id} movie={movie} favorite={isFavorite(movie.id)} onToggle={toggle} />
      ))}
    </ul>
  )
}

export default Favorites
