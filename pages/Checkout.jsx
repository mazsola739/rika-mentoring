import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import { useCart } from '../cart.jsx'
import { money } from '../money.js'
import { pretendPay, saveOrder } from '../orders.js'
import { TEXT } from '../text.js'

const Checkout = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const navigate = useNavigate()
  const { lines, total, dispatch } = useCart()
  const [form, setForm] = useState({ name: '', email: '', address: '' })
  const [errors, setErrors] = useState({})
  const [outcome, setOutcome] = useState('approve')
  const [status, setStatus] = useState('idle') // idle | paying | declined

  if (lines.length === 0 && status !== 'paying') return <Navigate to="/cart" replace />

  const validate = () => {
    const found = {}
    if (!form.name.trim()) found.name = t.required
    if (!form.address.trim()) found.address = t.required
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = t.badEmail
    return found
  }

  const submit = async (event) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setStatus('paying')
    try {
      await pretendPay(total, outcome)
      const order = { id: `A${Date.now().toString(36).toUpperCase()}`, date: new Date().toISOString(), name: form.name.trim(), total, lines: lines.map(({ id, name, price, qty }) => ({ id, name, price, qty })) }
      saveOrder(order)
      dispatch({ type: 'clear' })
      navigate(`/orders/${order.id}`, { replace: true })
    } catch {
      setStatus('declined')
    }
  }

  const field = (name, label, type = 'text') => (
    <label className="ws__field">
      {label}
      <input className="ws__input" type={type} value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} aria-invalid={Boolean(errors[name])} />
      {errors[name] && <p className="ws__error">{errors[name]}</p>}
    </label>
  )

  return (
    <div className="ws__checkout">
      <form className="ws__form" onSubmit={submit} noValidate>
        <h2>{t.details}</h2>
        {field('name', t.name)}
        {field('email', t.email, 'email')}
        {field('address', t.address)}
        <p className="ws__notice">{t.pretend}</p>
        <label className="ws__field">
          {t.bank}
          <select className="ws__select" value={outcome} onChange={(event) => setOutcome(event.target.value)}>
            <option value="approve">{t.approve}</option>
            <option value="decline">{t.decline}</option>
          </select>
        </label>
        {status === 'declined' && (
          <p className="ws__error" role="alert">
            {t.declined}
          </p>
        )}
        <button type="submit" className="ws__button" disabled={status === 'paying'}>
          {status === 'paying' ? t.paying : t.pay}
        </button>
      </form>
      <div className="ws__summary">
        {lines.map((line) => (
          <div key={line.id} className="ws__row">
            <span>
              {line.qty} × {line.name}
            </span>
            <span>{money(line.qty * line.price, lang)}</span>
          </div>
        ))}
        <div className="ws__total">
          <span>{t.total}</span>
          <span>{money(total, lang)}</span>
        </div>
      </div>
    </div>
  )
}

export default Checkout
