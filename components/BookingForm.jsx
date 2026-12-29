import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// Asks for a name and an email, then calls `onSubmit` (async). The page decides what a booking means.
const BookingForm = ({ summary, onSubmit }) => {
  const t = useText(TEXT)
  const [form, setForm] = useState({ name: '', email: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    if (!form.name.trim()) return setError(t.needName)
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError(t.needEmail)
    setBusy(true)
    setError('')
    try {
      await onSubmit({ name: form.name.trim(), email: form.email.trim() })
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <form className="bk__form" onSubmit={submit} noValidate>
      <strong>{summary}</strong>
      <label className="bk__field">
        {t.name}
        <input className="bk__input" value={form.name} onChange={change('name')} autoComplete="name" />
      </label>
      <label className="bk__field">
        {t.email}
        <input className="bk__input" type="email" value={form.email} onChange={change('email')} autoComplete="email" />
      </label>
      {error && (
        <p className="bk__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="bk__button" disabled={busy}>
        {busy ? t.booking : t.book}
      </button>
    </form>
  )
}

export default BookingForm
