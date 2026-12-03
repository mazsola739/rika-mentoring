import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { fromApi } from '../books.js'
import { useDebounce } from '../useDebounce.js'
import { useFetch } from '../useFetch.js'
import { TEXT } from '../text.js'

// Searches the catalog (the books API) and adds a result to the library.
function Search({ titles, onAdd }) {
  const t = useText(TEXT)
  const [text, setText] = useState('')
  const q = useDebounce(text.trim(), 400)
  const { data, loading, error } = useFetch(q === '' ? null : `/api/books?q=${encodeURIComponent(q)}`)

  return (
    <section className="books__card">
      <label className="books__field">
        {t.search}
        <input className="books__input" type="search" value={text} placeholder={t.searchPlaceholder} onChange={(event) => setText(event.target.value)} />
      </label>
      {loading && <p className="books__status">{t.searching}</p>}
      {error && <p className="books__error">{t.failed(error)}</p>}
      {data && data.results.length === 0 && <p className="books__status">{t.noResults}</p>}
      {data && (
        <ul className="books__results">
          {data.results.map((book) => (
            <li key={book.id} className="books__result">
              <span>
                <strong>{book.title}</strong> · {book.author} ({book.year})
              </span>
              <button type="button" className="books__button books__button--ghost" disabled={titles.includes(book.title)} onClick={() => onAdd(fromApi(book))}>
                {titles.includes(book.title) ? t.inLibrary : t.addToList}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Search
