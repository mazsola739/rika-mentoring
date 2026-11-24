import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// Letters and digits that are easy to read out loud (no 0/O or 1/I).
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newRoomCode = () =>
  Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('')

// A link like …?room=K7QX fills in the code (the "Open a second tab" button makes such a link).
const codeFromAddress = () => new URLSearchParams(window.location.search).get('room')?.toUpperCase() ?? ''

// The form for joining a room: your name and the room code. onJoin gets { name, code }.
// `notice` is a message from the last try, for example "this room is full".
const JoinRoomForm = ({ notice, onJoin }) => {
  const t = useText(TEXT)
  const [name, setName] = useState('')
  const [code, setCode] = useState(() => codeFromAddress() || newRoomCode())
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanCode = code.replace(/\s+/g, '').toUpperCase()
    if (!cleanName) return setError(t.nameMissing)
    if (!/^[A-Z0-9]{3,12}$/.test(cleanCode)) return setError(t.codeInvalid)
    setError('')
    onJoin({ name: cleanName, code: cleanCode })
  }

  return (
    <form className="sw-join" onSubmit={handleSubmit} noValidate>
      <p className="sw-muted">{t.roomIntro}</p>
      {notice && (
        <p className="sw-error" role="alert">
          {notice}
        </p>
      )}
      <label className="field">
        <span>{t.yourName}</span>
        <input className="input" value={name} maxLength={20} autoComplete="nickname" onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span>{t.roomCode}</span>
        <input
          className="input sw-code-input"
          value={code}
          maxLength={12}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
        />
      </label>
      {error && (
        <p className="sw-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn">
        {t.join}
      </button>
    </form>
  )
}

export default JoinRoomForm
