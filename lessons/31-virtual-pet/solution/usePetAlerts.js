import { useEffect, useRef } from 'react'
import { moodOf, stageOf } from './petRules.js'

// Moods worth an alert. Feeling fine or happy is not.
const ALERT_MOODS = ['hungry', 'tired', 'sad']

// Watches the pet and calls notify() when it starts to need you or grows into a new stage.
// useRef remembers the previous mood and stage between renders without causing a new render.
const usePetAlerts = (pet, notify, t) => {
  const mood = pet ? moodOf(pet) : null
  const stage = pet ? stageOf(pet) : null
  const name = pet?.name
  const previous = useRef({ mood, stage })

  useEffect(() => {
    const before = previous.current
    previous.current = { mood, stage }
    if (!name) return
    // Only a change counts: nothing happens on the first render or when the language changes.
    if (before.stage && stage !== before.stage) notify(name, t.alerts[stage](name))
    else if (mood !== before.mood && ALERT_MOODS.includes(mood)) notify(name, t.alerts[mood](name))
  }, [mood, stage, name, notify, t])
}

export default usePetAlerts
