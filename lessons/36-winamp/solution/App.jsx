import AppFrame from '@shared/ui/AppFrame.jsx'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { usePlayer } from './usePlayer.js'
import { useMusicService } from './useMusicService.js'
import { useKeyboardShortcuts } from './useKeyboardShortcuts.js'
import { useStoredState } from './useStoredState.js'
import { DEFAULT_SKIN, isSkin } from './skins.js'
import Display from './Display.jsx'
import SeekBar from './SeekBar.jsx'
import Controls from './Controls.jsx'
import Playlist from './Playlist.jsx'
import ServicePanel from './ServicePanel.jsx'
import SkinPicker from './SkinPicker.jsx'
import ConsentScreen from './mocks/ConsentScreen.jsx'
import './app.css'
import './skins.css'

const RetroPlayer = () => {
  const t = useText(TEXT)
  const player = usePlayer()
  const service = useMusicService()
  const [savedSkin, setSkin] = useStoredState('rika:winamp:skin', DEFAULT_SKIN)
  const skin = isSkin(savedSkin) ? savedSkin : DEFAULT_SKIN

  // The classic keys: Z previous, X play, C pause, V stop, B next.
  useKeyboardShortcuts({ z: player.prev, x: player.play, c: player.pause, v: player.stop, b: player.next })

  return (
    // data-skin picks a set of CSS variables in skins.css: switching skins is one attribute.
    <div className="wa" data-skin={skin}>
      <section className="wa-window wa-main" aria-label={t.player}>
        <div className="wa-titlebar">
          <span className="wa-titlebar__text">{t.brand}</span>
          <span className="wa-titlebar__lines" aria-hidden="true" />
        </div>
        <Display player={player} skin={skin} />
        <SeekBar player={player} />
        <Controls player={player} />
        <audio {...player.audioProps} />
      </section>

      <Playlist player={player} />
      <ServicePanel service={service} onAdd={player.addDownloads} />
      <SkinPicker value={skin} onChange={setSkin} />

      {service.consentUrl && <ConsentScreen url={service.consentUrl} onRedirect={service.handleRedirect} onClose={service.closeConsent} />}

      <p className="wa-hint">{t.keys}</p>
      <p className="wa-hint">{t.privacy}</p>
    </div>
  )
}

const App = () => {
  return (
    <AppFrame slug="winamp">
      <RetroPlayer />
    </AppFrame>
  )
}

export default App
