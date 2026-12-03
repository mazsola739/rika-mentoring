import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@shared/ui/theme.css'
import AppFrame from '@shared/ui/AppFrame.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppFrame slug="password-generator">
      <App />
    </AppFrame>
  </StrictMode>,
)
