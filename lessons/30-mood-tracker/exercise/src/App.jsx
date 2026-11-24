import './App.css'

// The page of the exercise: for now only the title band and a placeholder line.
const App = () => {
  return (
    <div className="tracker">
      <header className="tracker__header">
        <h1>Mood Tracker</h1>
        <p>One emoji a day, and the months tell their story.</p>
      </header>

      <p className="placeholder">Your mood journal will appear here.</p>
    </div>
  )
}

export default App
