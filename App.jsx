import { useEffect, useMemo, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Flipbook from './components/Flipbook.jsx'
import Stage from './components/Stage.jsx'
import { FILTERS } from './filters.js'
import { buildStrip, FRAMES, SHOTS, snapshot } from './strip.js'
import { TEXT } from './text.js'
import { useCamera } from './useCamera.js'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const KEY = 'booth-gallery'

const loadGallery = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

const App = () => {
  const t = useText(TEXT)
  const camera = useCamera()
  const canvasRef = useRef(null)
  const alive = useRef(true)
  const [filter, setFilter] = useState('none')
  const [frame, setFrame] = useState('plain')
  const [count, setCount] = useState(null) // 3, 2, 1 while counting down; null when idle
  const [flash, setFlash] = useState(false)
  const [shots, setShots] = useState([])
  const [gallery, setGallery] = useState(loadGallery)
  const busy = count !== null
  const done = shots.length === SHOTS

  // The page may close in the middle of a countdown.
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const run = async () => {
    setShots([])
    const taken = []
    for (let i = 0; i < SHOTS; i++) {
      for (let n = 3; n >= 1; n--) {
        setCount(n)
        await sleep(800)
        if (!alive.current) return
      }
      setCount(0)
      setFlash(true)
      taken.push(snapshot(canvasRef.current))
      setShots([...taken])
      await sleep(250)
      if (!alive.current) return
      setFlash(false)
    }
    setCount(null)
  }

  // The finished picture is calculated from the shots and the chosen frame, so changing the frame redraws it at once.
  const picture = useMemo(() => (done ? buildStrip(shots, frame, t.caption(new Date().toLocaleDateString())) : null), [shots, frame, done, t])
  const url = useMemo(() => (picture ? picture.toDataURL('image/png') : ''), [picture])
  const flipUrls = useMemo(() => shots.map((shot) => shot.toDataURL('image/jpeg', 0.7)), [shots])

  const save = () => {
    const next = [picture.toDataURL('image/jpeg', 0.8), ...gallery].slice(0, 8)
    setGallery(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage full: the picture stays on the page, it just is not remembered
    }
  }

  const removeFromGallery = (index) => {
    const next = gallery.filter((_, i) => i !== index)
    setGallery(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  return (
    <main className="booth">
      <h1 className="booth__title">{t.title}</h1>
      <p className="booth__meta">{camera.status === 'loading' ? t.loading : camera.status === 'live' ? t.live : t.pattern}</p>

      <Stage canvasRef={canvasRef} video={camera.video} filter={filter} count={count} flash={flash} />

      <div className="booth__row" role="group" aria-label={t.filters}>
        {FILTERS.map((name) => (
          <button key={name} type="button" className={filter === name ? 'booth__chip is-on' : 'booth__chip'} aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {t.filterNames[name]}
          </button>
        ))}
      </div>

      <div className="booth__row">
        <button type="button" className="booth__button" disabled={busy || camera.status === 'loading'} onClick={run}>
          {busy ? t.shooting(Math.min(shots.length + 1, SHOTS), SHOTS) : done ? t.again : t.start}
        </button>
      </div>

      {shots.length > 0 && (
        <div className="booth__thumbs">
          {shots.map((shot, i) => (
            <img key={i} className="booth__thumb" src={shot.toDataURL('image/jpeg', 0.5)} alt="" />
          ))}
        </div>
      )}

      {done && !busy && (
        <section className="booth__card">
          <h2 className="booth__heading">{t.result}</h2>
          <div className="booth__row" role="group" aria-label={t.frames}>
            {FRAMES.map((name) => (
              <button key={name} type="button" className={frame === name ? 'booth__chip is-on' : 'booth__chip'} aria-pressed={frame === name} onClick={() => setFrame(name)}>
                {t.frameNames[name]}
              </button>
            ))}
          </div>
          <img className="booth__result" src={url} alt={t.result} />
          <div className="booth__row">
            <a className="booth__button" href={url} download="photo-booth.png">
              {t.download}
            </a>
            <button type="button" className="booth__button booth__button--ghost" onClick={save}>
              {t.save}
            </button>
          </div>
          <h3 className="booth__subheading">{t.flipbook}</h3>
          <Flipbook urls={flipUrls} />
        </section>
      )}

      <section className="booth__card">
        <h2 className="booth__heading">{t.gallery}</h2>
        {gallery.length === 0 ? (
          <p className="booth__meta">{t.noGallery}</p>
        ) : (
          <ul className="booth__gallery">
            {gallery.map((item, index) => (
              <li key={index} className="booth__gallery-item">
                <img src={item} alt="" />
                <button type="button" className="booth__icon" aria-label={t.remove} onClick={() => removeFromGallery(index)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
