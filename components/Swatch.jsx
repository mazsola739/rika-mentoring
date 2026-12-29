import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import { readableOn } from '../colors.js'
import { TEXT } from '../text.js'

function Swatch({ color, onToggleLock }) {
  const t = useText(TEXT)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(color.hex)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="cp__swatch" style={{ background: color.hex, color: readableOn(color.hex) }}>
      <button type="button" className="cp__hex" onClick={copy}>
        {copied ? t.copied : color.hex}
      </button>
      <button type="button" className="cp__lock" aria-pressed={color.locked} onClick={onToggleLock}>
        {color.locked ? t.locked : t.lock}
      </button>
    </div>
  )
}

export default Swatch
