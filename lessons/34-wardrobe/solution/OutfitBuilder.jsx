import { useId, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { CATEGORIES, OCCASIONS } from './data.js'
import { combinationCount, optionsOf } from './outfit.js'
import OutfitSlot from './OutfitSlot.jsx'

// The outfit builder: two filters, one slot per category, then save the outfit or wear it today.
// The state lives in OutfitsView, because the weather panel and the saved outfits change it too.
const OutfitBuilder = ({ ref, items, candidates, outfit, filters, locks, complete, message, onCycle, onLock, onSave, onWear }) => {
  const t = useText(TEXT)
  const b = t.builder
  const id = useId()
  const [name, setName] = useState('')
  const count = combinationCount(candidates)

  const save = (event) => {
    event.preventDefault()
    if (!complete) return
    onSave(name.trim())
    setName('')
  }

  // message: { type: 'picked' | 'saved' | 'worn' | 'wornAgain', name? } or null
  const messageText = !message ? '' : message.type === 'saved' ? b.saved(message.name) : b[message.type]

  return (
    <section className="wr-builder" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} ref={ref} tabIndex={-1} className="wr-section-title">
        {b.title}
      </h3>

      <div className="wr-builder__filters">
        <label className="wr-check">
          <input type="checkbox" checked={filters.onlyFit} onChange={(e) => filters.setOnlyFit(e.target.checked)} />
          {b.onlyFit(filters.seasonList)}
        </label>
        <label className="field wr-builder__occasion">
          <span>{b.occasion}</span>
          <select className="input" value={filters.occasion} onChange={(e) => filters.setOccasion(e.target.value)}>
            <option value="all">{b.anyOccasion}</option>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>
                {t.occasions[o]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="wr-hint wr-builder__count" aria-live="polite">
        {b.combinations(count)}
      </p>

      <ul className="wr-slots">
        {CATEGORIES.map((cat) => {
          const options = optionsOf(candidates, cat)
          const index = options.findIndex((o) => (o?.id ?? null) === (outfit[cat]?.id ?? null))
          return (
            <OutfitSlot
              key={cat}
              category={cat}
              item={outfit[cat]}
              position={index + 1}
              total={candidates[cat].length ? options.length : 0}
              hasAny={items.some((i) => i.category === cat)}
              locked={!!locks[cat]}
              onPrev={() => onCycle(cat, -1)}
              onNext={() => onCycle(cat, 1)}
              onLock={() => onLock(cat)}
            />
          )
        })}
      </ul>

      <form className="wr-save" onSubmit={save}>
        <label className="field">
          <span>{b.saveName}</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={b.savePlaceholder} maxLength={40} />
        </label>
        <button type="submit" className="btn btn--ghost" disabled={!complete}>
          {b.save}
        </button>
        <button type="button" className="btn" disabled={!complete} onClick={onWear}>
          {b.wear}
        </button>
      </form>
      <p className={`wr-hint${complete ? ' visually-hidden' : ''}`}>{b.needBasics}</p>
      <p className="wr-message" aria-live="polite">
        {messageText}
      </p>
    </section>
  )
}

export default OutfitBuilder
