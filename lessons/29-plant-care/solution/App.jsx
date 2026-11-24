import { useCallback, useEffect, useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import { usePlants } from './usePlants.js'
import { useNow } from './useNow.js'
import { useCareGuide } from './useCareGuide.js'
import { useWateringReminders } from './useWateringReminders.js'
import { useServiceWorker } from './useServiceWorker.js'
import { useInstallPrompt } from './useInstallPrompt.js'
import { useOnlineStatus } from './useOnlineStatus.js'
import { byThirst, waterStatus, watered } from './plantMath.js'
import { createSamplePlants } from './samplePlants.js'
import Summary from './Summary.jsx'
import PlantCard from './PlantCard.jsx'
import PlantForm from './PlantForm.jsx'
import RemindersPanel from './RemindersPanel.jsx'
import PwaPanel from './PwaPanel.jsx'
import { TEXT, tx } from './text.js'
import './app.css'

const makeFormatters = (lang) => {
  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const dateTime = new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  return {
    relative: (daysAgo) => relative.format(-daysAgo, 'day'), // "today", "yesterday", "3 days ago"
    dateTime: (iso) => dateTime.format(new Date(iso)),
  }
}

const PlantCare = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const now = useNow()
  const online = useOnlineStatus()
  const [plants, setPlants, saveFailed] = usePlants()
  const guide = useCareGuide()
  const offline = useServiceWorker()
  const install = useInstallPrompt()
  const [watering, setWatering] = useState(null) // { ids, before } for the undo message
  const fmt = makeFormatters(lang)

  // The text of a reminder, in the current language. useCallback keeps it the same function
  // between renders, so the reminder effect does not run again for nothing.
  const reminderMessage = useCallback(
    (due) => {
      if (due.length === 1) {
        const plant = due[0]
        return { title: t.notify.oneTitle(tx(plant.name, lang)), body: t.notify.oneBody(waterStatus(plant, new Date()).days) }
      }
      return { title: t.notify.manyTitle(due.length), body: due.map((plant) => tx(plant.name, lang)).join(', ') }
    },
    [t, lang],
  )
  const reminders = useWateringReminders(plants, now, reminderMessage)

  const thirsty = plants.filter((p) => waterStatus(p, now).state === 'thirsty')

  // The undo offer disappears after a while; the cleanup cancels an older timer.
  useEffect(() => {
    if (!watering) return
    const timer = setTimeout(() => setWatering(null), 8000)
    return () => clearTimeout(timer)
  }, [watering])

  const water = (ids) => {
    setWatering({ ids, before: plants.filter((p) => ids.includes(p.id)) })
    const at = new Date()
    setPlants((list) => list.map((p) => (ids.includes(p.id) ? watered(p, at) : p)))
  }

  const undo = () => {
    const before = Object.fromEntries(watering.before.map((p) => [p.id, p]))
    setPlants((list) => list.map((p) => before[p.id] ?? p))
    setWatering(null)
  }

  const save = (plant) => setPlants((list) => list.map((p) => (p.id === plant.id ? plant : p)))
  const add = (plant) => setPlants((list) => [...list, plant])
  const remove = (id) => setPlants((list) => list.filter((p) => p.id !== id))
  // The list keeps its order while you water, so cards never jump away under the cursor.
  const sortByThirst = () => setPlants((list) => [...list].sort(byThirst(new Date())))

  const wateredText =
    watering &&
    (watering.ids.length === 1
      ? t.wateredMsg(tx(watering.before[0]?.name, lang))
      : t.wateredAll(watering.ids.length))

  return (
    <div className="pc">
      {!online && (
        <p className="pc-offline" role="status">
          {t.offline}
        </p>
      )}

      <Summary
        total={plants.length}
        thirsty={thirsty.length}
        onWaterAll={() => water(thirsty.map((p) => p.id))}
        onSort={sortByThirst}
        t={t}
      />

      {saveFailed && (
        <p className="pc-alert" role="alert">
          {t.storageFull}
        </p>
      )}

      <div className="pc-status" role="status">
        {wateredText && (
          <>
            <span>{wateredText}</span>
            <button type="button" className="pc-link" onClick={undo}>
              {t.undo}
            </button>
          </>
        )}
      </div>

      {plants.length ? (
        <ul className="pc-grid">
          {plants.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              now={now}
              fmt={fmt}
              guide={guide}
              lang={lang}
              t={t}
              onWater={water}
              onSave={save}
              onDelete={remove}
            />
          ))}
        </ul>
      ) : (
        <div className="pc-empty">
          <p>{t.empty}</p>
          <button type="button" className="btn btn--ghost" onClick={() => setPlants(createSamplePlants())}>
            {t.samples}
          </button>
        </div>
      )}

      <PlantForm guide={guide} lang={lang} t={t} onSave={add} />

      <section className="pc-extras" aria-label={t.extras}>
        <RemindersPanel reminders={reminders} t={t} />
        <PwaPanel install={install} offline={offline} t={t} />
      </section>

      <p className="pc-foot">{t.saved}</p>
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="plant-care">
      <PlantCare />
    </AppFrame>
  )
}

export default App
