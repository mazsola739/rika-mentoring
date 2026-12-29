import { useText } from '@shared/i18n.js'
import { daysSince } from '../dates.js'
import { plantTypes } from '../plantTypes.js'
import { TEXT } from '../text.js'
import Leaf from './Leaf.jsx'

const PlantCard = ({ plant, onWater, onRemove }) => {
  const t = useText(TEXT)
  const since = daysSince(plant.last)
  const thirsty = since >= plant.every

  return (
    <li className={thirsty ? 'plants__plant is-thirsty' : 'plants__plant'}>
      {plant.photo ? <img className="plants__photo" src={plant.photo} alt={plant.name} /> : <Leaf />}
      <span className="plants__name">
        {plant.name}
        <button type="button" className="plants__icon" aria-label={`${t.remove}: ${plant.name}`} onClick={onRemove}>
          ×
        </button>
      </span>
      <span className={thirsty ? 'plants__status is-thirsty' : 'plants__status'}>
        {thirsty ? t.thirsty : `${t.last(since)} · ${t.inDays(plant.every - since)}`}
      </span>
      {plantTypes[plant.type] && <p className="plants__tip">{t.tips[plant.type]}</p>}
      <button type="button" className="plants__button" onClick={onWater}>
        {t.water}
      </button>
    </li>
  )
}

export default PlantCard
