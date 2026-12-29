import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Login from './components/Login.jsx'
import Room from './components/Room.jsx'
import { TEXT } from './text.js'

const KEY = 'chat-name'

const App = () => {
  const t = useText(TEXT)
  // sessionStorage is per tab: two tabs can be two different people.
  const [me, setMe] = useState(() => sessionStorage.getItem(KEY))

  const join = (name) => {
    sessionStorage.setItem(KEY, name)
    setMe(name)
  }

  const leave = () => {
    sessionStorage.removeItem(KEY)
    setMe(null)
  }

  return (
    <main className="ct">
      <h1 className="ct__title">{t.title}</h1>
      <p className="ct__notice">{t.notice}</p>
      {me ? <Room key={me} me={me} onLeave={leave} /> : <Login onJoin={join} />}
    </main>
  )
}

export default App
