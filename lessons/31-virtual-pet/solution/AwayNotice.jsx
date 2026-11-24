import formatDuration, { localeOf } from './formatDuration.js'

// "While you were away for 3 hours, Mochi got hungry and got sleepy." Built from restore()'s `away` summary.
const AwayNotice = ({ away, name, lang, onDismiss, t }) => {
  const duration = formatDuration(away.ms, lang)
  const changes = [
    ...away.drops.map((key) => t.awayChanges[key]),
    ...(away.wokeUp ? [t.awayChanges.woke] : []),
    ...(away.grewTo ? [t.awayChanges[away.grewTo]] : []),
  ]
  // Intl.ListFormat joins the list the way each language does: "a, b and c" / "a, b és c".
  const list = new Intl.ListFormat(localeOf(lang), { type: 'conjunction' }).format(changes)

  return (
    <div className="vp-away" role="status">
      <p>{changes.length ? t.away(duration, name, list) : t.awayFine(duration, name)}</p>
      <button type="button" className="btn btn--ghost" onClick={onDismiss}>
        {t.dismiss}
      </button>
    </div>
  )
}

export default AwayNotice
