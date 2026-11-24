import { useId } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { itemName } from './data.js'
import { dateOfKey, dayKey, forgottenItems } from './wearLog.js'
import ItemImage from './ItemImage.jsx'
import OutfitThumbs from './OutfitThumbs.jsx'
import WeatherIcon from './WeatherIcon.jsx'

// A short list of pieces with a small picture and a note (how many times, or when last).
const PieceList = ({ items, note }) => {
  const lang = useLang()
  return (
    <ul className="wr-pieces">
      {items.map((item) => (
        <li key={item.id}>
          <ItemImage item={item} className="wr-thumb" />
          <span>
            <strong>{itemName(item, lang)}</strong>
            <small>{note(item)}</small>
          </span>
        </li>
      ))}
    </ul>
  )
}

// The wear log: what was worn on which day, the favourite pieces and the forgotten ones.
const WearLogView = ({ items, log, stats, onRemove }) => {
  const t = useText(TEXT)
  const l = t.log
  const id = useId()

  if (log.length === 0) {
    return (
      <div className="wr-nomatch">
        <h3 className="wr-section-title">{l.emptyTitle}</h3>
        <p>{l.empty}</p>
      </div>
    )
  }

  const today = dayKey()
  const yesterday = dayKey(new Date(Date.now() - 86_400_000))
  const longDate = new Intl.DateTimeFormat(t.locale, { weekday: 'long', month: 'long', day: 'numeric' })
  const shortDate = new Intl.DateTimeFormat(t.locale, { month: 'short', day: 'numeric' })
  const celsius = new Intl.NumberFormat(t.locale, { style: 'unit', unit: 'celsius' })
  const dayLabel = (key) => {
    const date = longDate.format(dateOfKey(key))
    if (key === today) return `${l.today} · ${date}`
    if (key === yesterday) return `${l.yesterday} · ${date}`
    return date
  }

  const mostWorn = items
    .filter((item) => stats[item.id])
    .sort((a, b) => stats[b.id].count - stats[a.id].count)
    .slice(0, 3)
  const forgotten = forgottenItems(items, stats).slice(0, 4)
  const entries = [...log].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="wr-log">
      <p className="wr-count">{l.days(log.length)}</p>

      <div className="wr-log__stats">
        <section aria-labelledby={`${id}-most`}>
          <h3 id={`${id}-most`} className="wr-log__title">
            {l.mostWorn}
          </h3>
          {mostWorn.length ? (
            <PieceList items={mostWorn} note={(item) => l.times(stats[item.id].count)} />
          ) : (
            <p className="wr-muted">{l.noneWorn}</p>
          )}
        </section>
        <section aria-labelledby={`${id}-forgotten`}>
          <h3 id={`${id}-forgotten`} className="wr-log__title">
            {l.forgotten}
          </h3>
          {forgotten.length ? (
            <PieceList
              items={forgotten}
              note={(item) => (stats[item.id] ? l.lastWorn(shortDate.format(dateOfKey(stats[item.id].last))) : t.neverWorn)}
            />
          ) : (
            <p className="wr-muted">{l.noneForgotten}</p>
          )}
        </section>
      </div>

      <section aria-labelledby={`${id}-days`}>
        <h3 id={`${id}-days`} className="wr-section-title">
          {l.daysTitle}
        </h3>
        <ol className="wr-saved">
          {entries.map((entry) => (
            <li key={entry.id} className="wr-saved__card">
              <OutfitThumbs ids={entry.items} items={items} />
              <div className="wr-saved__info">
                <strong>{dayLabel(entry.date)}</strong>
                {entry.outfitName && <small>{entry.outfitName}</small>}
                {entry.weather && (
                  <small className="wr-log__weather">
                    <WeatherIcon condition={entry.weather.condition} />
                    {entry.weather.city} · {celsius.format(entry.weather.temperature)} · {t.weather.conditions[entry.weather.condition]}
                  </small>
                )}
              </div>
              <button
                type="button"
                className="wr-link"
                onClick={() => onRemove(entry.id)}
                aria-label={`${t.remove}: ${longDate.format(dateOfKey(entry.date))}`}
              >
                {t.remove}
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export default WearLogView
