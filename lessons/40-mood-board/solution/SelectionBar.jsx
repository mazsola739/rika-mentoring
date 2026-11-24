import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { colorName } from './colors.js'
import { isUpload } from './useBoards.js'
import ImagePalette from './ImagePalette.jsx'

// The toolbar above the board: what is selected and what can be done with it.
const SelectionBar = ({ item, editing, colors, onColor, onEdit, onFront, onRemove, onAddColor, onPinPalette }) => {
  const t = useText(TEXT)
  const lang = useLang()
  if (!item) return <p className="mb-bar mb-tip">{t.tip}</p>

  const kind = { note: t.note, color: t.tile, image: isUpload(item) ? t.upload : t.picture }[item.type]
  // Notes and color tiles can be recolored; pictures cannot.
  const recolor = item.type === 'note' || item.type === 'color'

  return (
    <div className="mb-bar" role="toolbar" aria-label={`${t.selected}: ${kind}`}>
      <span className="mb-bar__label">
        <span>
          {t.selected}: <strong>{kind}</strong>
        </span>
        {item.credit && <small className="mb-bar__credit">{t.credit(item.credit)}</small>}
      </span>

      {recolor && (
        <span className="mb-bar__colors" role="group" aria-label={item.type === 'note' ? t.noteColor : t.tileColor}>
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              className="mb-swatch mb-swatch--round"
              style={{ background: color }}
              aria-pressed={item.color.toUpperCase() === color.toUpperCase()}
              aria-label={t.colorName(colorName(color, lang))}
              title={colorName(color, lang)}
              onClick={() => onColor(color)}
            />
          ))}
        </span>
      )}

      {item.type === 'image' && <ImagePalette src={item.src} onAddColor={onAddColor} onPin={onPinPalette} />}

      <span className="mb-bar__actions">
        {item.type === 'note' && (
          <button
            type="button"
            className="btn btn--ghost mb-small"
            // While editing, keep the focus in the note until the click; then onEdit blurs it, which saves.
            onMouseDown={(e) => editing && e.preventDefault()}
            onClick={onEdit}
          >
            {editing ? t.done : t.edit}
          </button>
        )}
        <button type="button" className="btn btn--ghost mb-small" onClick={onFront}>
          {t.front}
        </button>
        <button type="button" className="btn btn--ghost mb-small mb-danger-text" onClick={onRemove}>
          {t.remove}
        </button>
      </span>
    </div>
  )
}

export default SelectionBar
