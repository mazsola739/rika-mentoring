import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import './app.css'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { AuthProvider, useAuth } from './auth.jsx'
import Admin from './pages/Admin.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import Register from './pages/Register.jsx'
import { TEXT } from './text.js'

const Header = () => {
  const t = useText(TEXT)
  const { user, signOut } = useAuth()

  return (
    <header className="au__head">
      <h1 className="au__title">
        <Link to="/">
          {t.title}
        </Link>
      </h1>
      <nav className="au__nav">
        {user ? (
          <>
            <NavLink to="/profile">{t.nav.profile}</NavLink>
            {user.role === 'admin' && <NavLink to="/admin">{t.nav.admin}</NavLink>}
            <button type="button" className="au__button au__button--ghost" onClick={signOut}>
              {t.nav.logout}
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">{t.nav.login}</NavLink>
            <NavLink to="/register">{t.nav.register}</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}

const App = () => {
  const t = useText(TEXT)

  return (
    <HashRouter>
      <AuthProvider>
        <main className="au">
          <Header />
          <p className="au__notice">{t.simulation}</p>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <Admin />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </AuthProvider>
    </HashRouter>
  )
}

export default App
