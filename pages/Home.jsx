import { Link } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import { useAuth } from '../auth.jsx'
import { forgetEverything } from '../authApi.js'
import { TEXT } from '../text.js'

const Home = () => {
  const t = useText(TEXT)
  const { user, signOut } = useAuth()

  const reset = () => {
    forgetEverything()
    signOut()
  }

  return (
    <div className="au__card">
      <h2>{user ? `${t.hello}, ${user.name}!` : t.welcome}</h2>
      <p>{t.intro}</p>
      {user ? (
        <Link to="/profile" className="au__button">
          {t.nav.profile}
        </Link>
      ) : (
        <Link to="/register" className="au__button">
          {t.nav.register}
        </Link>
      )}
      <button type="button" className="au__button au__button--ghost" onClick={reset}>
        {t.reset}
      </button>
    </div>
  )
}

export default Home
