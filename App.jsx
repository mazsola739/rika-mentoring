import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import NoteCard from './components/NoteCard.jsx'
import NoteForm from './components/NoteForm.jsx'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

function App() {
  const t = useText(TEXT)
  const [notes, setNotes] = useLocalStorage('notes-list', [])
  const [query, setQuery] = useState('')
  const [editingId, setEditingId] = useState(null)

  const editing = notes.find((note) => note.id === editingId) ?? null

  const saveNote = ({ title, body }) => {
    const now = new Date().toISOString()
    if (editing) {
      setNotes(notes.map((note) => (note.id === editing.id ? { ...note, title, body, updatedAt: now } : note)))
      setEditingId(null)
    } else {
      setNotes([{ id: crypto.randomUUID(), title, body, createdAt: now, updatedAt: now }, ...notes])
    }
  }

  const deleteNote = (id) => {
    if (!window.confirm(t.confirm)) return
    setNotes(notes.filter((note) => note.id !== id))
    if (id === editingId) setEditingId(null)
  }

  // The notes that match the search, the most recently changed first.
  const needle = query.trim().toLowerCase()
  const visible = notes
    .filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(needle))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <main className="notes">
      <h1 className="notes__title">{t.title}</h1>
      <div className="notes__layout">
        <NoteForm key={editing?.id ?? 'new'} note={editing} onSave={saveNote} onCancel={() => setEditingId(null)} />

        <div className="notes__main">
          <input
            className="notes__field"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search}
            aria-label={t.search}
          />
          <p className="notes__count">{t.count(visible.length, notes.length)}</p>
          {visible.length === 0 ? (
            <p className="notes__empty">{notes.length === 0 ? t.empty : t.noMatch}</p>
          ) : (
            <ul className="notes__list">
              {visible.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  editing={note.id === editingId}
                  onEdit={() => setEditingId(note.id)}
                  onDelete={() => deleteNote(note.id)}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  )
}

export default App
