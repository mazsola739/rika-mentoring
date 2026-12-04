import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import AddForm from './components/AddForm.jsx'
import Board from './components/Board.jsx'
import Stats from './components/Stats.jsx'
import Upcoming from './components/Upcoming.jsx'
import { today } from './dates.js'
import { SEED } from './seed.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const t = useText(TEXT)
  const [apps, setApps] = useLocalStorage('job-apps', SEED)
  const [query, setQuery] = useState('')
  const [hideRejected, setHideRejected] = useState(false)

  const add = (company, role) => setApps([{ id: Date.now(), company, role, applied: today(), status: 'applied', interview: '', cv: 'v1' }, ...apps])
  const update = (id, changes) => setApps(apps.map((app) => (app.id === id ? { ...app, ...changes } : app)))
  const remove = (id) => setApps(apps.filter((app) => app.id !== id))

  const text = query.trim().toLowerCase()
  const visible = apps.filter((app) => `${app.company} ${app.role}`.toLowerCase().includes(text))

  return (
    <main className="jobs">
      <h1 className="jobs__title">{t.title}</h1>
      <AddForm t={t} onAdd={add} />
      <div className="jobs__form">
        <input className="jobs__input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} />
        <label className="jobs__check">
          <input type="checkbox" checked={hideRejected} onChange={(event) => setHideRejected(event.target.checked)} /> {t.hideRejected}
        </label>
      </div>
      <Board apps={visible} hideRejected={hideRejected} t={t} onUpdate={update} onRemove={remove} />
      <div className="jobs__side">
        <Upcoming apps={apps} t={t} />
        <Stats apps={apps} t={t} />
      </div>
      <p className="jobs__meta">{t.note}</p>
    </main>
  )
}

export default App
