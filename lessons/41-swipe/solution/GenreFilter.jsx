import { useLang, useText } from '@shared/i18n.js'
import { TEXT, genreLabel } from './text.js'

// The genre filter: 'all' or one genre name from the API (shown in the page's language).
const GenreFilter = ({ genres, value, onChange, disabled }) => {
  const lang = useLang()
  const t = useText(TEXT)

  return (
    <label className="field sw-genre">
      <span>{t.genre}</span>
      <select className="input" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="all">{t.allGenres}</option>
        {genres.map((genre) => (
          <option key={genre} value={genre}>
            {genreLabel(genre, lang)}
          </option>
        ))}
      </select>
    </label>
  )
}

export default GenreFilter
