import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import { Picture } from './Piece.jsx'

const SLOTS = ['top', 'bottom', 'shoes', 'outer']

// Pick a piece for each part, name the outfit, save it.
const Outfits = ({ items, outfits, onSave, onRemove }) => {
  const t = useText(TEXT)
  const [picked, setPicked] = useState({})
  const [name, setName] = useState('')
  const ids = SLOTS.map((slot) => picked[slot]).filter(Boolean)

  const save = (event) => {
    event.preventDefault()
    if (ids.length === 0 || name.trim() === '') return
    onSave({ name: name.trim(), ids })
    setPicked({})
    setName('')
  }

  return (
    <section className="wardrobe__card">
      <h2 className="wardrobe__heading">{t.outfits}</h2>
      <form className="wardrobe__form" onSubmit={save}>
        {SLOTS.map((slot) => (
          <select key={slot} className="wardrobe__select" value={picked[slot] ?? ''} onChange={(event) => setPicked({ ...picked, [slot]: event.target.value })} aria-label={t.categories[slot]}>
            <option value="">
              {t.categories[slot]}: {t.choose}
            </option>
            {items
              .filter((item) => item.category === slot)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        ))}
        <input className="wardrobe__input" value={name} onChange={(event) => setName(event.target.value)} placeholder={t.outfitName} aria-label={t.outfitName} />
        <button type="submit" className="wardrobe__button">
          {t.saveOutfit}
        </button>
      </form>
      {outfits.length === 0 ? (
        <p className="wardrobe__meta">{t.noOutfits}</p>
      ) : (
        <ul className="wardrobe__outfits">
          {outfits.map((outfit) => (
            <li key={outfit.id} className="wardrobe__item">
              <span className="wardrobe__outfit">
                {outfit.ids.map((id) => items.find((item) => item.id === id)).filter(Boolean).map((item) => <Picture key={item.id} item={item} />)}
              </span>
              <strong style={{ flex: 1 }}>{outfit.name}</strong>
              <button type="button" className="wardrobe__icon" aria-label={`${t.remove}: ${outfit.name}`} onClick={() => onRemove(outfit.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Outfits
