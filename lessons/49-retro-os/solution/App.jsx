import { useText } from '@shared/i18n.js'
import './app.css'
import Screen from './components/Screen.jsx'
import { DesktopProvider } from './desktop.jsx'
import { TEXT } from './text.js'

const App = () => {
  const t = useText(TEXT)
  return (
    <main className="os">
      <h1 className="os__title">{t.title}</h1>
      <p className="os__notice">
        {t.notice} {t.hint}
      </p>
      <DesktopProvider>
        <Screen />
      </DesktopProvider>
    </main>
  )
}

export default App
