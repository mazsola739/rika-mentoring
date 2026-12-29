import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import PlantCard from './components/PlantCard.jsx'
import PlantForm from './components/PlantForm.jsx'
import { daysSince, today } from './dates.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const t = useText(TEXT)
  const [plants, setPlants] = useLocalStorage('plants', [])
  const [log, setLog] = useLocalStorage('plant-log', [])
  const [remind, setRemind] = useState(false)
  const [unsupported, setUnsupported] = useState(false)

  const thirsty = plants.filter((plant) => daysSince(plant.last) >= plant.every)

  const addPlant = (plant) => setPlants([...plants, { id: crypto.randomUUID(), last: today(), ...plant }])
  const removePlant = (id) => setPlants(plants.filter((plant) => plant.id !== id))
  const waterPlant = (plant) => {
    setPlants(plants.map((item) => (item.id === plant.id ? { ...item, last: today() } : item)))
    setLog([{ id: crypto.randomUUID(), name: plant.name, date: today() }, ...log].slice(0, 20))
  }

  const askForReminders = async () => {
    if (!('Notification' in window)) return setUnsupported(true)
    if ((await Notification.requestPermission()) === 'granted') setRemind(true)
  }

  useEffect(() => {
    if (remind && thirsty.length > 0) new Notification(t.notifyTitle, { body: thirsty.map((plant) => plant.name).join(', ') })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remind])

  return (
    <main className="plants">
      <h1 className="plants__title">{t.title}</h1>
      <PlantForm onAdd={addPlant} />

      {plants.length === 0 ? (
        <p className="plants__empty">{t.empty}</p>
      ) : (
        <ul className="plants__grid">
          {plants.map((plant) => (
            <PlantCard key={plant.id} plant={plant} onWater={() => waterPlant(plant)} onRemove={() => removePlant(plant.id)} />
          ))}
        </ul>
      )}

      <div className="plants__tools">
        <button type="button" className="plants__button plants__button--ghost" onClick={askForReminders} disabled={remind}>
          {remind ? t.reminding : t.remind}
        </button>
      </div>
      {unsupported && <p className="plants__empty">{t.unsupported}</p>}

      <section className="plants__card">
        <h2 className="plants__heading">{t.log}</h2>
        {log.length === 0 ? (
          <p className="plants__tip">{t.noLog}</p>
        ) : (
          <ul className="plants__log">
            {log.map((entry) => (
              <li key={entry.id}>{t.logLine(entry.name, entry.date)}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
