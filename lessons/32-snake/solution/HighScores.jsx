import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// The saved high score list. `latest` is the place of the game that has just ended (0 = none).
const HighScores = ({ scores, latest, onClear }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const dateFormat = new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <section className="sn-scores" aria-labelledby="sn-scores-title">
      <h2 id="sn-scores-title" className="sn-side__title">
        {t.scores.title}
      </h2>
      {scores.length === 0 ? (
        <p className="sn-scores__empty">{t.scores.empty}</p>
      ) : (
        <ol className="sn-scores__list">
          {scores.map((entry, i) => (
            <li key={entry.date} className={i + 1 === latest ? 'is-latest' : undefined}>
              <span className="sn-scores__place" aria-hidden="true">
                {i + 1}.
              </span>
              <span className="sn-scores__main">
                <span className="sn-scores__top">
                  <strong>{t.scores.points(entry.score)}</strong>
                  {i + 1 === latest && <span className="sn-scores__badge">{t.scores.latest}</span>}
                </span>
                <small>
                  {t.levels[entry.level] ?? entry.level} ·{' '}
                  <time dateTime={new Date(entry.date).toISOString()}>{dateFormat.format(entry.date)}</time>
                </small>
              </span>
            </li>
          ))}
        </ol>
      )}
      <button type="button" className="btn btn--ghost sn-scores__clear" onClick={onClear} disabled={scores.length === 0}>
        {t.scores.clear}
      </button>
    </section>
  )
}

export default HighScores
