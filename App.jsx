import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import { chime, setAmbient, startMusic, stopAllAmbient, stopMusic } from './audio/engine.js'
import FocusTimer from './components/FocusTimer.jsx'
import Mixer from './components/Mixer.jsx'
import Scene from './components/Scene.jsx'
import Stats from './components/Stats.jsx'
import Todos from './components/Todos.jsx'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const t = useText(TEXT)
  const [playing, setPlaying] = useState(false)
  const [theme, setTheme] = useLocalStorage('room-theme', 'city')
  const [volumes, setVolumes] = useState({ rain: 0, cafe: 0, fire: 0 })
  const [sessions, setSessions] = useLocalStorage('room-sessions', [])

  // When the room closes, every sound stops.
  useEffect(
    () => () => {
      stopMusic()
      stopAllAmbient()
    },
    [],
  )

  const toggleMusic = () => {
    if (playing) stopMusic()
    else startMusic()
    setPlaying(!playing)
  }

  const changeVolume = (name, value) => {
    setVolumes({ ...volumes, [name]: value })
    setAmbient(name, value / 100)
  }

  const focusDone = (minutes) => {
    chime()
    setSessions([...sessions, { date: new Date().toLocaleDateString('sv-SE'), minutes }])
  }

  return (
    <main className="room">
      <h1 className="room__title">{t.title}</h1>
      <Scene theme={theme} playing={playing} />
      <div className="room__row">
        <button type="button" className="room__button" onClick={toggleMusic} aria-pressed={playing}>
          {playing ? t.stop : t.play}
        </button>
        {Object.keys(t.themes).map((name) => (
          <button key={name} type="button" className={theme === name ? 'room__choice is-active' : 'room__choice'} aria-pressed={theme === name} onClick={() => setTheme(name)}>
            {t.themes[name]}
          </button>
        ))}
      </div>
      <Mixer volumes={volumes} onChange={changeVolume} />
      <FocusTimer onDone={focusDone} />
      <Todos />
      <Stats sessions={sessions} />
      <p className="room__hint">{t.hint}</p>
    </main>
  )
}

export default App
