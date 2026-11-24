import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@shared/ui/theme.css'
import { addManifestLink } from './pwa.js'
import App from './App.jsx'

// The web app manifest makes the page installable (name, icons, start page, its own window).
addManifestLink()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
