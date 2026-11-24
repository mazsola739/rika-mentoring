import { MIN_DAYS, compareMood, exercised, sleptEnough } from './stats.js'

const CLOSE = 0.3 // a smaller difference counts as "about the same"

// One group's average mood as a bar out of 5, with the number next to it.
const GroupBar = ({ label, group, fmt, t }) => (
  <div className="md-bar">
    <span className="md-bar__label">
      {label} <small>({t.days(group.days)})</small>
    </span>
    <span className="md-bar__track" aria-hidden="true">
      <span className="md-bar__fill" style={{ width: `${(group.average / 5) * 100}%` }} />
    </span>
    <strong className="md-bar__value">{fmt.decimal(group.average)}</strong>
  </div>
)

// Average mood with and without one habit, then the difference in one plain sentence.
const Comparison = ({ text, result, fmt, t }) => {
  const ready = result.yes.days >= MIN_DAYS && result.no.days >= MIN_DAYS
  if (!ready) {
    return (
      <div className="md-compare">
        <h4>{text.title}</h4>
        <p className="md-muted">{text.needMore(MIN_DAYS)}</p>
      </div>
    )
  }
  const difference = result.yes.average - result.no.average
  let sentence = text.same
  if (Math.abs(difference) >= CLOSE) sentence = text.differs(fmt.decimal(Math.abs(difference)), difference > 0)
  return (
    <div className="md-compare">
      <h4>{text.title}</h4>
      <GroupBar label={text.yes} group={result.yes} fmt={fmt} t={t} />
      <GroupBar label={text.no} group={result.no} fmt={fmt} t={t} />
      <p className="md-compare__sentence">{sentence}</p>
    </div>
  )
}

// Correlations: does the mood tend to be better after enough sleep, or on days with exercise?
// Two groups of days per question, compared by their average mood.
const Correlations = ({ entries, fmt, t }) => {
  const list = Object.values(entries)
  const c = t.correlations
  return (
    <section className="md-card md-correlations" aria-labelledby="md-corr-title">
      <h3 id="md-corr-title">{c.title}</h3>
      <p className="md-muted">{c.intro}</p>
      <Comparison text={c.sleep} result={compareMood(list, sleptEnough)} fmt={fmt} t={t} />
      <Comparison text={c.exercise} result={compareMood(list, exercised)} fmt={fmt} t={t} />
      <p className="md-muted">{c.caveat(list.length)}</p>
    </section>
  )
}

export default Correlations
