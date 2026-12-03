import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Gallery from './components/Gallery.jsx'
import Picture from './components/Picture.jsx'
import { useApod } from './apod.js'
import { randomDate, shiftDate, todayISO } from './dates.js'
import { useLocalStorage } from './useLocalStorage.js'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  const [date, setDate] = useState(todayISO)
  const [favorites, setFavorites] = useLocalStorage('space-favorites', [])
  const { data, loading, error, reload } = useApod(date)

  const today = todayISO()
  const isFavorite = favorites.some((item) => item.date === date)
  const toggleFavorite = () =>
    setFavorites(isFavorite ? favorites.filter((item) => item.date !== date) : [...favorites, { date, title: data.title }])
  const goTo = (value) => value && value <= today && setDate(value)

  return (
    <main className="space">
      <h1 className="space__title">{t.title}</h1>

      <div className="space__bar">
        <label className="space__field">
          {t.date}
          <input className="space__input" type="date" max={today} value={date} onChange={(event) => goTo(event.target.value)} />
        </label>
        <button type="button" className="space__button space__button--ghost" aria-label={t.prev} onClick={() => goTo(shiftDate(date, -1))}>
          ←
        </button>
        <button type="button" className="space__button space__button--ghost" disabled={date >= today} aria-label={t.next} onClick={() => goTo(shiftDate(date, 1))}>
          →
        </button>
        <button type="button" className="space__button space__button--ghost" onClick={() => setDate(randomDate())}>
          {t.random}
        </button>
      </div>

      {loading && !data && <p className="space__status">{t.loading}</p>}
      {error && (
        <p className="space__error">
          {t.failed(error)}{' '}
          <button type="button" className="space__chip" onClick={reload}>
            {t.retry}
          </button>
        </p>
      )}
      {data && (
        <article className="space__card">
          <Picture item={data} />
          <h2 className="space__name">{data.title}</h2>
          <p className="space__date">{data.date}</p>
          <p className="space__text">{data.explanation}</p>
          <button type="button" className="space__button space__button--ghost" onClick={toggleFavorite}>
            {isFavorite ? t.saved : t.save}
          </button>
        </article>
      )}

      <section className="space__card">
        <h2 className="space__name">{t.favorites}</h2>
        <div className="space__chips">
          {favorites.length === 0 && <span className="space__status">{t.noFavorites}</span>}
          {favorites.map((item) => (
            <button key={item.date} type="button" className="space__chip" onClick={() => setDate(item.date)}>
              {item.date} · {item.title}
            </button>
          ))}
        </div>
      </section>

      <Gallery date={date} />
    </main>
  )
}

export default App
