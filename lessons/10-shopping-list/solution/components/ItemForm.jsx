import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { AISLES } from '../aisles.js'
import { TEXT } from '../text.js'

function ItemForm({ onAdd }) {
  const t = useText(TEXT)
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [aisle, setAisle] = useState('produce')

  const submit = (event) => {
    event.preventDefault()
    const clean = name.trim()
    if (clean === '') return
    onAdd({ name: clean, quantity: Math.max(1, Number(quantity) || 1), aisle })
    setName('')
    setQuantity('1')
  }

  return (
    <form className="shop__form" onSubmit={submit}>
      <input
        className="shop__input"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder={t.name}
        aria-label={t.name}
      />
      <input
        className="shop__input shop__qty"
        type="number"
        min="1"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
        aria-label={t.quantity}
      />
      <select className="shop__select" value={aisle} onChange={(event) => setAisle(event.target.value)} aria-label={t.aisle}>
        {AISLES.map((item) => (
          <option key={item.key} value={item.key}>
            {t.aisles[item.key]}
          </option>
        ))}
      </select>
      <button type="submit" className="shop__button">
        {t.add}
      </button>
    </form>
  )
}

export default ItemForm
