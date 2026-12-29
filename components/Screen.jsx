import { useText } from '@shared/i18n.js'
import { APPS, findApp } from '../apps.jsx'
import { useDesktop } from '../desktop.jsx'
import { ICONS } from '../icons.jsx'
import { TEXT } from '../text.js'
import Taskbar from './Taskbar.jsx'
import Window from './Window.jsx'

// The whole screen: icons on the desktop, the windows, and the taskbar on top of everything.
const Screen = () => {
  const t = useText(TEXT)
  const { state, dispatch, active } = useDesktop()
  const open = (app) => dispatch({ type: 'open', id: app.id, w: app.w, h: app.h })

  return (
    <div className="os__screen" role="group" aria-label={t.screen}>
      <div className="os__icons">
        {APPS.map((app) => {
          const Icon = ICONS[app.id]
          return (
            <button key={app.id} type="button" className="os__icon" onDoubleClick={() => open(app)} onKeyDown={(event) => event.key === 'Enter' && open(app)}>
              <Icon />
              {t.apps[app.id]}
            </button>
          )
        })}
      </div>
      {state.windows.map((win) => (
        <Window key={win.id} win={win} app={findApp(win.id)} active={win.id === active} />
      ))}
      <Taskbar />
    </div>
  )
}

export default Screen
