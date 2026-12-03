import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Player from './components/Player.jsx'
import { CLIPS } from './clips.js'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  const [index, setIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false) // the first clip waits for a click; the next ones start by themselves

  const choose = (next) => {
    setIndex(next)
    setAutoPlay(true)
  }

  return (
    <main className="video">
      <h1 className="video__title">{t.title}</h1>
      <Player key={CLIPS[index].id} clip={CLIPS[index]} autoPlay={autoPlay} onEnded={() => index < CLIPS.length - 1 && choose(index + 1)} />
      <p className="video__status">{t.shortcuts}</p>

      <h2 className="video__status">{t.playlist}</h2>
      <ul className="video__list">
        {CLIPS.map((clip, i) => (
          <li key={clip.id}>
            <button type="button" className="video__item" aria-current={i === index} onClick={() => choose(i)}>
              {clip.title}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
