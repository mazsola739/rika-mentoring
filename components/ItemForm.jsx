import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { CATEGORIES, COLORS, OCCASIONS, SEASONS } from '../options.js'
import { readPhoto } from '../photo.js'
import { TEXT } from '../text.js'

const Choice = ({ label, value, onChange, options, names }) => (
  <select className="wardrobe__select" value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} title={label}>
    {options.map((option) => (
      <option key={option} value={option}>
        {names[option]}
      </option>
    ))}
  </select>
)

const ItemForm = ({ onAdd }) => {
  const t = useText(TEXT)
  const [item, setItem] = useState({ name: '', category: 'top', color: 'black', season: 'all', occasion: 'casual', photo: null })
  const set = (field) => (value) => setItem({ ...item, [field]: value })

  const submit = (event) => {
    event.preventDefault()
    if (item.name.trim() === '') return
    onAdd({ ...item, name: item.name.trim() })
    setItem({ ...item, name: '', photo: null })
    event.target.reset()
  }

  return (
    <form className="wardrobe__form" onSubmit={submit}>
      <input className="wardrobe__input" value={item.name} onChange={(event) => set('name')(event.target.value)} placeholder={t.name} aria-label={t.name} />
      <Choice label={t.category} value={item.category} onChange={set('category')} options={CATEGORIES} names={t.categories} />
      <Choice label={t.color} value={item.color} onChange={set('color')} options={Object.keys(COLORS)} names={t.colors} />
      <Choice label={t.season} value={item.season} onChange={set('season')} options={SEASONS} names={t.seasons} />
      <Choice label={t.occasion} value={item.occasion} onChange={set('occasion')} options={OCCASIONS} names={t.occasions} />
      <input
        className="wardrobe__file"
        type="file"
        accept="image/*"
        aria-label={t.photo}
        onChange={async (event) => set('photo')(event.target.files[0] ? await readPhoto(event.target.files[0]) : null)}
      />
      <button type="submit" className="wardrobe__button">
        {t.add}
      </button>
    </form>
  )
}

export default ItemForm
