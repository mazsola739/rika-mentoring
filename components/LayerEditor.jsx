import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

function LayerEditor({ layers, onChange, onRemove }) {
  const t = useText(TEXT)
  return (
    <ul className="meme__layers">
      {layers.map((layer) => (
        <li key={layer.id} className="meme__layer">
          <input
            className="meme__input"
            value={layer.text}
            aria-label={t.text}
            onChange={(event) => onChange(layer.id, { text: event.target.value })}
          />
          <input
            type="range"
            min="16"
            max="140"
            value={layer.size}
            aria-label={t.size}
            onChange={(event) => onChange(layer.id, { size: Number(event.target.value) })}
          />
          <input
            type="color"
            value={layer.color}
            aria-label={t.color}
            onChange={(event) => onChange(layer.id, { color: event.target.value })}
          />
          <button type="button" className="meme__button meme__button--ghost" aria-label={t.remove} onClick={() => onRemove(layer.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  )
}

export default LayerEditor
