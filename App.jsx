import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Gallery from './components/Gallery.jsx'
import LayerEditor from './components/LayerEditor.jsx'
import TemplatePicker from './components/TemplatePicker.jsx'
import { FONTS, drawMeme, hitLayer, loadImage } from './drawMeme.js'
import { TEXT } from './text.js'
import { useFetch } from './useFetch.js'
import { useLocalStorage } from './useLocalStorage.js'

const STICKERS = ['😀', '🔥', '💯', '🚀', '👍', '🎉']
const MAX_SAVED = 12

function App() {
  const t = useText(TEXT)
  const { data, loading, error, reload } = useFetch('/api/memes')
  const [picked, setPicked] = useState(null) // address of the chosen template or uploaded picture
  const [image, setImage] = useState(null)
  const [layers, setLayers] = useState(() => [
    { id: 'top', text: t.starts[0], x: 0.5, y: 0.1, size: 44, color: '#ffffff' },
    { id: 'bottom', text: t.starts[1], x: 0.5, y: 0.9, size: 44, color: '#ffffff' },
  ])
  const [font, setFont] = useState('impact')
  const [problem, setProblem] = useState('')
  const [gallery, setGallery] = useLocalStorage('meme-gallery', [])
  const canvasRef = useRef(null)
  const dragging = useRef(null) // id of the layer being dragged

  const templates = data?.results ?? []
  const url = picked ?? templates[0]?.url ?? null

  // Load the picture whenever its address changes.
  useEffect(() => {
    if (!url) return
    let ignore = false
    loadImage(url)
      .then((loaded) => {
        if (ignore) return
        setImage(loaded)
        setProblem('')
      })
      .catch(() => {
        if (!ignore) setProblem('imageFailed')
      })
    return () => {
      ignore = true
    }
  }, [url])

  // Draw again whenever the picture, the texts or the font change.
  useEffect(() => {
    if (image) drawMeme(canvasRef.current, image, layers, FONTS[font])
  }, [image, layers, font])

  const updateLayer = (id, changes) => setLayers(layers.map((layer) => (layer.id === id ? { ...layer, ...changes } : layer)))
  const removeLayer = (id) => setLayers(layers.filter((layer) => layer.id !== id))
  const addLayer = (text, size) => setLayers([...layers, { id: crypto.randomUUID(), text, x: 0.5, y: 0.5, size, color: '#ffffff' }])

  const onFile = (event) => {
    const file = event.target.files[0]
    event.target.value = '' // so the same file can be chosen again
    if (!file) return
    if (!file.type.startsWith('image/')) return setProblem('notImage')
    const reader = new FileReader()
    reader.onload = () => setPicked(reader.result)
    reader.readAsDataURL(file)
  }

  // Where is the pointer on the canvas, as fractions (0 to 1) of its width and height?
  const fractions = (event) => {
    const box = canvasRef.current.getBoundingClientRect()
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
  }
  const onPointerDown = (event) => {
    const [fx, fy] = fractions(event)
    const id = hitLayer(canvasRef.current, layers, FONTS[font], fx, fy)
    if (!id) return
    dragging.current = id
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event) => {
    if (!dragging.current) return
    const [fx, fy] = fractions(event)
    updateLayer(dragging.current, { x: Math.min(1, Math.max(0, fx)), y: Math.min(1, Math.max(0, fy)) })
  }
  const onPointerUp = () => {
    dragging.current = null
  }

  const download = () => {
    const link = document.createElement('a')
    link.href = canvasRef.current.toDataURL('image/png')
    link.download = 'meme.png'
    link.click()
  }
  const save = () => {
    const saved = { id: crypto.randomUUID(), url: canvasRef.current.toDataURL('image/jpeg', 0.8) }
    setGallery([saved, ...gallery].slice(0, MAX_SAVED))
  }
  const share = async () => {
    const blob = await new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'))
    const file = new File([blob], 'meme.png', { type: 'image/png' })
    if (!navigator.canShare({ files: [file] })) return setProblem('cannotShare')
    navigator.share({ files: [file] }).catch(() => {}) // closing the share sheet counts as an error: ignore it
  }

  return (
    <main className="meme">
      <h1 className="meme__title">{t.title}</h1>

      {loading && <p className="meme__status">{t.loading}</p>}
      {error && (
        <p className="meme__error">
          {error}{' '}
          <button type="button" className="meme__button meme__button--ghost" onClick={reload}>
            {t.retry}
          </button>
        </p>
      )}
      <TemplatePicker templates={templates} selected={url} onPick={setPicked} />
      <label className="meme__upload">
        {t.upload}
        <input type="file" accept="image/*" onChange={onFile} />
      </label>
      {problem && <p className="meme__error">{t[problem]}</p>}

      <canvas
        ref={canvasRef}
        className="meme__canvas"
        role="img"
        aria-label={t.canvasLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />
      <p className="meme__hint">{t.dragHint}</p>

      <LayerEditor layers={layers} onChange={updateLayer} onRemove={removeLayer} />
      <div className="meme__row">
        <label className="meme__row">
          {t.font}
          <select className="meme__input" value={font} onChange={(event) => setFont(event.target.value)}>
            {Object.keys(FONTS).map((key) => (
              <option key={key} value={key}>
                {t.fonts[key]}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="meme__button meme__button--ghost" onClick={() => addLayer(t.newText, 44)}>
          {t.addText}
        </button>
      </div>
      <div className="meme__row" aria-label={t.stickers}>
        {STICKERS.map((sticker) => (
          <button key={sticker} type="button" className="meme__sticker" onClick={() => addLayer(sticker, 90)}>
            {sticker}
          </button>
        ))}
      </div>

      <div className="meme__row">
        <button type="button" className="meme__button" onClick={download}>
          {t.download}
        </button>
        <button type="button" className="meme__button meme__button--ghost" onClick={save}>
          {t.save}
        </button>
        {typeof navigator.canShare === 'function' && (
          <button type="button" className="meme__button meme__button--ghost" onClick={share}>
            {t.share}
          </button>
        )}
      </div>

      <h2>{t.gallery}</h2>
      <Gallery items={gallery} onRemove={(id) => setGallery(gallery.filter((item) => item.id !== id))} />
    </main>
  )
}

export default App
