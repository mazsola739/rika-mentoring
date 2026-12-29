import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import AddPlace from './components/AddPlace.jsx'
import Detail from './components/Detail.jsx'
import Places from './components/Places.jsx'
import Summary from './components/Summary.jsx'
import WorldMap from './components/WorldMap.jsx'
import { SEED } from './seed.js'
import { decodeShare } from './share.js'
import { stats } from './stats.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'
import { islandAt } from './world.js'

const App = () => {
  const t = useText(TEXT)
  const [mine, setMine] = useLocalStorage('travel-places', SEED)
  const [shared, setShared] = useState(() => decodeShare(location.hash)) // a map somebody sent us, or null
  const [selected, setSelected] = useState(null)
  const [pending, setPending] = useState(null) // a place waiting to be pinned: { name, status }
  const [hint, setHint] = useState('')
  const [scale, setScale] = useState(1)

  const places = shared ?? mine
  const summary = stats(places)
  const place = places.find((item) => item.id === selected)

  const change = (id, changes) => setMine(mine.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  const remove = (id) => {
    setMine(mine.filter((item) => item.id !== id))
    setSelected(null)
  }

  // The map was clicked at (x, y): is it on an island?
  const pick = (x, y) => {
    const island = islandAt(x, y)
    if (!island) {
      setHint(t.sea)
      return
    }
    const id = `p${Date.now()}`
    setMine([...mine, { id, name: pending.name, island: island.id, x, y, status: pending.status, note: '', photo: '' }])
    setPending(null)
    setHint('')
    setSelected(id)
  }

  const leaveShared = () => {
    history.replaceState(null, '', location.pathname + location.search)
    setShared(null)
    setSelected(null)
  }

  return (
    <main className="trip">
      <h1 className="trip__title">{t.title}</h1>
      <p className="trip__meta">{t.sub}</p>

      {shared ? (
        <p className="trip__pick">
          {t.sharedBanner}{' '}
          <button type="button" className="trip__button" onClick={leaveShared}>
            {t.backToMine}
          </button>
        </p>
      ) : (
        <AddPlace t={t} pending={pending} onStart={setPending} onCancel={() => { setPending(null); setHint('') }} />
      )}
      {hint && <p className="trip__hint" role="status">{hint}</p>}

      <div className="trip__zoom">
        <button type="button" className="trip__button trip__button--ghost" aria-label={t.zoomOut} disabled={scale <= 1} onClick={() => setScale(Math.max(1, scale - 0.5))}>
          −
        </button>
        <button type="button" className="trip__button trip__button--ghost" aria-label={t.zoomIn} disabled={scale >= 2.5} onClick={() => setScale(Math.min(2.5, scale + 0.5))}>
          +
        </button>
      </div>
      <WorldMap places={places} selected={selected} picking={Boolean(pending)} scale={scale} summary={summary} t={t} onSelect={setSelected} onPick={pick} />

      <div className="trip__side">
        <Places places={places} selected={selected} t={t} onSelect={setSelected} />
        <Detail place={place} readOnly={Boolean(shared)} t={t} onChange={change} onRemove={remove} />
      </div>
      <Summary places={places} summary={summary} t={t} />
      <p className="trip__meta">{t.saved}</p>
    </main>
  )
}

export default App
