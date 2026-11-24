import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import Icon from './Icon.jsx'
import ToolPicker from './ToolPicker.jsx'
import SizeSlider from './SizeSlider.jsx'
import ColorPicker from './ColorPicker.jsx'

const Toolbar = ({ tool, onTool, size, onSize, color, onColor, canUndo, canRedo, canClear, onUndo, onRedo, onClear, onSave }) => {
  const t = useText(TEXT)
  const erasing = tool === 'eraser'

  return (
    <div className="dr-toolbar">
      <ToolPicker tool={tool} onChange={onTool} />
      <SizeSlider size={size} color={erasing ? '#ffffff' : color} onChange={onSize} />
      <ColorPicker color={color} active={!erasing} onChange={onColor} />

      <div className="dr-actions" role="group" aria-label={t.actions}>
        <button type="button" className="dr-action" onClick={onUndo} disabled={!canUndo} title={`${t.undo} (Ctrl+Z)`}>
          <Icon name="undo" />
          <span className="dr-action__label">{t.undo}</span>
        </button>
        <button type="button" className="dr-action" onClick={onRedo} disabled={!canRedo} title={`${t.redo} (Ctrl+Y)`}>
          <Icon name="redo" />
          <span className="dr-action__label">{t.redo}</span>
        </button>
        <button type="button" className="dr-action" onClick={onClear} disabled={!canClear} title={t.clear}>
          <Icon name="clear" />
          <span className="dr-action__label">{t.clear}</span>
        </button>
        <button type="button" className="btn dr-save" onClick={onSave}>
          <Icon name="download" />
          {t.download}
        </button>
      </div>
    </div>
  )
}

export default Toolbar
