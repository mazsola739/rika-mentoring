import { useEffect, useRef, useState } from 'react'
import AppFrame, { useLesson } from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import useCamera from './useCamera.js'
import useShutter from './useShutter.js'
import useGallery, { MAX_PICTURES } from './useGallery.js'
import useFaceTracking, { canDetectFaces } from './useFaceTracking.js'
import { cssFilter } from './filters.js'
import { canvasToBlob, capturePhoto } from './capture.js'
import { frameBackground, frameSingle, frameStrip } from './frames.js'
import { encodeGif, recordFrames } from './gif.js'
import { DEFAULT_FACE, loadStickerImages, placeOnFace } from './stickers.js'
import CameraOverlay from './CameraOverlay.jsx'
import ShutterOverlay from './ShutterOverlay.jsx'
import StickerLayer from './StickerLayer.jsx'
import ChipRow from './ChipRow.jsx'
import LookSettings from './LookSettings.jsx'
import StickerPicker from './StickerPicker.jsx'
import Gallery from './Gallery.jsx'
import { TEXT } from './text.js'
import './app.css'

const MODES = ['photo', 'strip', 'gif']
const SHOTS = { photo: 1, strip: 4, gif: 1 } // a GIF is one "shot": a burst of frames
const TIMERS = [0, 3, 5] // seconds of countdown
const GIF = { frames: 10, interval: 150, delay: 120, width: 320 } // ms between frames when recording / playing

// Turns the shots into the finished picture file (a JPEG or a GIF Blob).
const makePicture = async (mode, shots, frame) => {
  // The canvas can only write with fonts the page has already loaded.
  await Promise.all([document.fonts?.load('700 40px "Plus Jakarta Sans"'), document.fonts?.load('500 20px Inter')])
  if (mode === 'gif') return encodeGif(shots[0].map((photo) => frameSingle(photo, frame)), GIF.delay)
  return canvasToBlob(mode === 'strip' ? frameStrip(shots, frame) : frameSingle(shots[0], frame))
}

const PhotoBooth = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const { palette } = useLesson()
  // The <video> shows the camera; photos are drawn from it onto a canvas.
  const videoRef = useRef(null)
  const camera = useCamera(videoRef)
  const shutter = useShutter()
  const gallery = useGallery()

  const [mode, setMode] = useState('photo')
  const [timer, setTimer] = useState(3)
  const [look, setLook] = useState({ filter: 'none', style: 'instant', color: palette.solid, caption: '', showDate: true })
  const [stickers, setStickers] = useState([]) // [{ kind, x, y, size }]: where the user put them
  const [activeKind, setActiveKind] = useState(null) // the sticker the size slider changes
  const [followFace, setFollowFace] = useState(true)
  const [recording, setRecording] = useState(false)
  const [working, setWorking] = useState(false) // putting the picture together after the shots
  const [message, setMessage] = useState(null) // { key, mode }
  const [selectedId, setSelectedId] = useState(null)

  const live = camera.status === 'live'
  const busy = shutter.busy || working
  const { cancel } = shutter

  // Face tracking runs only when it can do something: camera on and at least one sticker.
  const face = useFaceTracking(videoRef, followFace && live && stickers.length > 0)
  const tracking = face.status === 'tracking'
  const faceHint = !canDetectFaces ? 'unsupported' : !followFace ? 'off' : face.status === 'idle' ? 'waiting' : face.status
  // On a face, every sticker sits in its place there; otherwise where the user dragged it.
  const placed = tracking ? stickers.map((s) => placeOnFace(s.kind, face.face)) : stickers

  // Shooting takes seconds, and the face moves meanwhile: a ref always holds the latest positions.
  const placedRef = useRef(placed)
  useEffect(() => {
    placedRef.current = placed
  })

  // Turning the camera off cancels a running countdown.
  useEffect(() => {
    if (!live) cancel()
  }, [live, cancel])

  const removeSticker = (kind) => setStickers((list) => list.filter((s) => s.kind !== kind))
  const changeSticker = (kind, patch) => setStickers((list) => list.map((s) => (s.kind === kind ? { ...s, ...patch } : s)))
  // A new sticker starts on the face (or where a face usually is); a second click takes it off.
  const toggleSticker = (kind) => {
    if (stickers.some((s) => s.kind === kind)) {
      removeSticker(kind)
    } else {
      setStickers((list) => [...list, placeOnFace(kind, face.face ?? DEFAULT_FACE)])
      setActiveKind(kind)
    }
  }

  // What goes around the picture: the frame's style and color, the caption and the date.
  const currentFrame = () => ({
    style: look.style,
    color: look.color,
    title: look.caption.trim() || t.defaultCaption,
    dateText: look.showDate
      ? new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { dateStyle: 'long' }).format(new Date())
      : '',
    colors: palette.colors,
  })

  // A GIF is one "shot": a quick burst of small frames.
  const recordBurst = async (grab, signal) => {
    setRecording(true)
    try {
      return await recordFrames(() => grab(GIF.width), { count: GIF.frames, interval: GIF.interval, signal })
    } finally {
      setRecording(false)
    }
  }

  const shoot = async () => {
    const video = videoRef.current
    const shotMode = mode
    setMessage(null)
    try {
      const images = await loadStickerImages()
      // One photo from the video, with the filter and the stickers where they are at that moment.
      const grab = (maxWidth) => capturePhoto(video, { filter: look.filter, stickers: placedRef.current, images, maxWidth })
      const snap = shotMode === 'gif' ? (signal) => recordBurst(grab, signal) : () => grab()
      const shots = await shutter.run({ shots: SHOTS[shotMode], seconds: timer, snap })

      setWorking(true)
      setMessage({ key: 'working', mode: shotMode })
      const blob = await makePicture(shotMode, shots, currentFrame())
      const picture = await gallery.add(blob, shotMode)
      setSelectedId(picture.id)
      setMessage({ key: picture.stored || gallery.status === 'memory' ? 'saved' : 'notStored', mode: shotMode })
    } catch (error) {
      setMessage(error.name === 'AbortError' ? null : { key: 'failed' })
    } finally {
      setWorking(false)
    }
  }

  const removePicture = async (id) => {
    await gallery.remove(id)
    setMessage({ key: 'removed' })
  }

  const messageText = !message
    ? ''
    : message.key === 'working' || message.key === 'saved'
      ? t[message.key][message.mode]
      : t[message.key]
  const activeSticker = stickers.find((s) => s.kind === activeKind) ?? stickers.at(-1)

  return (
    <div className="pb">
      {/* The stage shows the frame's color around the live preview. */}
      <div className={`pb-stage is-${look.style}`} style={{ '--frame': frameBackground(look) }}>
        <div className="pb-screen">
          <video
            ref={videoRef}
            className="pb-video"
            style={{ filter: cssFilter(look.filter) }}
            playsInline
            muted
            hidden={!live}
            aria-label={t.preview}
          />
          {live && (
            <StickerLayer
              stickers={placed}
              draggable={!tracking && !busy}
              onChange={changeSticker}
              onRemove={removeSticker}
              onActivate={setActiveKind}
            />
          )}
          <CameraOverlay camera={camera} />
          <ShutterOverlay shutter={shutter} total={SHOTS[mode]} recording={recording} />
        </div>
      </div>

      <div className="pb-actions">
        {shutter.busy ? (
          <button type="button" className="btn btn--ghost" onClick={cancel}>
            {t.cancel}
          </button>
        ) : (
          <button
            type="button"
            className="btn pb-shoot"
            onClick={shoot}
            disabled={!live || working || gallery.isFull || gallery.status === 'loading'}
          >
            <span className="pb-shoot__dot" aria-hidden="true" />
            {t.shoot[mode]}
          </button>
        )}
        {live && !busy && (
          <button type="button" className="btn btn--ghost" onClick={camera.stop}>
            {t.turnOff}
          </button>
        )}
      </div>
      <p className={`pb-message${message?.key === 'failed' || message?.key === 'notStored' ? ' is-error' : ''}`} aria-live="polite">
        {messageText}
      </p>
      {gallery.isFull && <p className="pb-message is-error">{t.galleryFull(MAX_PICTURES)}</p>}

      <div className="pb-settings">
        <fieldset className="pb-group pb-group--shot" disabled={busy}>
          <legend>{t.groups.shot}</legend>
          <ChipRow label={t.mode} options={MODES.map((m) => ({ value: m, label: t.modes[m] }))} value={mode} onChange={setMode} />
          <ChipRow label={t.timer} options={TIMERS.map((s) => ({ value: s, label: t.timers[s] }))} value={timer} onChange={setTimer} />
        </fieldset>
        <LookSettings look={look} onChange={(patch) => setLook((old) => ({ ...old, ...patch }))} disabled={busy} />
        <StickerPicker
          stickers={stickers}
          onToggle={toggleSticker}
          followFace={followFace}
          onFollowFace={setFollowFace}
          faceHint={faceHint}
          active={activeSticker}
          onResize={(kind, size) => changeSticker(kind, { size })}
          disabled={busy}
        />
      </div>

      <Gallery gallery={gallery} selectedId={selectedId} onSelect={setSelectedId} onRemove={removePicture} />
    </div>
  )
}

const App = () => (
  <AppFrame slug="photo-booth">
    <PhotoBooth />
  </AppFrame>
)

export default App
