import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { downloadCanvas, drawBoard, fileNameFor } from './exportImage.js'

// Saves the open board as a PNG picture.
const ExportButton = ({ board, name, boardRef }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const [status, setStatus] = useState('idle') // idle | working | done | failed

  const exportPng = async () => {
    setStatus('working')
    try {
      // The board's own background color and font, read from the page, so the picture matches the screen.
      const style = getComputedStyle(boardRef.current)
      const canvas = await drawBoard(board.items, { background: style.backgroundColor, fontFamily: style.fontFamily, lang })
      await downloadCanvas(canvas, fileNameFor(name))
      setStatus('done')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <>
      <button type="button" className="btn btn--ghost" onClick={exportPng} disabled={status === 'working'}>
        {t.exportPng}
      </button>
      <span className={`mb-status${status === 'failed' ? ' is-error' : ''}`} aria-live="polite">
        {{ working: t.exporting, done: t.exported(fileNameFor(name)), failed: t.exportFailed }[status] ?? ''}
      </span>
    </>
  )
}

export default ExportButton
