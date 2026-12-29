import { Link } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

function CharacterCard({ character }) {
  const t = useText(TEXT)
  return (
    <li className="wiki__card">
      <Link to={`/character/${character.id}`}>
        <img className="wiki__image" src={character.image} alt="" />
        <h2 className="wiki__name">{character.name}</h2>
        <p className="wiki__meta">
          {character.species} · {t.statuses[character.status]}
        </p>
      </Link>
    </li>
  )
}

export default CharacterCard
