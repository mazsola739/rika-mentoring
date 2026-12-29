import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// Five stars to click. Clicking the star that is already the rating clears it.
function Stars({ value, onChange }) {
  const t = useText(TEXT)
  return (
    <div className="books__stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'books__star is-on' : 'books__star'}
          aria-label={t.rate(n)}
          aria-pressed={n === value}
          onClick={() => onChange(n === value ? 0 : n)}
        >
          ★
        </button>
      ))}
    </div>
  )
}

export default Stars
