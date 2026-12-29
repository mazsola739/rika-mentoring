import { Link, useParams } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import CharacterCard from '../components/CharacterCard.jsx'
import { useFetch } from '../useFetch.js'
import { useLocalStorage } from '../useLocalStorage.js'
import { TEXT } from '../text.js'

function Detail() {
  const t = useText(TEXT)
  const { id } = useParams()
  const { data: character, loading, error } = useFetch(`/api/characters/${id}`)
  const species = character?.species
  const { data: sameSpecies } = useFetch(species ? `/api/characters?species=${encodeURIComponent(species)}` : null)
  const [notes, setNotes] = useLocalStorage('wiki-notes', {})
  const related = (sameSpecies?.results ?? []).filter((other) => other.id !== id)

  return (
    <>
      <Link to="/">{t.back}</Link>
      {loading && <p className="wiki__status">{t.loading}</p>}
      {error && <p className="wiki__error">{t.missing}</p>}
      {character && (
        <>
          <article className="wiki__detail">
            <img className="wiki__image" src={character.image} alt="" />
            <div className="wiki__section">
              <h2 className="wiki__title">{character.name}</h2>
              <dl className="wiki__facts">
                <dt>{t.species}</dt>
                <dd>{character.species}</dd>
                <dt>{t.status}</dt>
                <dd>{t.statuses[character.status]}</dd>
                <dt>{t.origin}</dt>
                <dd>{character.origin}</dd>
              </dl>
              <h3 className="wiki__meta">{t.episodes}</h3>
              <ul className="wiki__episodes">
                {[...new Set(character.episodes)].map((n) => (
                  <li key={n}>{t.episode(n)}</li>
                ))}
              </ul>
              <label className="wiki__field">
                {t.notes}
                <textarea
                  className="wiki__input"
                  rows={3}
                  value={notes[id] ?? ''}
                  placeholder={t.notesPlaceholder}
                  onChange={(event) => setNotes({ ...notes, [id]: event.target.value })}
                />
              </label>
            </div>
          </article>
          {related.length > 0 && (
            <section className="wiki__section">
              <h3 className="wiki__meta">{t.related(character.species)}</h3>
              <ul className="wiki__grid">
                {related.map((other) => (
                  <CharacterCard key={other.id} character={other} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  )
}

export default Detail
