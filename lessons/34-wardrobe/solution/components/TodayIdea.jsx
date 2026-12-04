import { useEffect, useState } from 'react'
import { fakeFetch } from '@shared/fake-server/fakeApi.js'
import { useText } from '@shared/i18n.js'
import { suggest } from '../suggest.js'
import { TEXT } from '../text.js'
import { Picture } from './Piece.jsx'

const CITIES = ['Budapest', 'London', 'Tokyo', 'New York', 'Sydney', 'Oslo']

const TodayIdea = ({ items, onWear }) => {
  const t = useText(TEXT)
  const [city, setCity] = useState('Budapest')
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(false)
  const [idea, setIdea] = useState(null)

  useEffect(() => {
    let ignore = false
    setWeather(null)
    setError(false)
    fakeFetch(`/api/weather?city=${encodeURIComponent(city)}`)
      .then((res) => res.json())
      .then((data) => !ignore && setWeather(data))
      .catch(() => !ignore && setError(true))
    return () => {
      ignore = true
    }
  }, [city])

  useEffect(() => {
    setIdea(weather ? suggest(items, weather) : null)
  }, [weather, items])

  return (
    <section className="wardrobe__card">
      <h2 className="wardrobe__heading">{t.today}</h2>
      <div className="wardrobe__idea-bar">
        <select className="wardrobe__select" value={city} onChange={(event) => setCity(event.target.value)} aria-label={t.city}>
          {CITIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {weather && <p className="wardrobe__weather">{t.weather(weather.current.temp, t.skies[weather.current.sky])}</p>}
        {!weather && !error && <p className="wardrobe__weather">{t.loading}</p>}
        {error && <p className="wardrobe__error">{t.failed}</p>}
      </div>
      {weather && !idea && <p className="wardrobe__meta">{t.nothing}</p>}
      {idea && (
        <>
          <ul className="wardrobe__grid">
            {idea.map((item) => (
              <li key={item.id} className="wardrobe__piece">
                <Picture item={item} />
                <span className="wardrobe__label">{item.name}</span>
              </li>
            ))}
          </ul>
          <div className="wardrobe__idea-bar">
            <button type="button" className="wardrobe__button wardrobe__button--ghost" onClick={() => setIdea(suggest(items, weather))}>
              {t.another}
            </button>
            <button type="button" className="wardrobe__button" onClick={() => onWear(idea.map((item) => item.id))}>
              {t.wearIt}
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default TodayIdea
