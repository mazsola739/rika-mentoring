import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const EntryForm = ({ onAdd }) => {
  const t = useText(TEXT)
  const [type, setType] = useState('in')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('allowance')
  const [note, setNote] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const value = Number(amount)
    if (!(value > 0)) return
    onAdd({ type, amount: value, category, note: note.trim() })
    setAmount('')
    setNote('')
  }

  return (
    <form className="wallet__form" onSubmit={submit}>
      <div className="wallet__toggle" role="group">
        <button type="button" className={type === 'in' ? 'wallet__choice is-active' : 'wallet__choice'} onClick={() => setType('in')}>
          {t.deposit}
        </button>
        <button type="button" className={type === 'out' ? 'wallet__choice is-active' : 'wallet__choice'} onClick={() => setType('out')}>
          {t.withdraw}
        </button>
      </div>
      <input
        className="wallet__input"
        type="number"
        min="0"
        step="0.01"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder={t.amount}
        aria-label={t.amount}
      />
      <select className="wallet__select" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category">
        {Object.keys(t.categories).map((key) => (
          <option key={key} value={key}>
            {t.categories[key]}
          </option>
        ))}
      </select>
      <input className="wallet__input" value={note} onChange={(event) => setNote(event.target.value)} placeholder={t.note} aria-label={t.note} />
      <button type="submit" className="wallet__button">
        {t.add}
      </button>
    </form>
  )
}

export default EntryForm
