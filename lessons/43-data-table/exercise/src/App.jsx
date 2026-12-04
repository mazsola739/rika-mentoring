import './App.css'
import { USERS } from './users.js'

const App = () => {
  return (
    <main className="dt">
      <h1 className="dt__title">Users</h1>
      <p className="dt__note">{USERS.length} made-up users are ready in src/users.js.</p>
    </main>
  )
}

export default App
