import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@shared/ui/theme.css'
import { startMockApi } from '@shared/mock-api/msw.js'
import { handlers } from './mocks/handlers.js'
import App from './App.jsx'

// Start the lesson's pretend photo service first, so the first pictures on the board already come from it.
await startMockApi(handlers)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
