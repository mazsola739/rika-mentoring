// The pet, drawn from simple SVG shapes. The face and the pose follow the mood, the antennae and
// the tail follow the growth stage, and the CSS classes (is-happy, is-baby…) add the motion.
const INK = '#070B1A'
const PINK = '#F70677'
const GOLD = '#FEB800'
const SKY = '#0197D8'
const GREEN = '#017B6B'

// Darkens a hex colour by `amount` (0–1), for the feet, the arms and the antennae.
const shade = (hex, amount) => {
  const n = parseInt(hex.slice(1), 16)
  const channel = (shift) => Math.round(((n >> shift) & 255) * (1 - amount))
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`
}

const Eyes = ({ mood }) => {
  const stroke = { fill: 'none', stroke: INK, strokeWidth: 5, strokeLinecap: 'round' }
  if (mood === 'happy') {
    return (
      <g>
        <path d="M84 114 Q95 101 106 114" {...stroke} />
        <path d="M134 114 Q145 101 156 114" {...stroke} />
      </g>
    )
  }
  if (mood === 'sleeping') {
    return (
      <g>
        <path d="M84 112 Q95 121 106 112" {...stroke} />
        <path d="M134 112 Q145 121 156 112" {...stroke} />
      </g>
    )
  }
  if (mood === 'tired') {
    return (
      <g>
        <path d="M85 110 A10 10 0 0 0 105 110 Z" fill={INK} />
        <path d="M135 110 A10 10 0 0 0 155 110 Z" fill={INK} />
        <path d="M83 110 H107 M133 110 H157" {...stroke} strokeWidth={3.5} />
      </g>
    )
  }
  const r = mood === 'hungry' ? 11 : 9
  return (
    <g className="vp-eyes--open">
      <circle cx="95" cy="112" r={r} fill={INK} />
      <circle cx="145" cy="112" r={r} fill={INK} />
      <circle cx="98.5" cy="108" r="3.2" fill="#fff" />
      <circle cx="148.5" cy="108" r="3.2" fill="#fff" />
      {/* sad brows: higher in the middle */}
      {mood === 'sad' && <path d="M82 99 L104 92 M158 99 L136 92" {...stroke} strokeWidth={4} />}
    </g>
  )
}

const Mouth = ({ mood }) => {
  const stroke = { fill: 'none', stroke: INK, strokeWidth: 4.5, strokeLinecap: 'round' }
  switch (mood) {
    case 'happy':
      return (
        <g>
          <path d="M101 133 Q120 160 139 133 Z" fill={INK} strokeLinejoin="round" />
          <ellipse cx="120" cy="146" rx="8" ry="4.5" fill={PINK} />
        </g>
      )
    case 'hungry':
      return <ellipse cx="120" cy="141" rx="7" ry="8.5" fill={INK} />
    case 'sad':
      return <path d="M106 146 Q120 134 134 146" {...stroke} />
    case 'tired':
      return <path d="M107 141 Q113.5 137 120 141 Q126.5 145 133 141" {...stroke} />
    case 'sleeping':
      return <ellipse cx="120" cy="140" rx="4.5" ry="3.5" fill={INK} />
    default:
      return <path d="M106 136 Q120 147 134 136" {...stroke} />
  }
}

// A baby has a little sprout, a youngster short antennae, a grown-up long ones.
// Tired or asleep, the antennae droop. Each shape is the left antenna: [path, tip x, tip y, tip size].
const ANTENNA = {
  child: { up: ['M100 70 Q95 54 92 44', 92, 44, 7], down: ['M100 70 Q88 60 80 64', 80, 64, 7] },
  adult: { up: ['M100 70 Q92 46 84 32', 84, 32, 9], down: ['M100 70 Q84 56 70 62', 70, 62, 9] },
}

const Antennae = ({ stage, droopy, color, tip }) => {
  const stem = shade(color, 0.25)
  if (stage === 'baby') {
    const [d, x, y] = droopy ? ['M120 62 Q112 50 104 54', 104, 54] : ['M120 62 Q114 46 124 38', 124, 38]
    return (
      <g>
        <path d={d} fill="none" stroke={stem} strokeWidth="5" strokeLinecap="round" />
        <circle cx={x} cy={y} r="6" fill={tip} />
      </g>
    )
  }
  const [d, x, y, r] = ANTENNA[stage][droopy ? 'down' : 'up']
  const antenna = (
    <>
      <path d={d} fill="none" stroke={stem} strokeWidth="5" strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill={tip} />
    </>
  )
  // The right antenna is the left one mirrored around the middle of the 240 px wide picture.
  return (
    <g>
      <g>{antenna}</g>
      <g transform="translate(240 0) scale(-1 1)">{antenna}</g>
    </g>
  )
}

const Pet = ({ color, mood, stage, last, label }) => {
  const droopy = mood === 'tired' || mood === 'sleeping'
  const armsUp = mood === 'happy'
  const tip = color === GOLD ? PINK : GOLD
  const cheek = color === PINK ? '#FFFFFF' : PINK
  const cheekOpacity = mood === 'happy' ? 0.5 : mood === 'okay' ? 0.35 : 0.2

  return (
    <svg className="vp-svg" viewBox="0 0 240 240" role="img" aria-label={label}>
      <ellipse className="vp-shadow" cx="120" cy="214" rx="64" ry="9" />

      <g className={`vp-pet is-${mood} is-${stage}`}>
        {/* The key starts the "grow" animation again when the stage changes. */}
        <g key={stage} className="vp-pet__grow">
          <g className="vp-pet__body">
            {stage === 'adult' && (
              <g>
                <path d="M184 180 Q222 178 214 146" fill="none" stroke={shade(color, 0.15)} strokeWidth="12" strokeLinecap="round" />
                <circle cx="214" cy="146" r="8" fill={tip} />
              </g>
            )}
            <Antennae stage={stage} droopy={droopy} color={color} tip={tip} />

            <ellipse cx="92" cy="202" rx="21" ry="11" fill={shade(color, 0.3)} />
            <ellipse cx="148" cy="202" rx="21" ry="11" fill={shade(color, 0.3)} />

            <ellipse cx="50" cy={armsUp ? 118 : 146} rx="13" ry="22" fill={shade(color, 0.15)} transform={`rotate(${armsUp ? 40 : 18} 50 ${armsUp ? 118 : 146})`} />
            <ellipse cx="190" cy={armsUp ? 118 : 146} rx="13" ry="22" fill={shade(color, 0.15)} transform={`rotate(${armsUp ? -40 : -18} 190 ${armsUp ? 118 : 146})`} />

            <path d="M120 60 C172 60 198 100 198 142 C198 184 166 206 120 206 C74 206 42 184 42 142 C42 100 68 60 120 60 Z" fill={color} />
            <ellipse cx="120" cy="166" rx="46" ry="32" fill="#FFFFFF" opacity="0.45" />

            <ellipse cx="78" cy="140" rx="11" ry="7" fill={cheek} opacity={cheekOpacity} />
            <ellipse cx="162" cy="140" rx="11" ry="7" fill={cheek} opacity={cheekOpacity} />
            <Eyes mood={mood} />
            <Mouth mood={mood} />
            {mood === 'sad' && <path className="vp-tear" d="M84 124 Q80 132 84 136 Q88 132 84 124 Z" fill={SKY} stroke="#fff" strokeWidth="1.5" />}
          </g>
        </g>

        {mood === 'sleeping' && (
          <g className="vp-zzz">
            <text x="176" y="70" fontSize="22">z</text>
            <text x="192" y="50" fontSize="17">z</text>
            <text x="204" y="34" fontSize="13">z</text>
          </g>
        )}
      </g>

      {/* A short effect after an action. The key restarts the CSS animation for every new action. */}
      {last?.type === 'feed' && last.result === 'ok' && (
        <g key={last.at} className="vp-fx vp-fx--berry">
          <circle cx="120" cy="140" r="11" fill={PINK} />
          <path d="M120 129 Q124 121 131 122" fill="none" stroke={GREEN} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {(last?.type === 'play' || last?.type === 'game') && last.result !== 'tired' && (
        <g key={last.at} className="vp-fx vp-fx--ball">
          <circle cx="206" cy="196" r="14" fill={GOLD} />
          <path d="M192 196 Q206 186 220 196" fill="none" stroke="#fff" strokeWidth="3" />
        </g>
      )}
    </svg>
  )
}

export default Pet
