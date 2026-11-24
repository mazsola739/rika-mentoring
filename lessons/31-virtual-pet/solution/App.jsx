import AppFrame from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import { STATS, moodOf, stageOf } from './petRules.js'
import { TEXT } from './text.js'
import usePet from './usePet.js'
import useLocalStorage from './useLocalStorage.js'
import useNotifications from './useNotifications.js'
import usePetAlerts from './usePetAlerts.js'
import AdoptForm from './AdoptForm.jsx'
import AlertList from './AlertList.jsx'
import AwayNotice from './AwayNotice.jsx'
import CareButtons from './CareButtons.jsx'
import MiniGames from './MiniGames.jsx'
import NotificationPanel from './NotificationPanel.jsx'
import Pet from './Pet.jsx'
import PetInfo from './PetInfo.jsx'
import Settings from './Settings.jsx'
import StatBar from './StatBar.jsx'
import './app.css'

const VirtualPet = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const [savedSpeed, setSpeed] = useLocalStorage('rika:virtual-pet:speed', 1)
  const speed = savedSpeed === 60 ? 60 : 1
  const [{ pet, away, last }, dispatch] = usePet(speed)
  const notifications = useNotifications()
  usePetAlerts(pet, notifications.notify, t)

  // Every action carries the time it happened, so the reducer stays a pure function.
  const act = (type, extra) => dispatch({ type, now: Date.now(), ...extra })

  if (!pet) {
    return (
      <div className="vp">
        <AdoptForm onAdopt={(name, color) => act('adopt', { name, color })} t={t} />
      </div>
    )
  }

  // Mood and stage are derived from the pet on every render, never stored.
  const mood = moodOf(pet)
  const stage = stageOf(pet)
  const message = last ? t.messages[last.type](pet.name, last.result) : ''

  return (
    <div className="vp">
      {away && <AwayNotice away={away} name={pet.name} lang={lang} onDismiss={() => act('dismissAway')} t={t} />}
      <AlertList messages={notifications.messages} onDismiss={notifications.dismiss} t={t} />

      <div className="vp-main">
        <div className={`vp-stage is-${mood}`}>
          <Pet color={pet.color} mood={mood} stage={stage} last={last} label={t.moods[mood](pet.name)} />
        </div>

        <div className="vp-side">
          <PetInfo pet={pet} mood={mood} stage={stage} lang={lang} t={t} />
          <div className="vp-stats" role="group" aria-label={t.statsLabel}>
            {STATS.map((key) => (
              <StatBar key={key} label={t.stats[key]} value={pet.stats[key]} words={t.levels[key]} />
            ))}
          </div>
          <CareButtons sleeping={pet.sleeping} onAct={act} t={t} />
          <p className="vp-message" aria-live="polite">
            {message}
          </p>
        </div>
      </div>

      <MiniGames pet={pet} onGameOver={(score, max) => act('gameOver', { score, max })} t={t} />
      <NotificationPanel notifications={notifications} petName={pet.name} t={t} />
      <Settings pet={pet} speed={speed} onSpeed={setSpeed} onAct={act} t={t} />
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="virtual-pet">
      <VirtualPet />
    </AppFrame>
  )
}

export default App
