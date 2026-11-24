import LevelMeter from '@shared/ui/LevelMeter.jsx'
import { useText } from '@shared/i18n.js'
import { MAX_SPEED } from './engine.js'
import { TEXT } from './text.js'

const Scoreboard = ({ score, best, speed }) => {
  const t = useText(TEXT)
  return (
    <dl className="sn-stats">
      <div>
        <dt>{t.score}</dt>
        <dd>{score}</dd>
      </div>
      <div>
        <dt>{t.best}</dt>
        <dd>{best}</dd>
      </div>
      <div>
        <dt>{t.speed}</dt>
        <dd className="sn-stats__speed">
          <LevelMeter value={speed} max={MAX_SPEED} className="sn-stats__meter" />
          {speed}
        </dd>
      </div>
    </dl>
  )
}

export default Scoreboard
