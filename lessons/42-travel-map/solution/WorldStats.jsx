import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// Islands and regions: how many you have visited, region by region. Every island is a button
// that shows it on the map.
const WorldStats = ({ stats, onShowIsland }) => {
  const lang = useLang()
  const w = useText(TEXT).world

  return (
    <section className="tm-world" aria-labelledby="tm-world-title">
      <h3 id="tm-world-title" className="tm-title">
        {w.title}
      </h3>
      <dl className="tm-tiles tm-tiles--two">
        <div className="tm-tile">
          <dt>{w.islandsVisited}</dt>
          <dd>
            {stats.islandsVisited} <small>{w.outOf(stats.islands)}</small>
          </dd>
        </div>
        <div className="tm-tile">
          <dt>{w.regionsVisited}</dt>
          <dd>
            {stats.regionsVisited} <small>{w.outOf(stats.regions.length)}</small>
          </dd>
        </div>
      </dl>

      <ul className="tm-regions">
        {stats.regions.map((region) => (
          <li key={region.id} className="tm-region">
            <div className="tm-region__head">
              <strong>{region.name[lang]}</strong>
              <span>{w.regionLine(region.visited, region.islands.length)}</span>
            </div>
            <span className="tm-progress__bar" aria-hidden="true">
              <span style={{ width: `${(region.visited / region.islands.length) * 100}%` }} />
            </span>
            <ul className="tm-islands">
              {region.islands.map((island) => {
                const status = island.status ?? 'none'
                return (
                  <li key={island.id}>
                    <button type="button" className={`tm-island tm-island--${status}`} onClick={() => onShowIsland(island.id)}>
                      {island.name[lang]}
                      <span className="visually-hidden">, {w.islandStatus[status]}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>
      {stats.inCloudSea > 0 && <p className="tm-hint">{w.cloudSea(stats.inCloudSea)}</p>}
    </section>
  )
}

export default WorldStats
