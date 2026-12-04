import { moodOf, stageOf } from '../petReducer.js'

// The pet, drawn as an SVG: an egg, then a round blob that grows; the face follows the mood.
const Creature = ({ pet }) => {
  const stage = stageOf(pet.age)
  const mood = moodOf(pet)
  const size = [0, 46, 56, 66][stage]
  const mouth = { happy: 'M42 66 Q50 76 58 66', okay: 'M43 68 H57', sad: 'M42 72 Q50 62 58 72' }[mood]

  return (
    <svg className={`pet__creature is-${mood}`} viewBox="0 0 100 100" role="img" aria-label={mood}>
      {stage === 0 ? (
        <>
          <ellipse cx="50" cy="56" rx="30" ry="38" fill="#fff4d6" stroke="#feb800" strokeWidth="3" />
          <circle cx="40" cy="44" r="5" fill="#fd7701" />
          <circle cx="58" cy="62" r="6" fill="#fd7701" />
          <circle cx="52" cy="38" r="3" fill="#fd7701" />
        </>
      ) : (
        <>
          <ellipse cx="50" cy={92 - size * 0.7} rx={size * 0.9} ry={size * 0.8} fill={mood === 'sad' ? '#7aa6d8' : '#01c5ac'} />
          {stage >= 2 && <path d="M30 34 L36 18 L44 32 M56 32 L64 18 L70 34" fill="#01c5ac" stroke="#017b6b" strokeWidth="2" />}
          <circle cx="40" cy="56" r="5" fill="#070b1a" />
          <circle cx="60" cy="56" r="5" fill="#070b1a" />
          <path d={mouth} fill="none" stroke="#070b1a" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

export default Creature
