import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import Field from '../components/Field.jsx'
import { useAuth } from '../auth.jsx'
import { TEXT } from '../text.js'
import { validateRegister } from '../validate.js'

const Register = () => {
  const t = useText(TEXT)
  const navigate = useNavigate()
  const { signUp } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    const found = validateRegister(form)
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) return
    setBusy(true)
    try {
      await signUp(form)
      navigate('/login', { state: { registered: true } })
    } catch (error) {
      setServerError(error.code)
      setBusy(false)
    }
  }

  const type = show ? 'text' : 'password'

  return (
    <form className="au__card" onSubmit={submit} noValidate>
      <h2>{t.nav.register}</h2>
      <Field label={t.name} value={form.name} onChange={change('name')} error={t.errors[errors.name]} autoComplete="name" />
      <Field label={t.email} type="email" value={form.email} onChange={change('email')} error={t.errors[errors.email]} autoComplete="email" />
      <Field label={t.password} type={type} value={form.password} onChange={change('password')} error={t.errors[errors.password]} autoComplete="new-password" />
      <Field label={t.confirm} type={type} value={form.confirm} onChange={change('confirm')} error={t.errors[errors.confirm]} autoComplete="new-password" />
      <label className="au__check">
        <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} />
        {t.show}
      </label>
      {serverError && (
        <p className="au__error" role="alert">
          {t.errors[serverError]}
        </p>
      )}
      <button type="submit" className="au__button" disabled={busy}>
        {busy ? t.working : t.createAccount}
      </button>
      <p className="au__muted">
        {t.haveAccount} <Link to="/login">{t.nav.login}</Link>
      </p>
    </form>
  )
}

export default Register
