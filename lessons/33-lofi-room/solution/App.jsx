import { useState } from 'react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { PEACOCK } from '@shared/ui/palette.js'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { THEMES } from './themes.js'
import { useSoundFiles } from './useSoundFiles.js'
import { useAudio } from './useAudio.js'
import { useFocusTimer, DURATIONS } from './useFocusTimer.js'
import { useStoredState } from './useStoredState.js'
import { useStudyStats } from './useStudyStats.js'
import { useTasks } from './useTasks.js'
import { useSharedRoom } from './useSharedRoom.js'
import Scene from './Scene.jsx'
import ThemePicker from './ThemePicker.jsx'
import FocusTimer from './FocusTimer.jsx'
import MusicCard from './MusicCard.jsx'
import Mixer from './Mixer.jsx'
import TodoList from './TodoList.jsx'
import StudyStats from './StudyStats.jsx'
import SharedRoom from './SharedRoom.jsx'
import './app.css'

// Every tab starts with a random name; sessionStorage keeps it for this tab only.
const NAMES = ['Anna', 'Bence', 'Dóra', 'Emma', 'Gergő', 'Lili', 'Máté', 'Noel', 'Réka', 'Zoé']
const randomName = () => NAMES[Math.floor(Math.random() * NAMES.length)]

const isLevels = (value) => ['rain', 'cafe', 'fire'].every((name) => typeof value?.[name] === 'number')
const isVolume = (value) => typeof value === 'number' && value >= 0 && value <= 1

const LofiRoom = () => {
  const t = useText(TEXT)

  // ── Beginner: the picture and the music ──
  const [theme, setTheme] = useStoredState('rika:lofi-room:theme', 'city', { isValid: (value) => value in THEMES })
  const { sounds, failed } = useSoundFiles()
  const [musicOn, setMusicOn] = useState(false)
  const [musicVolume, setMusicVolume] = useStoredState('rika:lofi-room:music-volume', 0.7, { isValid: isVolume })

  // ── Intermediate: several sounds at once, each with its own volume ──
  const [ambienceOn, setAmbienceOn] = useState(false)
  const [levels, setLevels] = useStoredState('rika:lofi-room:levels', { rain: 0.6, cafe: 0, fire: 0.35 }, { isValid: isLevels })
  const music = useAudio(sounds?.music, { playing: musicOn, volume: musicVolume })
  const rain = useAudio(sounds?.rain, { playing: ambienceOn && levels.rain > 0, volume: levels.rain })
  const cafe = useAudio(sounds?.cafe, { playing: ambienceOn && levels.cafe > 0, volume: levels.cafe })
  const fire = useAudio(sounds?.fire, { playing: ambienceOn && levels.fire > 0, volume: levels.fire })

  // ── Advanced: statistics, to-do list, shared room ──
  const stats = useStudyStats()
  const tasks = useTasks()
  const [doneMode, setDoneMode] = useState(null)
  const [name, setName] = useStoredState('rika:lofi-room:name', randomName, { session: true, isValid: (v) => typeof v === 'string' })
  const [notice, setNotice] = useState(null) // { who: 'me' } or { who: 'friend', name }

  const playChime = () => {
    if (!sounds) return
    const bell = new Audio(sounds.chime)
    bell.volume = 0.6
    bell.play().catch(() => {}) // a missed chime is not worth an error message
  }

  const timer = useFocusTimer({
    onComplete: (mode) => {
      playChime()
      setDoneMode(mode)
      if (mode === 'focus') stats.addSession()
    },
    onFocusTime: stats.addFocusTime,
  })

  const room = useSharedRoom(
    { name, mode: timer.mode, running: timer.running, endsAt: timer.endsAt, left: timer.running ? null : timer.remaining },
    (endsAt, friendName) => {
      timer.focusUntil(endsAt)
      setDoneMode(null)
      setNotice({ who: 'friend', name: friendName })
    },
  )

  // ── Event handlers ──
  const changeLevel = (soundName, value) => {
    setLevels((prev) => ({ ...prev, [soundName]: value }))
    if (value > 0) setAmbienceOn(true) // moving a slider up is a clear "I want to hear it"
  }

  const startTimer = () => {
    setDoneMode(null)
    timer.start()
  }

  const focusTogether = () => {
    const endsAt = Date.now() + DURATIONS.focus
    timer.focusUntil(endsAt)
    room.focusTogether(endsAt)
    setDoneMode(null)
    setNotice({ who: 'me' })
  }

  const blocked = music.blocked || rain.blocked || cafe.blocked || fire.blocked
  const musicStatus = failed ? t.soundsFailed : !sounds ? t.preparing : blocked ? t.blocked : ''
  const live = (soundName) => (ambienceOn ? levels[soundName] : 0)

  return (
    <div
      className="lr"
      data-theme={theme}
      style={{
        // The room is painted with peacock colors, handed to CSS as variables.
        '--lr-night': PEACOCK.night,
        '--lr-surface': PEACOCK.surface,
        '--lr-teal': PEACOCK.teal,
        '--lr-turquoise': PEACOCK.tealLight,
        '--lr-blue': PEACOCK.blue,
        '--lr-violet': PEACOCK.plum,
        '--lr-magenta': PEACOCK.ruby,
        '--lr-orange': PEACOCK.orange,
        '--lr-gold': PEACOCK.gold,
        // The mixer drives the atmosphere: each layer's strength follows its slider.
        '--rain': live('rain'),
        '--cafe': live('cafe'),
        '--fire': live('fire'),
      }}
    >
      <div className="lr-room">
        <Scene theme={theme}>
          <div className="lr-bar">
            <h2 className="lr-bar__title">{t.room}</h2>
            <ThemePicker theme={theme} onChange={setTheme} />
          </div>
        </Scene>

        <div className="lr-grid">
          <FocusTimer timer={timer} doneMode={doneMode} onStart={startTimer} />
          <div className="lr-stack">
            <MusicCard
              ready={Boolean(sounds)}
              playing={musicOn}
              volume={musicVolume}
              status={musicStatus}
              onToggle={() => setMusicOn((on) => !on)}
              onVolume={setMusicVolume}
            />
            <Mixer
              ready={Boolean(sounds)}
              levels={levels}
              playing={ambienceOn}
              onToggle={() => setAmbienceOn((on) => !on)}
              onLevel={changeLevel}
            />
          </div>
          <TodoList tasks={tasks.tasks} onAdd={tasks.add} onToggle={tasks.toggle} onRemove={tasks.remove} />
          <StudyStats today={stats.today} week={stats.week} streak={stats.streak} tasksToday={tasks.doneToday} />
          <SharedRoom
            supported={room.supported}
            name={name}
            onName={setName}
            timer={timer}
            friends={room.friends}
            notice={notice ? (notice.who === 'me' ? t.youStarted : t.joined(String(notice.name ?? '').trim() || t.guest)) : ''}
            onFocusTogether={focusTogether}
          />
        </div>
        <div className="lr-fireglow" aria-hidden="true" />
      </div>

      <p className="lr-note">{t.note}</p>
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="lofi-room">
      <LofiRoom />
    </AppFrame>
  )
}

export default App
