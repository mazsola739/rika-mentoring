import { useId, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import useFetch from './useFetch.js'
import { CITIES_URL, weatherTips } from './weather.js'
import WeatherIcon from './WeatherIcon.jsx'

// The current weather, or why it is not here: loading, an unknown city, too many requests, no answer.
const WeatherReport = ({ weather, city, cities, onCity }) => {
  const t = useText(TEXT)
  const w = t.weather
  const number = (n, unit) => new Intl.NumberFormat(t.locale, { style: 'unit', unit, maximumFractionDigits: 0 }).format(n)

  if (weather.status === 'loading') {
    return (
      <div className="wr-weather is-loading">
        <span className="wr-weather__skeleton" aria-hidden="true" />
        <p>{w.loading(city)}</p>
      </div>
    )
  }

  if (weather.status === 'error') {
    const status = weather.error.status
    const message = status === 404 ? w.notFound(city) : status === 429 ? w.tooMany : status === 400 ? w.noCity : w.failed
    return (
      <div className="wr-weather is-error">
        <p>{message}</p>
        {status === 404 && cities.length > 0 ? (
          <div className="wr-weather__cities">
            <span>{w.tryCity}</span>
            {cities.map((name) => (
              <button key={name} type="button" className="chip" onClick={() => onCity(name)}>
                {name}
              </button>
            ))}
          </div>
        ) : (
          status !== 400 && (
            <button type="button" className="btn btn--ghost wr-small" onClick={weather.retry}>
              {w.retry}
            </button>
          )
        )}
      </div>
    )
  }

  if (weather.status !== 'success') return null
  const data = weather.data
  const time = new Intl.DateTimeFormat(t.locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(data.updatedAt))
  const tips = weatherTips(data)

  return (
    <div className="wr-weather">
      <WeatherIcon condition={data.condition} className="wr-weather__icon" />
      <div className="wr-weather__main">
        <p className="wr-weather__temp">
          <strong>{number(data.temperature, 'celsius')}</strong> {w.conditions[data.condition]}
        </p>
        <p className="wr-weather__details">
          {w.feelsLike} {number(data.feelsLike, 'celsius')} · {w.wind} {number(data.windKph, 'kilometer-per-hour')} · {w.humidity}{' '}
          {number(data.humidity, 'percent')}
        </p>
        <p className="wr-weather__updated">
          {data.city} · {w.updated(time)}
          <button type="button" className="wr-link" onClick={weather.retry}>
            {w.refresh}
          </button>
        </p>
      </div>
      {tips.length > 0 && (
        <ul className="wr-tips">
          {tips.map((tip) => (
            <li key={tip}>{w.tips[tip]}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

// "What should I wear today?": a city, its current weather from the weather API, and a suggestion button.
// seasonList: the seasons that fit today, as text ("spring, autumn and all-year").
const WeatherPanel = ({ city, onCity, weather, seasonList, onSuggest, canSuggest }) => {
  const t = useText(TEXT)
  const w = t.weather
  const id = useId()
  const [draft, setDraft] = useState(city)
  const cities = useFetch(CITIES_URL)
  const cityNames = cities.status === 'success' ? cities.data.cities : []

  const chooseCity = (name) => {
    setDraft(name)
    // The same city again means "check again".
    if (name.toLowerCase() === city.toLowerCase()) weather.retry()
    else onCity(name)
  }

  const submit = (event) => {
    event.preventDefault()
    const name = draft.trim()
    if (name) chooseCity(name)
  }

  const date = new Intl.DateTimeFormat(t.locale, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

  return (
    <section className="wr-today" aria-labelledby={`${id}-title`}>
      <div className="wr-today__head">
        <h3 id={`${id}-title`}>{w.title}</h3>
        <p>{date}</p>
      </div>

      <form className="wr-city" onSubmit={submit}>
        <label className="field">
          <span>{w.city}</span>
          <input
            className="input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            list={`${id}-cities`}
            autoComplete="off"
            maxLength={40}
          />
        </label>
        <datalist id={`${id}-cities`}>
          {cityNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <button type="submit" className="btn btn--ghost" disabled={!draft.trim()}>
          {w.show}
        </button>
      </form>

      <div aria-live="polite" aria-busy={weather.status === 'loading'}>
        <WeatherReport weather={weather} city={city} cities={cityNames} onCity={chooseCity} />
      </div>

      <div className="wr-today__suggest">
        <p className="wr-today__fit">{weather.status === 'success' ? w.fit(seasonList) : w.calendarFit(seasonList)}</p>
        <button type="button" className="btn" onClick={onSuggest} disabled={!canSuggest}>
          {w.suggest}
        </button>
      </div>
    </section>
  )
}

export default WeatherPanel
