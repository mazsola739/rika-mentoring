import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { BOTS } from '../fakeApi.js'
import { TEXT } from '../text.js'

const NAME = /^[\p{L}\p{N} _-]{2,16}$/u

const Login = ({ onJoin }) => {
  const t = useText(TEXT)
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const clean = name.trim()
    if (!NAME.test(clean)) return setError(t.nameBad)
    if (BOTS.some((bot) => bot.name.toLowerCase() === clean.toLowerCase())) return setError(t.nameTaken)
    onJoin(clean)
  }

  return (
    <form className="ct__join" onSubmit={submit}>
      <h2>{t.joinTitle}</h2>
      <p>{t.joinHint}</p>
      <label>
        {t.nameLabel}
        <input className="ct__input" value={name} onChange={(event) => setName(event.target.value)} maxLength={16} autoFocus />
      </label>
      {error && (
        <p className="ct__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="ct__button">
        {t.join}
      </button>
    </form>
  )
}

export default Login
