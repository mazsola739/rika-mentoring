import { useId } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import Icon from './Icon.jsx'

// The list of layers. The drawing keeps them bottom first; the list shows the top layer first,
// as drawing programs do. Up means "in front of the others".
const LayerPanel = ({ layers, activeLayer, hidden, canAdd, onSelect, onToggle, onMove, onAdd, onDelete }) => {
  const t = useText(TEXT)
  const titleId = useId()
  const topFirst = [...layers].reverse()
  const active = layers.find((layer) => layer.id === activeLayer)

  return (
    <section className="dr-panel" aria-labelledby={titleId}>
      <h3 id={titleId} className="dr-panel__title">
        {t.layers}
      </h3>

      <ul className="dr-layers">
        {topFirst.map((layer, index) => {
          const name = t.layerName(layer.n)
          const isHidden = hidden.includes(layer.id)
          const isActive = layer.id === activeLayer
          return (
            <li key={layer.id} className={`dr-layer${isActive ? ' is-active' : ''}`}>
              <button
                type="button"
                className="dr-icon-btn"
                aria-pressed={!isHidden}
                aria-label={t.visibility(name)}
                title={isHidden ? t.show : t.hide}
                onClick={() => onToggle(layer.id)}
              >
                <Icon name={isHidden ? 'hidden' : 'visible'} />
              </button>
              <button type="button" className="dr-layer__name" aria-pressed={isActive} onClick={() => onSelect(layer.id)}>
                <span>{name}</span>
                {isActive && <small>{t.drawingHere}</small>}
                {isHidden && <small className="dr-layer__hidden">{t.hiddenTag}</small>}
              </button>
              <button
                type="button"
                className="dr-icon-btn"
                aria-label={t.moveUp(name)}
                title={t.up}
                disabled={index === 0}
                onClick={() => onMove(layer.id, 1)}
              >
                <Icon name="up" size={18} />
              </button>
              <button
                type="button"
                className="dr-icon-btn"
                aria-label={t.moveDown(name)}
                title={t.down}
                disabled={index === topFirst.length - 1}
                onClick={() => onMove(layer.id, -1)}
              >
                <Icon name="down" size={18} />
              </button>
            </li>
          )
        })}
      </ul>

      <div className="dr-panel__actions">
        <button type="button" className="btn btn--ghost" onClick={onAdd} disabled={!canAdd}>
          <Icon name="plus" size={18} />
          {t.addLayer}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={onDelete}
          disabled={layers.length < 2}
          aria-label={active ? t.deleteLayerOf(t.layerName(active.n)) : t.deleteLayer}
        >
          <Icon name="trash" size={18} />
          {t.deleteLayer}
        </button>
      </div>
    </section>
  )
}

export default LayerPanel
