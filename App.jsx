import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import './app.css'
import Home from './pages/Home.jsx'
import ItemPage from './pages/ItemPage.jsx'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  return (
    <HashRouter>
      <main className="reviews">
        <h1 className="reviews__title">
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
            {t.title}
          </Link>
        </h1>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/item/:id" element={<ItemPage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}

export default App
