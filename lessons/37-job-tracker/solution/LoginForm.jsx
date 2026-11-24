import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// Logging in to the pretend cloud. The first login with a new name creates the account.
const LoginForm = ({ onLogIn }) => {
  const t = useText(TEXT).account
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('') // a key of the texts: 'missing', 'wrong' or 'down'
  const [busy, setBusy] = useState(false) // is the login on its way?

  const submit = async (e) => {
    e.preventDefault()
    if (name.trim() === '' || password === '') {
      setError('missing')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onLogIn(name, password)
      // After a successful login this form disappears, so its state needs no reset.
    } catch (err) {
      setError(err.status === 401 ? 'wrong' : 'down')
      setBusy(false)
    }
  }

  return (
    <form className="jt-login" onSubmit={submit} noValidate>
      <p className="jt-muted jt-small">{t.hint}</p>
      <div className="jt-login__fields">
        <label className="field">
          <span>{t.name}</span>
          <input className="input" value={name} autoComplete="username" onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>{t.password}</span>
          <input
            className="input"
            type="password"
            value={password}
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
      </div>
      {error && (
        <p className="jt-error" role="alert">
          {t[error]}
        </p>
      )}
      <div>
        <button type="submit" className="btn" disabled={busy}>
          {busy ? t.loggingIn : t.logIn}
        </button>
      </div>
    </form>
  )
}

export default LoginForm
