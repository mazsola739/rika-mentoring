import { useEffect, useState } from 'react'
import { extractPalette } from '../palette.js'

const Palette = ({ src, t, onAdd }) => {
  const [colors, setColors] = useState([])

  useEffect(() => {
    if (!src) return
    let cancelled = false
    extractPalette(src).then((list) => !cancelled && setColors(list))
    return () => {
      cancelled = true
    }
  }, [src])

  return (
    <section className="mood__card">
      <h2 className="mood__heading">{t.palette}</h2>
      {!src ? (
        <p className="mood__meta">{t.paletteHint}</p>
      ) : (
        <ul className="mood__colors">
          {colors.map((color) => (
            <li key={color}>
              <button type="button" className="mood__chip" style={{ background: color }} title={`${t.addSwatch}: ${color}`} aria-label={`${t.addSwatch}: ${color}`} onClick={() => onAdd(color)}>
                {color}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Palette
