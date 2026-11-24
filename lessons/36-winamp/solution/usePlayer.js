import { useEffect, useRef, useState } from 'react'
import { useStoredState } from './useStoredState.js'
import { usePlaylist } from './usePlaylist.js'
import { useAudioGraph } from './useAudioGraph.js'

const REPEAT_MODES = ['off', 'all', 'one']
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// The player: one <audio> element (reached through a ref), the playlist and the playback state.
// The element does the playing; its events (play, pause, timeupdate, ended…) keep React state in sync.
export const usePlayer = () => {
  const playlist = usePlaylist()
  const { tracks } = playlist
  const audioRef = useRef(null)
  const currentRef = useRef(null) // id of the loaded track, readable right away inside handlers
  const historyRef = useRef([]) // ids played before, for "previous" and for shuffle

  const [currentId, setCurrentId] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [notice, setNotice] = useState(null) // { type, … }, shown under the playlist
  const [volume, setVolume] = useStoredState('rika:winamp:volume', 0.8)
  const [shuffle, setShuffle] = useStoredState('rika:winamp:shuffle', false)
  const [repeat, setRepeat] = useStoredState('rika:winamp:repeat', 'off')
  const graph = useAudioGraph(audioRef, volume)

  // Silence when the player leaves the page.
  useEffect(() => {
    const audio = audioRef.current
    return () => audio?.pause()
  }, [])

  const find = (id) => tracks.find((t) => t.id === id)

  const load = (track) => {
    if (currentRef.current) historyRef.current.push(currentRef.current)
    audioRef.current.src = track.url
    currentRef.current = track.id
    setCurrentId(track.id)
    setTime(0)
    setDuration(track.duration || 0)
    setNotice(null)
  }

  const playTrack = (track) => {
    if (!track) return
    graph.connect()
    if (currentRef.current !== track.id) load(track)
    audioRef.current.play().catch((err) => {
      // AbortError: a newer load() or pause() replaced this play() – nothing went wrong.
      if (err.name !== 'AbortError') setNotice({ type: 'cannotPlay', title: track.title })
    })
  }

  const play = () => {
    const current = find(currentRef.current)
    if (current) playTrack(current)
    else playTrack(shuffle ? pick(tracks) : tracks[0])
  }

  // Like the classic players: pressing pause again resumes.
  const pause = () => {
    if (!currentRef.current) return
    if (audioRef.current.paused) play()
    else audioRef.current.pause()
  }

  const stop = () => {
    const audio = audioRef.current
    audio.pause()
    if (currentRef.current) audio.currentTime = 0
    setTime(0)
  }

  // The next track. `auto` is true when a track has just ended (then repeat decides).
  const next = (auto = false) => {
    if (!tracks.length) return
    const index = tracks.findIndex((t) => t.id === currentRef.current)
    if (auto && repeat === 'one' && index >= 0) {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => {})
      return
    }
    if (shuffle && tracks.length > 1) {
      // A random track that has not been played yet in this round.
      const others = tracks.filter((t) => t.id !== currentRef.current)
      let fresh = others.filter((t) => !historyRef.current.includes(t.id))
      if (!fresh.length) {
        if (auto && repeat === 'off') return stop() // every track has been played once
        historyRef.current = []
        fresh = others
      }
      return playTrack(pick(fresh))
    }
    if (index + 1 < tracks.length) return playTrack(tracks[index + 1])
    if (auto && repeat === 'off') return stop() // the end of the list
    playTrack(tracks[0])
  }

  const prev = () => {
    if (!tracks.length) return
    const audio = audioRef.current
    // Like most players: after the first 3 seconds, "previous" restarts the track.
    if (audio.currentTime > 3) {
      audio.currentTime = 0
      return
    }
    if (shuffle) {
      while (historyRef.current.length) {
        const previous = find(historyRef.current.pop())
        if (previous) {
          currentRef.current = null // so load() does not push the current one back
          return playTrack(previous)
        }
      }
    }
    const index = tracks.findIndex((t) => t.id === currentRef.current)
    playTrack(tracks[(index - 1 + tracks.length) % tracks.length])
  }

  const seek = (seconds) => {
    const audio = audioRef.current
    if (!currentRef.current || !Number.isFinite(audio.duration)) return
    audio.currentTime = seconds
    setTime(seconds)
  }

  const unload = () => {
    const audio = audioRef.current
    currentRef.current = null
    audio.pause()
    audio.removeAttribute('src')
    audio.load() // empties the element – and drops its queued "pause" event, so we set playing here
    setPlaying(false)
    setCurrentId(null)
    setTime(0)
    setDuration(0)
  }

  const remove = (id) => {
    if (id === currentRef.current) unload()
    historyRef.current = historyRef.current.filter((x) => x !== id)
    playlist.remove(id)
  }

  const addFiles = (fileList) => setNotice({ type: 'added', ...playlist.addFiles(fileList) })

  const addDownloads = (items, source) => {
    playlist.addDownloads(items)
    setNotice({ type: 'addedOnline', count: items.length, source })
  }

  // Props for the <audio> element: its events keep React state in sync.
  const audioProps = {
    ref: audioRef,
    preload: 'metadata',
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onTimeUpdate: (e) => setTime(e.currentTarget.currentTime),
    onDurationChange: (e) => {
      const d = e.currentTarget.duration
      if (Number.isFinite(d)) setDuration(d)
    },
    onEnded: () => next(true),
    onError: () => {
      if (!currentRef.current) return // an emptied element after unload(), not a broken file
      setPlaying(false)
      setNotice({ type: 'cannotPlay', title: find(currentRef.current)?.title ?? '' })
      playlist.markBroken(currentRef.current)
    },
  }

  return {
    audioProps,
    tracks,
    demoState: playlist.demoState,
    current: find(currentId) ?? null,
    currentIndex: tracks.findIndex((t) => t.id === currentId),
    playing,
    time,
    duration,
    volume,
    shuffle,
    repeat,
    notice,
    getAnalyser: graph.getAnalyser,
    play,
    pause,
    stop,
    next: () => next(false),
    prev,
    seek,
    setVolume,
    toggleShuffle: () => setShuffle((s) => !s),
    cycleRepeat: () => setRepeat((r) => REPEAT_MODES[(REPEAT_MODES.indexOf(r) + 1) % REPEAT_MODES.length]),
    playTrack,
    addFiles,
    addDownloads,
    remove,
  }
}
