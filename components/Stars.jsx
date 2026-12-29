import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// Five stars. With `onChange` they are buttons to click; without it they only show `value` (a number, may be fractional).
function Stars({ value, onChange }) {
  const t = useText(TEXT)
  const shown = Math.round(value)

  if (!onChange) {
    return (
      <span className="reviews__stars" role="img" aria-label={t.average(value.toFixed(1))}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= shown ? 'is-on' : ''}>
            ★
          </span>
        ))}
      </span>
    )
  }
  return (
    <span className="reviews__stars" role="group" aria-label={t.yourRating}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'reviews__star is-on' : 'reviews__star'}
          aria-label={t.star(n)}
          aria-pressed={n === value}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </span>
  )
}

export default Stars
