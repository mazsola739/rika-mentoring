import { useEffect, useReducer, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Creature from './components/Creature.jsx'
import Meter from './components/Meter.jsx'
import StarGame from './components/StarGame.jsx'
import { newPet, petReducer, stageOf } from './petReducer.js'
import { TEXT } from './text.js'

// The saved pet gets older and hungrier for the time the page was closed.
const load = () => {
  const saved = JSON.parse(localStorage.getItem('virtual-pet') ?? 'null')
  if (!saved) return { pet: newPet(), away: 0 }
  const away = Math.floor((Date.now() - saved.savedAt) / 1000)
  return { pet: petReducer(saved.pet, { type: 'tick', seconds: away }), away }
}

const App = () => {
  const t = useText(TEXT)
  const [start] = useState(load)
  const [pet, dispatch] = useReducer(petReducer, start.pet)

  useEffect(() => {
    const id = setInterval(() => dispatch({ type: 'tick', seconds: 1 }), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    localStorage.setItem('virtual-pet', JSON.stringify({ pet, savedAt: Date.now() }))
  }, [pet])

  return (
    <main className="pet">
      <h1 className="pet__title">{t.title}</h1>
      {start.away > 5 && <p className="pet__hint">{t.welcome(start.away)}</p>}

      <section className="pet__stage">
        <Creature pet={pet} />
        <span className="pet__stage-name">
          {t.stages[stageOf(pet.age)]} · {t.age(pet.age)}
        </span>
      </section>

      <div className="pet__meters">
        <Meter label={t.food} value={pet.food} />
        <Meter label={t.fun} value={pet.fun} />
      </div>

      <div className="pet__actions">
        <button type="button" className="pet__button" onClick={() => dispatch({ type: 'feed' })}>
          {t.feed}
        </button>
        <button type="button" className="pet__button" onClick={() => dispatch({ type: 'play' })}>
          {t.play}
        </button>
        <button type="button" className="pet__button pet__button--ghost" onClick={() => dispatch({ type: 'reset' })}>
          {t.reset}
        </button>
      </div>

      <StarGame onFinish={(score) => dispatch({ type: 'reward', score })} />
    </main>
  )
}

export default App
