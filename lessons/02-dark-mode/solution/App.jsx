import './App.css'
import Article from './components/Article.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { ThemeProvider, useTheme } from './ThemeContext.jsx'

function Page() {
  const { theme } = useTheme()

  return (
    <main className="app" data-theme={theme}>
      <header className="app__bar">
        <ThemeToggle />
      </header>
      <Article />
    </main>
  )
}

function App() {
  return (
    <ThemeProvider>
      <Page />
    </ThemeProvider>
  )
}

export default App
