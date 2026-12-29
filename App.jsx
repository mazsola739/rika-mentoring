import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Swatch from './components/Swatch.jsx'
import { randomColor } from './colors.js'
import { TEXT } from './text.js'

const SIZE = 5

const makePalette = () => Array.from({ length: SIZE }, () => ({ hex: randomColor(), locked: false }))

function App() {
  const t = useText(TEXT)
  const [colors, setColors] = useState(makePalette)
  const [copiedCss, setCopiedCss] = useState(false)

  // New colors for every slot that is not locked.
  const generate = () => {
    setColors(colors.map((color) => (color.locked ? color : { ...color, hex: randomColor() })))
  }

  const toggleLock = (index) => {
    setColors(colors.map((color, i) => (i === index ? { ...color, locked: !color.locked } : color)))
  }

  const copyCss = async () => {
    const css = `:root {\n${colors.map((color, i) => `  --color-${i + 1}: ${color.hex};`).join('\n')}\n}`
    try {
      await navigator.clipboard.writeText(css)
      setCopiedCss(true)
      setTimeout(() => setCopiedCss(false), 1500)
    } catch {
      setCopiedCss(false)
    }
  }

  // Space makes a new palette, but only when nothing else (a button, a field) has the focus.
  useEffect(() => {
    const onKey = (event) => {
      if (event.code === 'Space' && event.target === document.body) {
        event.preventDefault()
        generate()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main className="cp">
      <h1 className="cp__title">{t.title}</h1>
      <div className="cp__swatches">
        {colors.map((color, index) => (
          <Swatch key={index} color={color} onToggleLock={() => toggleLock(index)} />
        ))}
      </div>
      <div className="cp__actions">
        <button type="button" className="cp__button" onClick={generate}>
          {t.generate}
        </button>
        <button type="button" className="cp__button cp__button--ghost" onClick={copyCss}>
          {copiedCss ? t.copiedCss : t.copyCss}
        </button>
      </div>
      <p className="cp__status">{t.hint}</p>
    </main>
  )
}

export default App
