import { useText } from '@shared/i18n.js'
import { useTheme } from '../ThemeContext.jsx'
import { TEXT } from '../text.js'
import './ThemeToggle.css'

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const t = useText(TEXT)

  return (
    <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'} onClick={toggle}>
      {theme === 'dark' ? t.light : t.dark}
    </button>
  )
}

export default ThemeToggle
