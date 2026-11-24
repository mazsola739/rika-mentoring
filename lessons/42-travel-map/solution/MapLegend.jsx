import { useText } from '@shared/i18n.js'
import { STATUSES } from './places.js'
import { TEXT } from './text.js'

// What the pins and the coloured islands mean.
const MapLegend = () => {
  const t = useText(TEXT)

  return (
    <div className="tm-legend" role="group" aria-label={t.legend.title}>
      {STATUSES.map((status) => (
        <span key={status} className="tm-legend__item" style={{ '--pin': `var(--tm-${status})` }}>
          <span className="tm-legend__pin" aria-hidden="true" />
          {t.statuses[status]}
        </span>
      ))}
      <span className="tm-legend__item">
        <span className="tm-legend__island tm-legend__island--been" aria-hidden="true" />
        {t.legend.islandBeen}
      </span>
      <span className="tm-legend__item">
        <span className="tm-legend__island tm-legend__island--want" aria-hidden="true" />
        {t.legend.islandWant}
      </span>
    </div>
  )
}

export default MapLegend
