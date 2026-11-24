import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { THEMES } from './themes.js'
import Icon from './Icon.jsx'

const ThemePicker = ({ theme, onChange }) => {
  const t = useText(TEXT)

  return (
    <div className="lr-themes" role="group" aria-label={t.theme}>
      {Object.keys(THEMES).map((key) => (
        <button key={key} type="button" className="lr-theme" aria-pressed={theme === key} onClick={() => onChange(key)}>
          <Icon name={THEMES[key].icon} size={18} />
          {t.themes[key]}
        </button>
      ))}
    </div>
  )
}

export default ThemePicker
