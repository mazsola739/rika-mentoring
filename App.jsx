import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import BookForm from './components/BookForm.jsx'
import BookRow from './components/BookRow.jsx'
import Search from './components/Search.jsx'
import { STATUSES } from './books.js'
import { useLocalStorage } from './useLocalStorage.js'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  const [books, setBooks] = useLocalStorage('library-books', [])
  const [goal, setGoal] = useLocalStorage('library-goal', 12)
  const [shelf, setShelf] = useState('all')

  const addBook = (book) => setBooks([book, ...books])
  const changeBook = (id, changes) => setBooks(books.map((book) => (book.id === id ? { ...book, ...changes } : book)))
  const removeBook = (id) => setBooks(books.filter((book) => book.id !== id))

  const visible = shelf === 'all' ? books : books.filter((book) => book.status === shelf)
  const read = books.filter((book) => book.status === 'read')
  const rated = read.filter((book) => book.rating > 0)
  const average = rated.length ? (rated.reduce((sum, book) => sum + book.rating, 0) / rated.length).toFixed(1) : null
  const pages = read.reduce((sum, book) => sum + book.pages, 0)

  return (
    <main className="books">
      <h1 className="books__title">{t.title}</h1>

      <section className="books__card books__goal">
        <label className="books__field">
          {t.goal}
          <input className="books__input" type="number" min="1" value={goal} onChange={(event) => setGoal(Math.max(1, Number(event.target.value)))} />
        </label>
        <div className="books__progress" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(read.length, goal)}>
          <div style={{ width: `${Math.min(100, (read.length / goal) * 100)}%` }} />
        </div>
        <p className="books__meta">
          {t.goalProgress(read.length, goal)}
          {pages > 0 && ` · ${t.pages(pages)}`}
          {average && ` · ${t.average(average)}`}
        </p>
      </section>

      <Search titles={books.map((book) => book.title)} onAdd={addBook} />

      <section className="books__card">
        <BookForm onAdd={addBook} />
        <div className="books__tabs">
          {['all', ...STATUSES].map((name) => (
            <button key={name} type="button" className={shelf === name ? 'books__tab is-active' : 'books__tab'} aria-pressed={shelf === name} onClick={() => setShelf(name)}>
              {name === 'all' ? t.all : t.statuses[name]} ({name === 'all' ? books.length : books.filter((book) => book.status === name).length})
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="books__status">{t.empty}</p>
        ) : (
          <ul className="books__list">
            {visible.map((book) => (
              <BookRow key={book.id} book={book} onChange={(changes) => changeBook(book.id, changes)} onRemove={() => removeBook(book.id)} />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
