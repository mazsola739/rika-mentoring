import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Lightbox from './components/Lightbox.jsx'
import { IMAGES } from './images.js'
import { TEXT } from './text.js'

function App() {
  const t = useText(TEXT)
  const [uploads, setUploads] = useState([])
  const [index, setIndex] = useState(null) // the open picture, or null when the lightbox is closed

  const images = [...IMAGES, ...uploads]

  const step = (change) => setIndex((current) => (current + change + images.length) % images.length)

  const addFiles = (event) => {
    const added = Array.from(event.target.files).map((file) => ({
      id: crypto.randomUUID(),
      title: file.name,
      src: URL.createObjectURL(file),
      uploaded: true,
    }))
    setUploads([...uploads, ...added])
    event.target.value = '' // so that the same file can be chosen again
  }

  const removeUpload = (image) => {
    URL.revokeObjectURL(image.src)
    setUploads(uploads.filter((item) => item.id !== image.id))
  }

  return (
    <main className="gallery">
      <h1 className="gallery__title">{t.title}</h1>

      <div className="gallery__bar">
        <label className="gallery__upload">
          <span className="gallery__button gallery__button--ghost">{t.upload}</span>
          <input type="file" accept="image/*" multiple onChange={addFiles} />
        </label>
      </div>

      <ul className="gallery__grid">
        {images.map((image, position) => (
          <li key={image.id} className="gallery__item">
            <button type="button" className="gallery__thumb" aria-label={t.open(image.title)} onClick={() => setIndex(position)}>
              <img src={image.src} alt={image.title} loading="lazy" />
            </button>
            {image.uploaded && (
              <button type="button" className="gallery__remove" aria-label={t.remove(image.title)} onClick={() => removeUpload(image)}>
                ×
              </button>
            )}
          </li>
        ))}
      </ul>

      {index !== null && (
        <Lightbox
          image={images[index]}
          position={index + 1}
          total={images.length}
          onStep={step}
          onClose={() => setIndex(null)}
        />
      )}
    </main>
  )
}

export default App
