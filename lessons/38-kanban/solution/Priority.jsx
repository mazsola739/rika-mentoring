import LevelMeter from '@shared/ui/LevelMeter.jsx'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

const LEVEL = { high: 3, medium: 2, low: 1 }

// The priority of a card: bars like a signal meter, and the word (the colour is never the only sign).
const Priority = ({ value }) => {
  const t = useText(TEXT)
  return (
    <span className={`kb-prio kb-prio--${value}`}>
      <LevelMeter value={LEVEL[value]} max={3} />
      <span>
        <span className="visually-hidden">{t.priority}: </span>
        {t.priorities[value]}
      </span>
    </span>
  )
}

export default Priority
