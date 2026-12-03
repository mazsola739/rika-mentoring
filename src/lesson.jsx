import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import lessons from '@shared/lessons.json'
import AppFrame from '@shared/ui/AppFrame.jsx'
import '@shared/ui/theme.css'

// The page of a lesson that is still empty: lesson.html?n=2
const empty = lessons.filter((l) => !l.dir)
const asked = Number(new URLSearchParams(window.location.search).get('n'))
const lesson = empty.find((l) => l.n === asked) ?? empty[0]

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppFrame slug={lesson.slug} />
  </StrictMode>,
)
