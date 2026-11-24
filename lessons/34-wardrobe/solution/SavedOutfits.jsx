import { useId } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import OutfitThumbs from './OutfitThumbs.jsx'

// The saved outfits: open one in the builder, wear it today (into the wear log) or delete it.
const SavedOutfits = ({ items, outfits, onOpen, onWear, onRemove }) => {
  const t = useText(TEXT)
  const s = t.savedOutfits
  const id = useId()
  const savedDate = new Intl.DateTimeFormat(t.locale, { dateStyle: 'medium' })

  return (
    <section aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="wr-section-title">
        {s.title}
      </h3>
      {outfits.length === 0 ? (
        <p className="wr-muted">{s.empty}</p>
      ) : (
        <ul className="wr-saved">
          {[...outfits]
            .sort((x, y) => y.createdAt - x.createdAt)
            .map((saved) => (
              <li key={saved.id} className="wr-saved__card">
                <OutfitThumbs ids={saved.items} items={items} />
                <div className="wr-saved__info">
                  <strong>{saved.name}</strong>
                  <small>{savedDate.format(saved.createdAt)}</small>
                </div>
                <div className="wr-saved__actions">
                  <button type="button" className="btn wr-small" onClick={() => onWear(saved)} aria-label={`${s.wear}: ${saved.name}`}>
                    {s.wear}
                  </button>
                  <button type="button" className="btn btn--ghost wr-small" onClick={() => onOpen(saved)} aria-label={`${s.open}: ${saved.name}`}>
                    {s.open}
                  </button>
                  <button type="button" className="wr-link" onClick={() => onRemove(saved.id)} aria-label={`${t.remove}: ${saved.name}`}>
                    {t.remove}
                  </button>
                </div>
              </li>
            ))}
        </ul>
      )}
    </section>
  )
}

export default SavedOutfits
