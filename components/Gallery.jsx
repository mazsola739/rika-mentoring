import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

function Gallery({ items, onRemove }) {
  const t = useText(TEXT)
  if (items.length === 0) return <p className="meme__status">{t.galleryEmpty}</p>
  return (
    <ul className="meme__gallery">
      {items.map((item) => (
        <li key={item.id}>
          <img src={item.url} alt={t.savedMeme} />
          <div className="meme__row">
            <a className="meme__button meme__button--ghost" href={item.url} download="meme.jpg">
              {t.download}
            </a>
            <button type="button" className="meme__button meme__button--ghost" aria-label={t.remove} onClick={() => onRemove(item.id)}>
              ×
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default Gallery
