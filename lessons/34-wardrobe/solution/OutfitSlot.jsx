import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { itemName } from './data.js'
import ItemImage from './ItemImage.jsx'

// One slot of the outfit builder (top, bottom, shoes or accessory) with arrows and a lock.
const OutfitSlot = ({ category, item, position, total, hasAny, locked, onPrev, onNext, onLock }) => {
  const t = useText(TEXT)
  const b = t.builder
  const lang = useLang()
  const label = t.categories[category]
  // Nothing to switch to: no options, or the only option is already shown.
  const stuck = total === 0 || (total === 1 && position === 1)

  return (
    <li className="wr-slot">
      <div className="wr-slot__head">
        <span className="wr-label">{label}</span>
        <label className="wr-lock" title={b.lock(label)}>
          <input type="checkbox" checked={locked} onChange={onLock} />
          <span className="visually-hidden">{b.lock(label)}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" />
            <path d={locked ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V8a4 4 0 0 1 7.7-1.5'} fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </label>
      </div>

      <div className="wr-slot__media">
        {item ? <ItemImage item={item} /> : <span className="wr-slot__none">{total ? b.none : b.missing(label)}</span>}
      </div>

      <p className="wr-slot__name" aria-live="polite">
        {item ? itemName(item, lang) : total ? b.none : hasAny ? '' : b.addSome}
      </p>

      <div className="wr-slot__nav">
        <button type="button" className="wr-arrow" onClick={onPrev} disabled={stuck} aria-label={b.prev(label)}>
          ‹
        </button>
        <span className="wr-slot__pos">{total && position > 0 ? b.position(position, total) : '–'}</span>
        <button type="button" className="wr-arrow" onClick={onNext} disabled={stuck} aria-label={b.next(label)}>
          ›
        </button>
      </div>
    </li>
  )
}

export default OutfitSlot
