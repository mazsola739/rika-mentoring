import { tx } from './text.js'

// What the care guide (care.json) says about a plant's species, folded away on the card.
const CareInfo = ({ species, lang, t }) => {
  const c = t.care

  return (
    <details className="pc-care">
      <summary>{c.title}</summary>
      <dl>
        <div>
          <dt>{c.light}</dt>
          <dd>{c.lights[species.light]}</dd>
        </div>
        <div>
          <dt>{c.air}</dt>
          <dd>{c.humidity[species.humidity]}</dd>
        </div>
        <div>
          <dt>{c.water}</dt>
          <dd>{t.every(species.waterEvery)}</dd>
        </div>
      </dl>
      <p>{tx(species.tip, lang)}</p>
    </details>
  )
}

export default CareInfo
