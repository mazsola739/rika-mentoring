import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { APPS } from '../apps.jsx'
import { useDesktop } from '../desktop.jsx'
import { ICONS } from '../icons.jsx'
import { TEXT } from '../text.js'
import Clock from './Clock.jsx'

// The bar at the bottom: the Start button with its menu, one button per open window, and the clock.
const Taskbar = () => {
  const t = useText(TEXT)
  const { state, dispatch, active } = useDesktop()
  const [menuOpen, setMenuOpen] = useState(false)
  const bar = useRef(null)

  // While the menu is open, a click anywhere outside the bar closes it.
  useEffect(() => {
    if (!menuOpen) return
    const close = (event) => {
      if (!bar.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [menuOpen])

  const open = (app) => {
    dispatch({ type: 'open', id: app.id, w: app.w, h: app.h })
    setMenuOpen(false)
  }

  // Clicking the button of the active window minimizes it; any other click brings the window up.
  const toggle = (win) => dispatch({ type: win.id === active ? 'minimize' : 'focus', id: win.id })

  return (
    <div className="os__taskbar" ref={bar}>
      <button type="button" className="os__start" aria-expanded={menuOpen} aria-haspopup="menu" onClick={() => setMenuOpen(!menuOpen)}>
        {t.start}
      </button>
      {menuOpen && (
        <ul className="os__menu" role="menu" aria-label={t.startMenu}>
          {APPS.map((app) => {
            const Icon = ICONS[app.id]
            return (
              <li key={app.id} role="none">
                <button type="button" role="menuitem" onClick={() => open(app)}>
                  <Icon />
                  {t.apps[app.id]}
                </button>
              </li>
            )
          })}
          <li role="none">
            <hr />
          </li>
          <li role="none">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                dispatch({ type: 'closeAll' })
                setMenuOpen(false)
              }}
            >
              {t.closeAll}
            </button>
          </li>
        </ul>
      )}
      <div className="os__tasks">
        {state.windows.map((win) => {
          const Icon = ICONS[win.id]
          return (
            <button key={win.id} type="button" className="os__task" aria-pressed={win.id === active} onClick={() => toggle(win)}>
              <Icon />
              {t.apps[win.id]}
            </button>
          )
        })}
      </div>
      <Clock />
    </div>
  )
}

export default Taskbar
