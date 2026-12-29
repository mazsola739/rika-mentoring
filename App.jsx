import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import './app.css'
import Feed from './pages/Feed.jsx'
import NewPost from './pages/NewPost.jsx'
import PostPage from './pages/PostPage.jsx'
import { TEXT } from './text.js'

const App = () => {
  const t = useText(TEXT)

  return (
    <HashRouter>
      <main className="fd">
        <header className="fd__head">
          <h1 className="fd__title">
            <Link to="/">{t.title}</Link>
          </h1>
          <Link to="/new" className="fd__button">
            {t.newPost}
          </Link>
        </header>
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/post/:id" element={<PostPage />} />
          <Route path="/new" element={<NewPost />} />
        </Routes>
        <p className="fd__muted">{t.note}</p>
      </main>
    </HashRouter>
  )
}

export default App
