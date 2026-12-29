import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import CharacterCard from '../components/CharacterCard.jsx'
import { useDebounce } from '../useDebounce.js'
import { useFetch } from '../useFetch.js'
import { TEXT } from '../text.js'

const STATUSES = ['Alive', 'Deceased', 'Unknown']

function List() {
  const t = useText(TEXT)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const species = params.get('species') ?? ''
  const status = params.get('status') ?? ''
  const page = Number(params.get('page')) || 1
  const [text, setText] = useState(q)
  const typed = useDebounce(text.trim(), 400)
  const { data, loading, error, reload } = useFetch(`/api/characters?${new URLSearchParams({ q, species, status, page })}`)

  // Every filter lives in the address. Changing one starts again from page 1.
  const setFilter = (name, value) =>
    setParams((old) => {
      const next = new URLSearchParams(old)
      if (value) next.set(name, value)
      else next.delete(name)
      next.delete('page')
      return next
    })
  const goTo = (next) =>
    setParams((old) => {
      const params = new URLSearchParams(old)
      params.set('page', next)
      return params
    })

  useEffect(() => {
    if (typed !== q) setFilter('q', typed)
  }, [typed]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="wiki__filters">
        <input className="wiki__input" type="search" value={text} placeholder={t.search} aria-label={t.search} onChange={(event) => setText(event.target.value)} />
        <select className="wiki__input" value={species} aria-label={t.species} onChange={(event) => setFilter('species', event.target.value)}>
          <option value="">{t.species}: {t.any}</option>
          {(data?.species ?? []).map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select className="wiki__input" value={status} aria-label={t.status} onChange={(event) => setFilter('status', event.target.value)}>
          <option value="">{t.status}: {t.any}</option>
          {STATUSES.map((name) => (
            <option key={name} value={name}>
              {t.statuses[name]}
            </option>
          ))}
        </select>
      </div>

      {loading && !data && <p className="wiki__status">{t.loading}</p>}
      {error && (
        <p className="wiki__error">
          {t.failed(error)}{' '}
          <button type="button" className="wiki__button" onClick={reload}>
            {t.retry}
          </button>
        </p>
      )}
      {data && data.results.length === 0 && <p className="wiki__status">{t.empty}</p>}
      {data && data.results.length > 0 && (
        <>
          <ul className="wiki__grid">
            {data.results.map((character) => (
              <CharacterCard key={character.id} character={character} />
            ))}
          </ul>
          <div className="wiki__pager">
            <button type="button" className="wiki__button wiki__button--ghost" disabled={page <= 1} onClick={() => goTo(page - 1)}>
              {t.prev}
            </button>
            <span>{t.page(data.page, data.totalPages)}</span>
            <button type="button" className="wiki__button wiki__button--ghost" disabled={page >= data.totalPages} onClick={() => goTo(page + 1)}>
              {t.next}
            </button>
          </div>
        </>
      )}
    </>
  )
}

export default List
