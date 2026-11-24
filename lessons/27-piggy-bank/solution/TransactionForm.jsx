import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { CATEGORIES } from './categories.js'
import { convert, decimalsOf } from './currencies.js'
import { dayOf, monthKeyOf, todayISO } from './dates.js'
import { parseAmount } from './money.js'
import useFormatters from './useFormatters.js'
import { TEXT } from './text.js'

// The largest amount we accept: €100,000, converted into the wallet's currency.
const MAX_IN_EUR = 10_000_000

const validate = (type, values, balance, currency) => {
  const errors = {}
  const cents = parseAmount(values.amount, decimalsOf(currency))
  const max = convert(MAX_IN_EUR, 'EUR', currency)
  if (Number.isNaN(cents)) errors.amount = 'amount'
  else if (cents <= 0) errors.amount = 'zero'
  else if (cents > max) errors.amount = 'big'
  else if (type === 'withdrawal' && cents > balance) errors.amount = 'tooMuch'
  if (!values.date || values.date > todayISO()) errors.date = 'date'
  if (values.note.length > 80) errors.note = 'note'
  return { errors, cents, max }
}

const TransactionForm = ({ wallet, balance, dispatch }) => {
  const t = useText(TEXT)
  const fmt = useFormatters()
  const { currency } = wallet
  const whole = decimalsOf(currency) === 0

  const [type, setType] = useState('deposit')
  const [values, setValues] = useState(() => ({
    amount: '',
    category: CATEGORIES.deposit[0].key,
    date: todayISO(),
    note: '',
  }))
  const [repeat, setRepeat] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [lastAdded, setLastAdded] = useState(null)

  const { errors, cents, max } = validate(type, values, balance, currency)

  // Most messages are plain text; two of them need a value from the wallet.
  const errorText = (key) => {
    if (key === 'amount') return t.errors.amount(whole)
    if (key === 'big') return t.errors.big(fmt.money(max, currency))
    return t.errors[key]
  }
  const show = (field) => (submitted && errors[field] ? errorText(errors[field]) : undefined)
  const describe = (field) => (show(field) ? `pb-err-${field}` : undefined)
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }))

  const changeType = (next) => {
    setType(next)
    // Categories differ per type, so pick the first one of the new type.
    setValues((v) => ({ ...v, category: CATEGORIES[next][0].key }))
  }

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    const first = ['amount', 'date', 'note'].find((f) => errors[f])
    if (first) {
      e.currentTarget.elements[first]?.focus()
      return
    }
    // Everything random or time-based happens here, outside the pure reducer.
    const details = { walletId: wallet.id, type, amount: cents, category: values.category, note: values.note.trim() }
    if (repeat) {
      // A rule instead of a transaction: the reducer books it now and again every month.
      const rule = { id: crypto.randomUUID(), ...details, day: dayOf(values.date), next: monthKeyOf(values.date) }
      dispatch({ type: 'recurringAdded', rule, today: todayISO() })
    } else {
      dispatch({ type: 'transactionAdded', transaction: { id: crypto.randomUUID(), createdAt: Date.now(), ...details, date: values.date } })
    }
    setLastAdded({ ...details, day: repeat ? dayOf(values.date) : null })
    setValues((v) => ({ ...v, amount: '', note: '' }))
    setRepeat(false)
    setSubmitted(false)
  }

  const f = t.form
  const added = lastAdded && `${fmt.signed(lastAdded.amount, lastAdded.type, currency)} · ${t.categories[lastAdded.category]}`

  return (
    <form className="pb-card pb-form" onSubmit={submit} noValidate>
      <h3>{f.title}</h3>

      <fieldset className="pb-seg">
        <legend className="visually-hidden">{f.type}</legend>
        {Object.keys(CATEGORIES).map((key) => (
          <label key={key} className={`pb-seg__option is-${key}`}>
            <input type="radio" name="type" value={key} checked={type === key} onChange={() => changeType(key)} />
            <span>
              <span aria-hidden="true">{key === 'deposit' ? '+' : '−'}</span> {t.types[key]}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="pb-form__row">
        <label className="field">
          <span>{f.amount}</span>
          <span className="pb-amount">
            <input
              className="input"
              name="amount"
              inputMode={whole ? 'numeric' : 'decimal'}
              autoComplete="off"
              placeholder={whole ? '0' : f.amountPlaceholder}
              value={values.amount}
              onChange={set('amount')}
              aria-invalid={Boolean(show('amount'))}
              aria-describedby={describe('amount')}
            />
            <span className="pb-amount__unit">{currency}</span>
          </span>
          {show('amount') && (
            <small id="pb-err-amount" className="pb-error">
              {show('amount')}
            </small>
          )}
        </label>

        <label className="field">
          <span>{f.date}</span>
          <input
            className="input"
            type="date"
            name="date"
            max={todayISO()}
            value={values.date}
            onChange={set('date')}
            aria-invalid={Boolean(show('date'))}
            aria-describedby={describe('date')}
          />
          {show('date') && (
            <small id="pb-err-date" className="pb-error">
              {show('date')}
            </small>
          )}
        </label>
      </div>

      <label className="field">
        <span>{f.category}</span>
        <select className="input" name="category" value={values.category} onChange={set('category')}>
          {CATEGORIES[type].map((c) => (
            <option key={c.key} value={c.key}>
              {c.icon} {t.categories[c.key]}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>
          {f.note} <small>({f.optional})</small>
        </span>
        <input
          className="input"
          name="note"
          maxLength={120}
          placeholder={f.notePlaceholder}
          value={values.note}
          onChange={set('note')}
          aria-invalid={Boolean(show('note'))}
          aria-describedby={describe('note')}
        />
        {show('note') && (
          <small id="pb-err-note" className="pb-error">
            {show('note')}
          </small>
        )}
      </label>

      <label className="pb-check">
        <input type="checkbox" name="repeat" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} />
        <span>
          {f.repeat}
          {values.date && <small> ({f.repeatHint(dayOf(values.date))})</small>}
        </span>
      </label>

      <button type="submit" className="btn pb-form__submit">
        {f.add[type]}
      </button>

      <p className="pb-form__status" role="status">
        {lastAdded && (lastAdded.day ? f.addedRecurring(added, lastAdded.day) : f.added(added))}
      </p>
    </form>
  )
}

export default TransactionForm
