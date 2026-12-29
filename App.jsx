import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import './app.css'
import Editor from './pages/Editor.jsx'
import Home from './pages/Home.jsx'
import PostPage from './pages/PostPage.jsx'
import './seed.js'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  return (
    <HashRouter>
      <main className="blog">
        <h1 className="blog__title">
          <Link to="/">{t.title}</Link>
        </h1>
        <nav className="blog__nav">
          <NavLink to="/" end>
            {t.home}
          </NavLink>
          <NavLink to="/new">{t.newPost}</NavLink>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post/:id" element={<PostPage />} />
          <Route path="/new" element={<Editor />} />
          <Route path="/edit/:id" element={<Editor />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
