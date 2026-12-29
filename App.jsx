import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import { generatePassword, poolSize } from './generate.js'
import { strengthOf } from './strength.js'
import { TEXT } from './text.js'

const DEFAULT_OPTIONS = { lower: true, upper: true, numbers: true, symbols: false }

function App() {
  const t = useText(TEXT)
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [password, setPassword] = useState(() => generatePassword(16, DEFAULT_OPTIONS))
  const [copied, setCopied] = useState(false)

  const chosen = Object.keys(options).filter((key) => options[key])
  const level = strengthOf(length, poolSize(options))

  const update = (nextLength, nextOptions) => {
    setLength(nextLength)
    setOptions(nextOptions)
    setPassword(generatePassword(nextLength, nextOptions))
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="pw">
      <h1 className="pw__title">{t.title}</h1>

      <div className="pw__top">
        <output className="pw__output">{password}</output>
        <button type="button" className="pw__copy" onClick={copy}>
          {copied ? t.copied : t.copy}
        </button>
      </div>

      <div className="pw__meter" data-level={level} role="img" aria-label={t.strength[level]}>
        {[1, 2, 3, 4].map((n) => (
          <i key={n} className={n <= level ? 'is-on' : ''} />
        ))}
      </div>

      <label className="pw__row">
        {t.length}: {length}
        <input
          type="range"
          min="6"
          max="40"
          value={length}
          onChange={(event) => update(Number(event.target.value), options)}
        />
      </label>

      <fieldset className="pw__options">
        <legend>{t.characters}</legend>
        {Object.keys(t.options).map((key) => (
          <label key={key} className="pw__option">
            <input
              type="checkbox"
              checked={options[key]}
              disabled={options[key] && chosen.length === 1}
              onChange={() => update(length, { ...options, [key]: !options[key] })}
            />
            {t.options[key]}
          </label>
        ))}
      </fieldset>

      <button type="button" className="pw__generate" onClick={() => setPassword(generatePassword(length, options))}>
        {t.generate}
      </button>
      <p className="pw__status" role="status">
        {chosen.length === 1 ? t.last : ''}
      </p>
    </main>
  )
}

export default App
