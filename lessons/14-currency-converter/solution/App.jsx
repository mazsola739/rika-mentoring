import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import CurrencySelect from './components/CurrencySelect.jsx'
import { useLocalStorage } from './useLocalStorage.js'
import { useRates } from './useRates.js'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  const [amount, setAmount] = useState('100')
  const [from, setFrom] = useState('EUR')
  const [to, setTo] = useState('HUF')
  const [favorites, setFavorites] = useLocalStorage('currency-favorites', [])
  const { rates, date, loading, stale, error, reload } = useRates(from)

  const rate = from === to ? 1 : rates?.[to]
  const result = rate === undefined || rate === null ? null : Number(amount) * rate
  const pair = `${from}-${to}`
  const isFavorite = favorites.includes(pair)

  const swap = () => {
    setFrom(to)
    setTo(from)
  }
  const saveFavorite = () => setFavorites([...favorites, pair])
  const applyPair = (value) => {
    const [a, b] = value.split('-')
    setFrom(a)
    setTo(b)
  }

  return (
    <main className="currency">
      <h1 className="currency__title">{t.title}</h1>

      <div className="currency__card">
        <label className="currency__field">
          {t.amount}
          <input
            className="currency__input"
            type="number"
            min="0"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>

        <div className="currency__row">
          <CurrencySelect label={t.from} value={from} onChange={setFrom} />
          <button type="button" className="currency__swap" aria-label={t.swap} onClick={swap}>
            ⇄
          </button>
          <CurrencySelect label={t.to} value={to} onChange={setTo} />
        </div>

        {error && (
          <p className="currency__error">
            {t.failed(error)}{' '}
            <button type="button" className="currency__chip" onClick={reload}>
              {t.retry}
            </button>
          </p>
        )}
        {result === null && loading && <p className="currency__status">{t.loading}</p>}
        {result !== null && (
          <>
            <p className="currency__result">
              {result.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}
            </p>
            <p className="currency__note">{t.rate(from, to, rate.toFixed(4))}</p>
            {date && <p className="currency__note">{stale ? t.stale(date) : t.updated(date)}</p>}
          </>
        )}
      </div>

      <section className="currency__card">
        <h2 className="currency__note">{t.favorites}</h2>
        <div className="currency__favorites">
          {favorites.length === 0 && <span className="currency__note">{t.noFavorites}</span>}
          {favorites.map((value) => (
            <button key={value} type="button" className="currency__chip" onClick={() => applyPair(value)}>
              {value.replace('-', ' → ')}
            </button>
          ))}
        </div>
        <button type="button" className="currency__button currency__button--ghost" disabled={isFavorite || from === to} onClick={saveFavorite}>
          {isFavorite ? t.saved : t.save}
        </button>
      </section>
    </main>
  )
}

export default App
