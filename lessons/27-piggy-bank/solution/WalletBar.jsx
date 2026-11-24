import { useRef, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { CURRENCY_CODES } from './currencies.js'
import useFormatters from './useFormatters.js'
import { TEXT, tx } from './text.js'

const WalletForm = ({ onCreate, onCancel }) => {
  const t = useText(TEXT)
  const fmt = useFormatters()
  const [name, setName] = useState('')
  const [currency, setCurrency] = useState('EUR')
  const [submitted, setSubmitted] = useState(false)

  const error = name.trim() ? undefined : t.wallets.errors.name
  const w = t.wallets

  const submit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (error) {
      e.currentTarget.elements.walletName.focus()
      return
    }
    onCreate({ id: crypto.randomUUID(), name: name.trim(), currency, goal: null })
  }

  return (
    <form className="pb-card pb-wallet-form" onSubmit={submit} noValidate>
      <div className="pb-form__row">
        <label className="field">
          <span>{w.name}</span>
          <input
            className="input"
            name="walletName"
            maxLength={30}
            autoFocus
            placeholder={w.namePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={submitted && Boolean(error)}
            aria-describedby={submitted && error ? 'pb-err-wallet' : undefined}
          />
          {submitted && error && (
            <small id="pb-err-wallet" className="pb-error">
              {error}
            </small>
          )}
        </label>
        <label className="field">
          <span>{w.currency}</span>
          <select className="input" name="walletCurrency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {code} – {fmt.currencyName(code)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="pb-row">
        <button type="submit" className="btn">
          {w.create}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          {w.cancel}
        </button>
      </div>
    </form>
  )
}

// The wallet switcher: one pressed chip per wallet, and a button that opens the new-wallet form.
const WalletBar = ({ wallets, activeId, dispatch }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const [adding, setAdding] = useState(false)
  const addButton = useRef(null)

  // Closing the form puts the keyboard focus back on the button that opened it.
  const close = () => {
    setAdding(false)
    addButton.current?.focus()
  }

  return (
    <section className="pb-wallets" aria-label={t.wallets.label}>
      <div className="pb-chips">
        {wallets.map((wallet) => (
          <button
            key={wallet.id}
            type="button"
            className="chip"
            aria-pressed={wallet.id === activeId}
            onClick={() => dispatch({ type: 'walletSelected', id: wallet.id })}
          >
            {tx(wallet.name, lang)}
            <span className="pb-chip__code">{wallet.currency}</span>
          </button>
        ))}
        <button
          ref={addButton}
          type="button"
          className="chip pb-chip--add"
          aria-expanded={adding}
          onClick={() => setAdding((open) => !open)}
        >
          <span aria-hidden="true">+</span> {t.wallets.new}
        </button>
      </div>

      {adding && (
        <WalletForm
          onCancel={close}
          onCreate={(wallet) => {
            dispatch({ type: 'walletAdded', wallet })
            close()
          }}
        />
      )}
    </section>
  )
}

export default WalletBar
