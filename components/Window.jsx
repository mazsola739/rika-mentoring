import { useText } from '@shared/i18n.js'
import { useDesktop } from '../desktop.jsx'
import { ICONS } from '../icons.jsx'
import { useDrag } from '../useDrag.js'
import { TEXT } from '../text.js'

// One window: a title bar you can drag, three buttons, the app inside, and a grip in the corner to resize.
const Window = ({ win, app, active }) => {
  const t = useText(TEXT)
  const { dispatch } = useDesktop()
  const Icon = ICONS[app.id]
  const title = t.apps[app.id]

  const move = useDrag(
    () => ({ x: win.x, y: win.y }),
    (dx, dy, start) => dispatch({ type: 'move', id: win.id, x: start.x + dx, y: Math.max(0, start.y + dy) }),
  )
  const resize = useDrag(
    () => ({ w: win.w, h: win.h }),
    (dx, dy, start) => dispatch({ type: 'resize', id: win.id, w: start.w + dx, h: start.h + dy }),
  )

  const className = ['os__window', active && 'os__window--active', win.maximized && 'os__window--max', win.minimized && 'os__window--min'].filter(Boolean).join(' ')

  return (
    <section className={className} style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }} aria-label={title} onPointerDown={() => !active && dispatch({ type: 'focus', id: win.id })}>
      <div className="os__bar" {...move} onDoubleClick={() => dispatch({ type: 'toggleMax', id: win.id })}>
        <Icon />
        <span className="os__bar-title">{title}</span>
        <button type="button" className="os__btn" aria-label={t.minimize} onClick={() => dispatch({ type: 'minimize', id: win.id })}>
          _
        </button>
        <button type="button" className="os__btn" aria-label={win.maximized ? t.restore : t.maximize} onClick={() => dispatch({ type: 'toggleMax', id: win.id })}>
          {win.maximized ? '❐' : '□'}
        </button>
        <button type="button" className="os__btn" aria-label={t.close} onClick={() => dispatch({ type: 'close', id: win.id })}>
          ×
        </button>
      </div>
      <div className="os__body">
        <app.Component />
      </div>
      {!win.maximized && <div className="os__grip" {...resize} />}
    </section>
  )
}

export default Window
