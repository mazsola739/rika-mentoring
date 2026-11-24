// Flat weather symbols drawn on a 48 × 48 grid. The colours come from the stylesheet (wr-wx__…).
const Sun = ({ x = 24, y = 24, r = 9 }) => (
  <g className="wr-wx__sun">
    <circle cx={x} cy={y} r={r} />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <rect key={angle} x={x - 1.5} y={y - r - 7} width="3" height="5" rx="1.5" transform={`rotate(${angle} ${x} ${y})`} />
    ))}
  </g>
)

const Cloud = ({ dy = 0 }) => (
  <path className="wr-wx__cloud" transform={`translate(0 ${dy})`} d="M14 36a8 8 0 0 1-.6-16 11 11 0 0 1 21.2 2.4A7 7 0 0 1 34 36Z" />
)

const SYMBOLS = {
  clear: <Sun />,
  'partly-cloudy': (
    <>
      <Sun x={18} y={17} r={7} />
      <Cloud dy={4} />
    </>
  ),
  cloudy: <Cloud />,
  rain: (
    <>
      <Cloud dy={-5} />
      {[16, 24, 32].map((x) => (
        <rect key={x} className="wr-wx__rain" x={x - 1.5} y="35" width="3" height="8" rx="1.5" transform={`rotate(15 ${x} 39)`} />
      ))}
    </>
  ),
  snow: (
    <>
      <Cloud dy={-5} />
      {[16, 24, 32].map((x, i) => (
        <circle key={x} className="wr-wx__snow" cx={x} cy={i === 1 ? 42 : 38} r="2.6" />
      ))}
    </>
  ),
}

const WeatherIcon = ({ condition, className = '' }) => (
  <svg className={`wr-wx ${className}`} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    {SYMBOLS[condition] ?? SYMBOLS.cloudy}
  </svg>
)

export default WeatherIcon
