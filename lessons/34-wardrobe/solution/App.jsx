import { useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { sampleItems } from './data.js'
import { wearStats } from './wearLog.js'
import useStoredState from './useStoredState.js'
import ClosetView from './ClosetView.jsx'
import OutfitsView from './OutfitsView.jsx'
import WearLogView from './WearLogView.jsx'
import './app.css'

const TABS = ['closet', 'outfits', 'log']

const Wardrobe = () => {
  const t = useText(TEXT)
  const [tab, setTab] = useState('closet')
  // Items carry their photo as a small data URL, so everything fits into localStorage.
  const [items, setItems, itemsFailed] = useStoredState('rika:wardrobe:items', [])
  const [outfits, setOutfits, outfitsFailed] = useStoredState('rika:wardrobe:outfits', [])
  const [log, setLog, logFailed] = useStoredState('rika:wardrobe:log', [])
  // Derived from the log on every render: how often and when each piece was worn.
  const stats = wearStats(log)

  const addItem = (item) => setItems((list) => [...list, item])
  const removeItem = (id) => setItems((list) => list.filter((i) => i.id !== id))
  const loadSamples = () => setItems((list) => [...list, ...sampleItems()])
  const saveOutfit = (outfit) => setOutfits((list) => [...list, outfit])
  const removeOutfit = (id) => setOutfits((list) => list.filter((o) => o.id !== id))
  // One line per day: wearing something else on the same day replaces that day's line.
  const logWear = (entry) => setLog((list) => [entry, ...list.filter((e) => e.date !== entry.date)])
  const removeLogEntry = (id) => setLog((list) => list.filter((e) => e.id !== id))

  const counts = { closet: items.length, outfits: outfits.length, log: log.length }

  return (
    <div className="wr">
      <div className="wr-tabs" role="group" aria-label={t.views}>
        {TABS.map((key) => (
          <button key={key} type="button" className="wr-tab" aria-pressed={tab === key} onClick={() => setTab(key)}>
            {t.tabs[key]}
            <span className="wr-tab__count">{counts[key]}</span>
          </button>
        ))}
      </div>

      {(itemsFailed || outfitsFailed || logFailed) && (
        <p className="wr-alert" role="alert">
          {t.storageFull}
        </p>
      )}

      {tab === 'closet' && <ClosetView items={items} stats={stats} onAdd={addItem} onRemove={removeItem} onLoadSamples={loadSamples} />}
      {tab === 'outfits' && (
        <OutfitsView items={items} outfits={outfits} log={log} onSave={saveOutfit} onRemove={removeOutfit} onWear={logWear} />
      )}
      {tab === 'log' && <WearLogView items={items} log={log} stats={stats} onRemove={removeLogEntry} />}
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="wardrobe">
      <Wardrobe />
    </AppFrame>
  )
}

export default App
