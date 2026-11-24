import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { TOOLS } from './tools.js'
import Icon from './Icon.jsx'

// Toggle buttons: aria-pressed tells screen readers which tool is on.
const ToolPicker = ({ tool, onChange }) => {
  const t = useText(TEXT)
  return (
    <div className="dr-tools" role="group" aria-label={t.tools}>
      {TOOLS.map(({ name, key }) => (
        <button
          key={name}
          type="button"
          className="dr-tool"
          aria-pressed={tool === name}
          onClick={() => onChange(name)}
          title={`${t.tool[name]} (${key.toUpperCase()})`}
        >
          <Icon name={name} />
          <span className="dr-tool__label">{t.tool[name]}</span>
        </button>
      ))}
    </div>
  )
}

export default ToolPicker
