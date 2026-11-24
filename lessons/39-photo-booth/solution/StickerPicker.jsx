import { useText } from '@shared/i18n.js'
import { MAX_SIZE, MIN_SIZE } from './StickerLayer.jsx'
import { STICKERS, stickerSrc } from './stickers.js'
import { canDetectFaces } from './useFaceTracking.js'
import { TEXT } from './text.js'

// Which stickers are on, whether they follow the face, and the size of the active sticker.
// `faceHint` is a key of t.faceHints: what face tracking is doing right now.
const StickerPicker = ({ stickers, onToggle, followFace, onFollowFace, faceHint, active, onResize, disabled }) => {
  const t = useText(TEXT)
  const isOn = (kind) => stickers.some((s) => s.kind === kind)
  const dragging = faceHint !== 'tracking'

  return (
    <fieldset className="pb-group" disabled={disabled}>
      <legend>{t.groups.stickers}</legend>
      <div className="pb-chips">
        {STICKERS.map(({ kind }) => (
          <button key={kind} type="button" className="chip pb-sticker-chip" aria-pressed={isOn(kind)} onClick={() => onToggle(kind)}>
            <img src={stickerSrc(kind)} alt="" />
            {t.stickerNames[kind]}
          </button>
        ))}
      </div>

      {canDetectFaces && (
        <label className="pb-check">
          <input type="checkbox" checked={followFace} onChange={(event) => onFollowFace(event.target.checked)} />
          {t.followFace}
        </label>
      )}
      <p className="pb-hint" aria-live="polite">
        {t.faceHints[faceHint]}
      </p>

      {stickers.length > 0 && dragging && (
        <>
          <p className="pb-hint">{t.stickerHelp}</p>
          {active && (
            <label className="field pb-size">
              <span>{t.stickerSize(t.stickerNames[active.kind])}</span>
              <input
                type="range"
                min={MIN_SIZE * 100}
                max={MAX_SIZE * 100}
                value={Math.round(active.size * 100)}
                onChange={(event) => onResize(active.kind, Number(event.target.value) / 100)}
              />
            </label>
          )}
        </>
      )}
    </fieldset>
  )
}

export default StickerPicker
