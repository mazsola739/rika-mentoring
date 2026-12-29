import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { isoDay } from '../dates.js'
import { TEXT } from '../text.js'

const SubForm = ({ onAdd }) => {
  const t = useText(TEXT)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [cycle, setCycle] = useState('month')
  const [category, setCategory] = useState('Video')
  const [start, setStart] = useState(isoDay(new Date()))

  const submit = (event) => {
    event.preventDefault()
    const value = Number(price)
    if (name.trim() === '' || !(value > 0)) return
    onAdd({ name: name.trim(), price: value, cycle, category, start })
    setName('')
    setPrice('')
  }

  return (
    <form className="subs__form" onSubmit={submit}>
      <input className="subs__input" value={name} onChange={(event) => setName(event.target.value)} placeholder={t.name} aria-label={t.name} />
      <input
        className="subs__input"
        type="number"
        min="0"
        step="0.01"
        value={price}
        onChange={(event) => setPrice(event.target.value)}
        placeholder={t.price}
        aria-label={t.price}
      />
      <select className="subs__select" value={cycle} onChange={(event) => setCycle(event.target.value)} aria-label={t.price}>
        <option value="month">{t.cycleMonth}</option>
        <option value="year">{t.cycleYear}</option>
      </select>
      <select className="subs__select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category">
        {Object.keys(t.categories).map((key) => (
          <option key={key} value={key}>
            {t.categories[key]}
          </option>
        ))}
      </select>
      <input className="subs__input" type="date" value={start} onChange={(event) => setStart(event.target.value)} aria-label={t.start} />
      <button type="submit" className="subs__button">
        {t.add}
      </button>
    </form>
  )
}

export default SubForm
