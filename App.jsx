import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import ItemForm from './components/ItemForm.jsx'
import Outfits from './components/Outfits.jsx'
import { Picture } from './components/Piece.jsx'
import TodayIdea from './components/TodayIdea.jsx'
import { COLORS, OCCASIONS, SEASONS } from './options.js'
import { sampleItems } from './sample.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const t = useText(TEXT)
  const [items, setItems] = useLocalStorage('wardrobe-items', [])
  const [outfits, setOutfits] = useLocalStorage('wardrobe-outfits', [])
  const [log, setLog] = useLocalStorage('wardrobe-log', [])
  const [filter, setFilter] = useState({ color: '', season: '', occasion: '' })

  const visible = items.filter(
    (item) => (!filter.color || item.color === filter.color) && (!filter.season || item.season === filter.season) && (!filter.occasion || item.occasion === filter.occasion),
  )
  // How many times was each piece worn? The log is a list of days, each with the ids of the pieces.
  const wornCount = log.reduce((counts, day) => day.ids.reduce((all, id) => ({ ...all, [id]: (all[id] ?? 0) + 1 }), counts), {})

  const filterSelect = (field, options, names) => (
    <select className="wardrobe__select" value={filter[field]} onChange={(event) => setFilter({ ...filter, [field]: event.target.value })} aria-label={t[field]}>
      <option value="">
        {t[field]}: {t.any}
      </option>
      {options.map((option) => (
        <option key={option} value={option}>
          {names[option]}
        </option>
      ))}
    </select>
  )

  return (
    <main className="wardrobe">
      <h1 className="wardrobe__title">{t.title}</h1>
      <ItemForm onAdd={(item) => setItems([...items, { id: crypto.randomUUID(), ...item }])} />
      <TodayIdea items={items} onWear={(ids) => setLog([...log, { date: new Date().toLocaleDateString('sv-SE'), ids }])} />

      <div className="wardrobe__filters">
        {filterSelect('color', Object.keys(COLORS), t.colors)}
        {filterSelect('season', SEASONS, t.seasons)}
        {filterSelect('occasion', OCCASIONS, t.occasions)}
      </div>

      {items.length === 0 ? (
        <p className="wardrobe__empty">{t.empty}</p>
      ) : visible.length === 0 ? (
        <p className="wardrobe__empty">{t.noMatch}</p>
      ) : (
        <ul className="wardrobe__grid">
          {visible.map((item) => (
            <li key={item.id} className="wardrobe__piece">
              <Picture item={item} />
              <span className="wardrobe__label">
                {item.name}
                <button type="button" className="wardrobe__icon" aria-label={`${t.remove}: ${item.name}`} onClick={() => setItems(items.filter((other) => other.id !== item.id))}>
                  ×
                </button>
              </span>
              <span className="wardrobe__meta">
                {t.categories[item.category]} · {t.colors[item.color]} · {t.occasions[item.occasion]}
                {wornCount[item.id] ? ` · ${t.worn(wornCount[item.id])}` : ''}
              </span>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="wardrobe__button wardrobe__button--ghost" onClick={() => setItems([...items, ...sampleItems.map((item) => ({ id: crypto.randomUUID(), ...item }))])}>
        {t.examples}
      </button>

      <Outfits items={items} outfits={outfits} onSave={(outfit) => setOutfits([...outfits, { id: crypto.randomUUID(), ...outfit }])} onRemove={(id) => setOutfits(outfits.filter((outfit) => outfit.id !== id))} />
    </main>
  )
}

export default App
