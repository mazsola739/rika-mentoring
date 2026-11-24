import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// Shown while the page shows a map from a share link instead of your own.
const SharedBanner = ({ shared, been, onAdd, onClose }) => {
  const s = useText(TEXT).shared

  return (
    <section className={`tm-shared${shared.broken ? ' is-broken' : ''}`} aria-labelledby="tm-shared-title">
      <h3 id="tm-shared-title">{s.title}</h3>
      {shared.broken ? <p role="alert">{s.broken}</p> : <p>{s.intro(shared.places.length, been)}</p>}
      <div className="tm-shared__actions">
        {!shared.broken && (
          <button type="button" className="btn" onClick={onAdd}>
            {s.add}
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          {s.back}
        </button>
      </div>
    </section>
  )
}

export default SharedBanner
