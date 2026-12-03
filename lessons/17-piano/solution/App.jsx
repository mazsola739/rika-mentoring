import { useEffect, useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Key from './components/Key.jsx'
import { NOTES } from './notes.js'
import { playNote } from './sound.js'
import { TEXT } from './text.js'

const OCTAVES = [3, 4, 5]
const INSTRUMENTS = ['sine', 'triangle', 'square', 'sawtooth']

function App() {
  const t = useText(TEXT)
  const [octave, setOctave] = useState(4)
  const [instrument, setInstrument] = useState('sine')
  const [down, setDown] = useState([]) // names of the keys that are held down
  const [mode, setMode] = useState('idle') // idle, recording
  const [recorded, setRecorded] = useState([])
  const recording = useRef({ start: 0, notes: [] }) // a ref: the notes are not shown on screen
  const timers = useRef([])

  const sound = (note) => ({ freq: note.freq * 2 ** (octave - 4), type: instrument })

  const press = (note) => {
    const { freq, type } = sound(note)
    playNote(freq, type)
    setDown((old) => (old.includes(note.key) ? old : [...old, note.key]))
    if (mode === 'recording') recording.current.notes.push({ id: note.key, freq, type, at: Date.now() - recording.current.start })
  }
  const release = (note) => setDown((old) => old.filter((id) => id !== note.key))

  // The computer keyboard plays too. It starts again when the octave or the sound changes, so it plays the current one.
  useEffect(() => {
    const noteFor = (event) => NOTES.find((note) => note.key === event.key.toLowerCase())
    const ignore = (event) => event.repeat || event.ctrlKey || event.metaKey || event.altKey || ['SELECT', 'INPUT'].includes(event.target.tagName)
    const onDown = (event) => {
      const note = noteFor(event)
      if (note && !ignore(event)) press(note)
    }
    const onUp = (event) => {
      const note = noteFor(event)
      if (note) release(note)
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [octave, instrument, mode])

  const startRecording = () => {
    recording.current = { start: Date.now(), notes: [] }
    setMode('recording')
  }
  const stopRecording = () => {
    setRecorded(recording.current.notes)
    setMode('idle')
  }

  // Playback: every recorded note is scheduled with setTimeout at its own time.
  const playBack = () => {
    timers.current.forEach(clearTimeout)
    timers.current = recorded.flatMap((item) => [
      setTimeout(() => {
        playNote(item.freq, item.type)
        setDown((old) => [...old, item.id])
      }, item.at),
      setTimeout(() => setDown((old) => old.filter((id) => id !== item.id)), item.at + 200),
    ])
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  return (
    <main className="piano">
      <h1 className="piano__title">{t.title}</h1>

      <div className="piano__bar">
        <label className="piano__field">
          {t.octave}
          <select className="piano__input" value={octave} onChange={(event) => setOctave(Number(event.target.value))}>
            {OCTAVES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="piano__field">
          {t.instrument}
          <select className="piano__input" value={instrument} onChange={(event) => setInstrument(event.target.value)}>
            {INSTRUMENTS.map((name) => (
              <option key={name} value={name}>
                {t.instruments[name]}
              </option>
            ))}
          </select>
        </label>
        {mode === 'recording' ? (
          <button type="button" className="piano__button" onClick={stopRecording}>
            {t.stop}
          </button>
        ) : (
          <button type="button" className="piano__button piano__button--ghost" onClick={startRecording}>
            {t.record}
          </button>
        )}
        <button type="button" className="piano__button piano__button--ghost" disabled={recorded.length === 0 || mode === 'recording'} onClick={playBack}>
          {t.play}
        </button>
        {mode === 'recording' && <span className="piano__recording">{t.recording}</span>}
      </div>

      <div className="piano__keys" role="group" aria-label={t.keys}>
        {NOTES.map((note, i) =>
          note.black ? null : (
            <div key={note.key} className="piano__slot">
              <Key note={note} down={down.includes(note.key)} onPress={press} onRelease={release} />
              {NOTES[i + 1]?.black && (
                <Key note={NOTES[i + 1]} down={down.includes(NOTES[i + 1].key)} onPress={press} onRelease={release} />
              )}
            </div>
          ),
        )}
      </div>
      <p className="piano__status">{t.hint}</p>
    </main>
  )
}

export default App
