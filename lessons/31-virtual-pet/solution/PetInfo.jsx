import { nextStageOf } from './petRules.js'
import formatDuration from './formatDuration.js'

// Name, mood and growth: the stage, the age and how long until the next stage.
const PetInfo = ({ pet, mood, stage, lang, t }) => {
  const next = nextStageOf(pet)
  return (
    <header className="vp-info">
      <h3>{pet.name}</h3>
      <p className="vp-info__mood">{t.moods[mood](pet.name)}</p>
      <dl className="vp-info__facts">
        <div>
          <dt>{t.stage}</dt>
          <dd>{t.stages[stage]}</dd>
        </div>
        <div>
          <dt>{t.age}</dt>
          <dd>{formatDuration(pet.age, lang)}</dd>
        </div>
        {next && (
          <div>
            <dt>{t.nextStage}</dt>
            <dd>{t.nextStageIn(t.stages[next.stage], formatDuration(next.ms, lang))}</dd>
          </div>
        )}
      </dl>
    </header>
  )
}

export default PetInfo
