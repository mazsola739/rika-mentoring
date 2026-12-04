import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import Field from '../components/Field.jsx'
import { useAuth } from '../auth.jsx'
import { TEXT } from '../text.js'
import { validateLogin } from '../validate.js'

const Login = () => {
  const t = useText(TEXT)
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (name) => (event) => setForm({ ...form, [name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    const found = validateLogin(form)
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) return
    setBusy(true)
    try {
      await signIn(form)
      navigate(location.state?.from ?? '/profile', { replace: true })
    } catch (error) {
      setServerError(error.code)
      setBusy(false)
    }
  }

  return (
    <form className="au__card" onSubmit={submit} noValidate>
      <h2>{t.nav.login}</h2>
      {location.state?.registered && <p className="au__ok">{t.registered}</p>}
      <Field label={t.email} type="email" value={form.email} onChange={change('email')} error={t.errors[errors.email]} autoComplete="email" />
      <Field label={t.password} type="password" value={form.password} onChange={change('password')} error={t.errors[errors.password]} autoComplete="current-password" />
      {serverError && (
        <p className="au__error" role="alert">
          {t.errors[serverError]}
        </p>
      )}
      <button type="submit" className="au__button" disabled={busy}>
        {busy ? t.working : t.signIn}
      </button>
      <p className="au__muted">
        {t.noAccount} <Link to="/register">{t.nav.register}</Link>
      </p>
    </form>
  )
}

export default Login
