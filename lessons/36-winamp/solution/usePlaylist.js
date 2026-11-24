import { useCallback, useEffect, useRef, useState } from 'react'
import { loadDemoTracks } from './demoTracks.js'
import { fileToTrack, isAudioFile, newId, probeDuration } from './audioFiles.js'

// A blob (a generated song or a download) → a track with its own object URL.
const blobTrack = (item, kind) => ({
  id: newId(),
  title: item.title,
  url: URL.createObjectURL(item.blob),
  ownUrl: true,
  duration: item.duration ?? 0,
  kind,
  format: item.format,
})

// The playlist state: the list of tracks, and everything that adds or removes one.
// A track is { id, title, url, duration, kind: 'demo' | 'file' | 'online', format, broken? }.
// Tracks made from a file or a download own an object URL (ownUrl), freed when they leave the list.
export const usePlaylist = () => {
  const [tracks, setTracks] = useState([])
  const [demoState, setDemoState] = useState('loading') // 'loading' | 'ready' | 'error'
  const tracksRef = useRef(tracks) // the latest list, for the cleanup when the page closes

  useEffect(() => {
    tracksRef.current = tracks
  }, [tracks])

  // useCallback keeps these two the same function on every render, so the effect below runs once.
  const update = useCallback((id, patch) => setTracks((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t))), [])

  // Files carry no length: the browser reads it from their metadata.
  const measure = useCallback(
    (added) =>
      added
        .filter((track) => !track.duration)
        .forEach((track) => probeDuration(track.url).then((seconds) => update(track.id, { duration: seconds ?? 0, broken: seconds === null }))),
    [update],
  )

  // The demo songs, once. `cancelled` drops a result that arrives after the page is gone
  // (StrictMode runs this effect twice in development).
  useEffect(() => {
    let cancelled = false
    loadDemoTracks()
      .then((songs) => {
        if (cancelled) return
        const demos = songs.map((song) =>
          song.blob ? blobTrack(song, 'demo') : { id: newId(), title: song.title, url: song.url, duration: 0, kind: 'demo', format: song.format },
        )
        setTracks((list) => [...demos, ...list])
        measure(demos)
        setDemoState('ready')
      })
      .catch(() => {
        if (!cancelled) setDemoState('error')
      })
    return () => {
      cancelled = true
    }
  }, [measure])

  // When the player leaves the page, free every object URL that is still in the list.
  useEffect(() => () => tracksRef.current.forEach((t) => t.ownUrl && URL.revokeObjectURL(t.url)), [])

  // Files from <input type="file"> or a drop. Returns how many were added and skipped.
  const addFiles = (fileList) => {
    const files = [...fileList]
    const added = files.filter(isAudioFile).map(fileToTrack)
    setTracks((list) => [...list, ...added])
    measure(added)
    return { count: added.length, skipped: files.length - added.length }
  }

  // Downloaded previews from the music service: [{ title, blob, duration, format }].
  // The URLs are made outside the updater: React may call an updater twice (StrictMode).
  const addDownloads = (items) => {
    const added = items.map((item) => blobTrack(item, 'online'))
    setTracks((list) => [...list, ...added])
  }

  const remove = (id) => {
    const track = tracksRef.current.find((t) => t.id === id)
    if (track?.ownUrl) URL.revokeObjectURL(track.url)
    setTracks((list) => list.filter((t) => t.id !== id))
  }

  return {
    tracks,
    demoState,
    addFiles,
    addDownloads,
    remove,
    markBroken: (id) => update(id, { broken: true }),
  }
}
