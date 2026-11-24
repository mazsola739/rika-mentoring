import { useId } from 'react'
import { useLesson } from '@shared/ui/AppFrame.jsx'
import { PEACOCK_PALETTE } from '@shared/ui/palette.js'
import { useLang, useText } from '@shared/i18n.js'
import ChipRow from './ChipRow.jsx'
import { FILTER_KEYS } from './filters.js'
import { FRAME_STYLES, usesColor } from './frames.js'
import { TEXT } from './text.js'

export const CAPTION_MAX = 28

// The frame colors: the lesson's own color first, then the site's palette.
export const useFrameColors = () => {
  const { palette } = useLesson()
  const lang = useLang()
  const t = useText(TEXT)
  const nameOf = (hex) => PEACOCK_PALETTE.find((c) => c.hex.toLowerCase() === hex.toLowerCase())?.name[lang] ?? hex
  return [{ hex: palette.solid, name: t.lessonColor }, ...palette.colors.map((hex) => ({ hex, name: nameOf(hex) }))]
}

// Filter and frame: style, color, caption and date. `look` is one object, `onChange` gets a patch.
const LookSettings = ({ look, onChange, disabled }) => {
  const t = useText(TEXT)
  const colors = useFrameColors()
  const colorLabelId = useId()

  return (
    <fieldset className="pb-group" disabled={disabled}>
      <legend>{t.groups.look}</legend>
      <ChipRow
        label={t.filter}
        options={FILTER_KEYS.map((key) => ({ value: key, label: t.filters[key] }))}
        value={look.filter}
        onChange={(filter) => onChange({ filter })}
      />
      <ChipRow
        label={t.frame}
        options={FRAME_STYLES.map((style) => ({ value: style, label: t.frames[style] }))}
        value={look.style}
        onChange={(style) => onChange({ style })}
      />

      {usesColor(look.style) && (
        <div className="pb-row" role="group" aria-labelledby={colorLabelId}>
          <span id={colorLabelId} className="pb-row__label">
            {t.frameColor}
          </span>
          <div className="pb-swatches">
            {colors.map(({ hex, name }) => (
              <button
                key={hex}
                type="button"
                className="pb-swatch"
                style={{ background: hex }}
                aria-pressed={look.color === hex}
                aria-label={name}
                title={name}
                onClick={() => onChange({ color: hex })}
              />
            ))}
          </div>
        </div>
      )}

      <label className="field pb-caption">
        <span>{t.caption}</span>
        <input
          className="input"
          value={look.caption}
          maxLength={CAPTION_MAX}
          placeholder={t.defaultCaption}
          onChange={(event) => onChange({ caption: event.target.value })}
        />
      </label>
      <label className="pb-check">
        <input type="checkbox" checked={look.showDate} onChange={(event) => onChange({ showDate: event.target.checked })} />
        {t.showDate}
      </label>
    </fieldset>
  )
}

export default LookSettings
