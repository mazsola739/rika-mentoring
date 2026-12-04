import About from './apps/About.jsx'
import Minesweeper from './apps/Minesweeper.jsx'
import Notepad from './apps/Notepad.jsx'
import Player from './apps/Player.jsx'

// The list of mini apps. To add an app: write its component, add one line here (and a title in text.js).
export const APPS = [
  { id: 'notepad', Component: Notepad, w: 380, h: 300 },
  { id: 'mines', Component: Minesweeper, w: 320, h: 400 },
  { id: 'player', Component: Player, w: 340, h: 380 },
  { id: 'about', Component: About, w: 320, h: 200 },
]

export const findApp = (id) => APPS.find((app) => app.id === id)
