import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import './app.css'
import Detail from './pages/Detail.jsx'
import List from './pages/List.jsx'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  return (
    <HashRouter>
      <main className="wiki">
        <h1 className="wiki__title">
          <Link to="/" className="wiki__home">
            {t.title}
          </Link>
        </h1>
        <Routes>
          <Route path="/" element={<List />} />
          <Route path="/character/:id" element={<Detail />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
