const STARS = [[30, 24], [70, 50], [110, 18], [150, 40], [190, 14], [230, 52], [270, 22], [310, 44], [350, 16], [380, 56], [50, 80], [330, 84]]

const BUILDINGS = [
  { x: 0, w: 60, h: 90 },
  { x: 60, w: 44, h: 130 },
  { x: 104, w: 70, h: 100 },
  { x: 174, w: 50, h: 150 },
  { x: 224, w: 66, h: 110 },
  { x: 290, w: 48, h: 140 },
  { x: 338, w: 62, h: 95 },
]

const Stars = () =>
  STARS.map(([x, y], i) => <circle key={i} className="room__star" cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.2} fill="#fff" />)

const City = () => (
  <>
    <defs>
      <linearGradient id="sky-city" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070b1a" />
        <stop offset="1" stopColor="#3b2a7a" />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill="url(#sky-city)" />
    <Stars />
    <circle cx="320" cy="44" r="18" fill="#fff4d6" />
    <circle cx="328" cy="40" r="16" fill="#1d1745" />
    {BUILDINGS.map((b) => (
      <g key={b.x}>
        <rect x={b.x} y={220 - b.h} width={b.w} height={b.h} fill="#0d1230" />
        <g className="room__window-light" fill="#feb800">
          {Array.from({ length: Math.floor(b.w / 14) }, (_, column) =>
            Array.from({ length: Math.floor(b.h / 20) }, (_, row) =>
              (b.x + column * 7 + row * 13) % 3 === 0 ? null : <rect key={`${column}-${row}`} x={b.x + 7 + column * 14} y={220 - b.h + 8 + row * 20} width="7" height="10" />,
            ),
          )}
        </g>
      </g>
    ))}
  </>
)

const TREES = [20, 52, 96, 140, 178, 226, 262, 300, 346, 380]

const Forest = () => (
  <>
    <defs>
      <linearGradient id="sky-forest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#083f58" />
        <stop offset="1" stopColor="#017b6b" />
      </linearGradient>
    </defs>
    <rect width="400" height="220" fill="url(#sky-forest)" />
    <Stars />
    <circle cx="80" cy="50" r="20" fill="#fff4d6" />
    <path d="M0 170 Q100 120 200 160 T400 150 V220 H0 Z" fill="#06404a" />
    <path d="M0 190 Q120 150 240 185 T400 175 V220 H0 Z" fill="#042a33" />
    {TREES.map((x, i) => (
      <path key={x} d={`M${x} ${200 - (i % 3) * 8} l-16 40 h32 z M${x} ${176 - (i % 3) * 8} l-12 32 h24 z`} fill="#031d24" />
    ))}
    <g className="room__window-light" fill="#feb800">
      {[[60, 150], [130, 168], [210, 140], [290, 160], [350, 145]].map(([x, y]) => (
        <circle key={x} className="room__star" cx={x} cy={y} r="2.4" />
      ))}
    </g>
  </>
)

// The picture behind everything: a night city or a forest, drawn in SVG. The windows glow brighter while the music plays.
const Scene = ({ theme, playing }) => (
  <svg className={playing ? 'room__scene is-playing' : 'room__scene'} viewBox="0 0 400 220" role="img" aria-hidden="true">
    {theme === 'forest' ? <Forest /> : <City />}
  </svg>
)

export default Scene
