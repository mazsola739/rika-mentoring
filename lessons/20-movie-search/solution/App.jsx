import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import './app.css'
import Detail from './pages/Detail.jsx'
import Favorites from './pages/Favorites.jsx'
import Search from './pages/Search.jsx'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  return (
    <HashRouter>
      <main className="movies">
        <h1 className="movies__title">{t.title}</h1>
        <nav className="movies__nav">
          <NavLink to="/" end>
            {t.search}
          </NavLink>
          <NavLink to="/favorites">{t.favorites}</NavLink>
        </nav>
        <Routes>
          <Route path="/" element={<Search />} />
          <Route path="/movie/:id" element={<Detail />} />
          <Route path="/favorites" element={<Favorites />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
