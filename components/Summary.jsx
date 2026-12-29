import { useState } from 'react'
import { shareUrl } from '../share.js'

const Summary = ({ places, summary, t }) => {
  const [copied, setCopied] = useState(false)
  const url = shareUrl(places)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // no clipboard here: the text field below can still be selected by hand
    }
  }

  return (
    <section className="trip__card">
      <h2 className="trip__heading">{t.stats}</h2>
      <div className="trip__numbers">
        <div>
          <strong>
            {summary.islands}/{summary.islandsTotal}
          </strong>
          <span>{t.islandsSeen}</span>
        </div>
        <div>
          <strong>
            {summary.regions}/{summary.regionsTotal}
          </strong>
          <span>{t.regionsSeen}</span>
        </div>
        <div>
          <strong>{summary.been}</strong>
          <span>{t.placesBeen}</span>
        </div>
        <div>
          <strong>{summary.want}</strong>
          <span>{t.placesWant}</span>
        </div>
      </div>
      <h3 className="trip__subheading">{t.share}</h3>
      <p className="trip__meta">{t.shareHint}</p>
      <div className="trip__form">
        <input className="trip__input" readOnly value={url} aria-label={t.share} onFocus={(event) => event.target.select()} />
        <button type="button" className="trip__button" onClick={copy}>
          {copied ? t.copied : t.copy}
        </button>
      </div>
    </section>
  )
}

export default Summary
