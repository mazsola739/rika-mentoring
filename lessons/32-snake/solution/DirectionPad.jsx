import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

const ROTATION = { up: 0, right: 90, down: 180, left: 270 }

// Four arrow buttons for mouse and touch screens.
const DirectionPad = ({ onSteer }) => {
  const t = useText(TEXT)
  return (
    <div className="sn-pad" role="group" aria-label={t.pad}>
      {['up', 'left', 'right', 'down'].map((dir) => (
        <button
          key={dir}
          type="button"
          className={`sn-pad__btn sn-pad__btn--${dir}`}
          aria-label={t.dirs[dir]}
          // pointerdown turns the snake the moment a finger touches the button, without waiting for the click.
          // preventDefault keeps the focus on the board. A click with detail 0 comes from the keyboard.
          onPointerDown={(e) => {
            e.preventDefault()
            onSteer(dir)
          }}
          onClick={(e) => e.detail === 0 && onSteer(dir)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={{ rotate: `${ROTATION[dir]}deg` }}>
            <path d="M6 15l6-6 6 6" />
          </svg>
        </button>
      ))}
    </div>
  )
}

export default DirectionPad
