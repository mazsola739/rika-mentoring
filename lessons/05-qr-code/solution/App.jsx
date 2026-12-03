import { useRef, useState } from 'react'
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react'
import { useText } from '@shared/i18n.js'
import './app.css'
import { downloadBlob } from './download.js'
import { buildPayload } from './payload.js'
import { TEXT } from './text.js'

const KINDS = ['link', 'text', 'wifi']
const LEVELS = ['L', 'M', 'Q', 'H']

function App() {
  const t = useText(TEXT)
  const [kind, setKind] = useState('link')
  const [fields, setFields] = useState({ text: 'example.com', ssid: '', password: '' })
  const [size, setSize] = useState(220)
  const [fg, setFg] = useState('#0b1220')
  const [bg, setBg] = useState('#ffffff')
  const [level, setLevel] = useState('M')
  const frameRef = useRef(null)
  const canvasRef = useRef(null)

  const value = buildPayload(kind, fields)
  const setField = (name, text) => setFields({ ...fields, [name]: text })

  const downloadSvg = () => {
    const svg = frameRef.current.querySelector('svg')
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
    downloadBlob(blob, 'qr-code.svg')
  }

  const downloadPng = () => {
    canvasRef.current.toBlob((blob) => downloadBlob(blob, 'qr-code.png'))
  }

  return (
    <main className="qr">
      <h1 className="qr__title">{t.title}</h1>

      <div className="qr__tabs" role="group" aria-label={t.title}>
        {KINDS.map((key) => (
          <button
            key={key}
            type="button"
            className={kind === key ? 'qr__tab is-active' : 'qr__tab'}
            aria-pressed={kind === key}
            onClick={() => setKind(key)}
          >
            {t.kinds[key]}
          </button>
        ))}
      </div>

      <div className="qr__layout">
        <div className="qr__controls">
          {kind === 'wifi' ? (
            <>
              <label className="qr__field">
                {t.ssid}
                <input type="text" maxLength={64} value={fields.ssid} onChange={(e) => setField('ssid', e.target.value)} />
              </label>
              <label className="qr__field">
                {t.password}
                <input
                  type="text"
                  maxLength={64}
                  value={fields.password}
                  onChange={(e) => setField('password', e.target.value)}
                />
              </label>
            </>
          ) : (
            <label className="qr__field">
              {kind === 'link' ? t.link : t.text}
              <input type="text" maxLength={500} value={fields.text} onChange={(e) => setField('text', e.target.value)} />
            </label>
          )}

          <label className="qr__field">
            {t.size}: {size}px
            <input type="range" min="120" max="320" value={size} onChange={(e) => setSize(Number(e.target.value))} />
          </label>

          <div className="qr__colors">
            <label className="qr__field">
              {t.fg}
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
            </label>
            <label className="qr__field">
              {t.bg}
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
            </label>
          </div>

          <label className="qr__field">
            {t.level}
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((key) => (
                <option key={key} value={key}>
                  {t.levels[key]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="qr__preview">
          <div className="qr__frame" ref={frameRef}>
            {value ? (
              <QRCodeSVG value={value} size={size} fgColor={fg} bgColor={bg} level={level} role="img" aria-label={t.alt} />
            ) : (
              <p className="qr__empty">{t.empty}</p>
            )}
          </div>
          {value && (
            <QRCodeCanvas
              ref={canvasRef}
              value={value}
              size={size * 2}
              fgColor={fg}
              bgColor={bg}
              level={level}
              style={{ display: 'none' }}
            />
          )}
          <div className="qr__actions">
            <button type="button" className="qr__button" disabled={!value} onClick={downloadSvg}>
              {t.svg}
            </button>
            <button type="button" className="qr__button" disabled={!value} onClick={downloadPng}>
              {t.png}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default App
