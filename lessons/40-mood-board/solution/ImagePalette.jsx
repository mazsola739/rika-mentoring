import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import useImagePalette from './useImagePalette.js'

// The main colors of the selected picture. A swatch adds that color as a tile;
// "Pin under the picture" lays the whole palette out as a row of tiles below it.
const ImagePalette = ({ src, onAddColor, onPin }) => {
  const t = useText(TEXT)
  const { status, colors } = useImagePalette(src)

  return (
    <div className="mb-palette" role="group" aria-label={t.paletteTitle}>
      <span className="mb-palette__label">{t.paletteTitle}</span>
      {status === 'loading' && <span className="mb-palette__status">{t.paletteLoading}</span>}
      {status === 'error' && <span className="mb-palette__status">{t.paletteFailed}</span>}
      {status === 'ready' && (
        <>
          <span className="mb-palette__swatches">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                className="mb-swatch"
                style={{ background: color }}
                aria-label={t.addTile(color)}
                title={color}
                onClick={() => onAddColor(color)}
              />
            ))}
          </span>
          <button type="button" className="btn btn--ghost mb-small" onClick={() => onPin(colors)}>
            {t.pinPalette}
          </button>
        </>
      )}
    </div>
  )
}

export default ImagePalette
