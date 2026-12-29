import { useRef } from 'react'
import { ISLANDS, MAP_H, MAP_W, blobPath, regionById } from '../world.js'

// The shapes never change, so draw their outlines once.
const PATHS = Object.fromEntries(ISLANDS.map((island, i) => [island.id, blobPath(island.cx, island.cy, island.r, i + 1)]))
const PIN = 'M0 0C-10-12-14-18-14-24a14 14 0 1 1 28 0c0 6-4 12-14 24z'

const WorldMap = ({ places, selected, picking, scale, summary, t, onSelect, onPick }) => {
  const svgRef = useRef(null)

  // Turn a click on the screen into a point on the map: the browser knows how the map was scaled to fit.
  const click = (event) => {
    if (!picking) return
    const svg = svgRef.current
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const spot = point.matrixTransform(svg.getScreenCTM().inverse())
    onPick(spot.x, spot.y)
  }

  return (
    <div className="trip__scroll">
      <svg
        ref={svgRef}
        className={picking ? 'trip__map is-picking' : 'trip__map'}
        style={{ width: `${scale * 100}%` }}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        role="img"
        aria-label={t.map}
        onClick={click}
      >
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfe8f3" />
            <stop offset="1" stopColor="#a9d3e6" />
          </linearGradient>
        </defs>
        <rect width={MAP_W} height={MAP_H} fill="url(#sea)" />

        {ISLANDS.map((island) => {
          const region = regionById(island.region)
          const regionSeen = summary.regionIds.has(region.id)
          return (
            <g key={island.id}>
              <path d={PATHS[island.id]} fill={regionSeen ? region.color : '#e3ebe4'} stroke={summary.islandIds.has(island.id) ? '#1c2333' : '#b8c6bb'} strokeWidth={summary.islandIds.has(island.id) ? 2.5 : 1.5} />
              <text x={island.cx} y={island.cy + island.r + 14} textAnchor="middle" className="trip__label">
                {island.name}
              </text>
            </g>
          )
        })}

        {places.map((place) => (
          <g
            key={place.id}
            transform={`translate(${place.x} ${place.y})`}
            className={place.id === selected ? 'trip__pin is-selected' : 'trip__pin'}
            role="button"
            tabIndex={0}
            aria-label={place.name}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(place.id)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect(place.id)
              }
            }}
          >
            <path d={PIN} fill={place.status === 'been' ? '#017b6b' : '#f70677'} stroke="#fff" strokeWidth="2" />
            <circle cx="0" cy="-24" r="5" fill="#fff" />
          </g>
        ))}
      </svg>
    </div>
  )
}

export default WorldMap
