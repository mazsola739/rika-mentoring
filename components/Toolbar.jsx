import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

export const COLORS = ['#1c2333', '#f70677', '#fd7701', '#feb800', '#017b6b', '#0197d8', '#9a03b7']
const TOOLS = ['brush', 'eraser', 'line', 'rect', 'ellipse']

const Toolbar = ({ color, size, tool, canUndo, canRedo, onColor, onSize, onTool, onUndo, onRedo, onClear, onSave }) => {
  const t = useText(TEXT)

  return (
    <>
      <div className="paint__toolbar">
        <div className="paint__swatches" role="group" aria-label={t.colors}>
          {COLORS.map((value) => (
            <button
              key={value}
              type="button"
              className={color === value ? 'paint__swatch is-active' : 'paint__swatch'}
              style={{ background: value }}
              aria-label={value}
              aria-pressed={color === value}
              onClick={() => onColor(value)}
            />
          ))}
        </div>
        <label className="paint__size">
          {t.size}
          <input type="range" min="1" max="40" value={size} onChange={(event) => onSize(Number(event.target.value))} />
        </label>
      </div>
      <div className="paint__toolbar">
        {TOOLS.map((name) => (
          <button key={name} type="button" className={tool === name ? 'paint__tool is-active' : 'paint__tool'} aria-pressed={tool === name} onClick={() => onTool(name)}>
            {t.tools[name]}
          </button>
        ))}
      </div>
      <div className="paint__toolbar">
        <button type="button" className="paint__tool" disabled={!canUndo} onClick={onUndo}>
          {t.undo}
        </button>
        <button type="button" className="paint__tool" disabled={!canRedo} onClick={onRedo}>
          {t.redo}
        </button>
        <button type="button" className="paint__tool" onClick={onClear}>
          {t.clear}
        </button>
        <button type="button" className="paint__button" onClick={onSave}>
          {t.save}
        </button>
      </div>
    </>
  )
}

export default Toolbar
