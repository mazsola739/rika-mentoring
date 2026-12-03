import { useLocalStorage } from './useLocalStorage.js'

// The favorite movies, kept in the browser. A favorite is { id, title, year, poster }.
export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage('movie-favorites', [])
  const isFavorite = (id) => favorites.some((movie) => movie.id === id)
  const toggle = ({ id, title, year, poster }) =>
    setFavorites(isFavorite(id) ? favorites.filter((movie) => movie.id !== id) : [...favorites, { id, title, year, poster }])
  return { favorites, isFavorite, toggle }
}
