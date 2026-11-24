import { useLang, useText } from '@shared/i18n.js'
import { MAX_PICTURES } from './useGallery.js'
import { TEXT } from './text.js'

// 3456789 → "3.3 MB" (or "3,3 MB" in Hungarian)
const formatBytes = (bytes, locale) => {
  const gigabytes = bytes >= 1024 ** 3
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: gigabytes ? 'gigabyte' : 'megabyte',
    maximumFractionDigits: 1,
  }).format(bytes / 1024 ** (gigabytes ? 3 : 2))
}

const fileName = (picture) => {
  const stamp = new Date(picture.createdAt).toISOString().slice(0, 19).replace(/[:T]/g, '-')
  return `photo-booth-${stamp}.${picture.kind === 'gif' ? 'gif' : 'jpg'}`
}

// How the gallery is stored and how much room it takes: the limits, said plainly.
const StorageNote = ({ gallery, locale }) => {
  const t = useText(TEXT)
  if (gallery.status === 'loading') return <p className="pb-muted">{t.storage.loading}</p>
  if (gallery.status === 'memory') return <p className="pb-muted">{t.storage.memory}</p>
  return (
    <p className="pb-muted">
      {t.storage.ready(gallery.pictures.length, MAX_PICTURES, formatBytes(gallery.used, locale))}
      {gallery.quota ? ` ${t.storage.quota(formatBytes(gallery.quota, locale))}` : ''}
    </p>
  )
}

// The saved pictures: the chosen one large with Download and Delete, the others as thumbnails.
const Gallery = ({ gallery, selectedId, onSelect, onRemove }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'
  const when = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
  const { pictures } = gallery
  const selected = pictures.find((p) => p.id === selectedId) ?? pictures[0]
  const altOf = (picture) => t.alt(t.kinds[picture.kind], when.format(picture.createdAt))

  return (
    <section className="pb-gallery" aria-labelledby="pb-gallery-title">
      <h2 id="pb-gallery-title" className="pb-title">
        {t.gallery}
      </h2>
      <StorageNote gallery={gallery} locale={locale} />

      {pictures.length === 0 ? (
        gallery.status !== 'loading' && <p className="pb-empty">{t.galleryEmpty}</p>
      ) : (
        <div className="pb-gallery__layout">
          <figure className={`pb-result is-${selected.kind}`}>
            <img src={selected.url} alt={altOf(selected)} />
            <figcaption>
              <a className="btn" href={selected.url} download={fileName(selected)}>
                {t.download[selected.kind]}
              </a>
              <button type="button" className="btn btn--ghost" onClick={() => onRemove(selected.id)}>
                {t.remove}
              </button>
            </figcaption>
          </figure>

          <ul className="pb-thumbs">
            {pictures.map((picture, i) => (
              <li key={picture.id}>
                <button
                  type="button"
                  className="pb-thumb"
                  aria-pressed={selected.id === picture.id}
                  aria-label={`${t.open(pictures.length - i)}: ${altOf(picture)}`}
                  onClick={() => onSelect(picture.id)}
                >
                  <img src={picture.url} alt="" />
                  {picture.kind === 'gif' && <span className="pb-thumb__tag">GIF</span>}
                  {!picture.stored && gallery.status === 'ready' && (
                    <span className="pb-thumb__tag pb-thumb__tag--warn">{t.notStoredBadge}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default Gallery
