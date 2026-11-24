// Turning the files the user picks (or drops) into playlist tracks.

const AUDIO_EXT = /\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|webm)$/i

export const ACCEPT = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.m4a,.aac,.flac'

export const isAudioFile = (file) => file.type.startsWith('audio/') || AUDIO_EXT.test(file.name)

export const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

const extension = (name) => (name.match(/\.([^.]+)$/)?.[1] ?? 'audio').toUpperCase()

// An object URL (blob:…) points at the file on the user's own device: nothing is uploaded.
// It stays valid until URL.revokeObjectURL, so the playlist frees it when the track goes.
export const fileToTrack = (file) => ({
  id: newId(),
  title: file.name.replace(/\.[^.]+$/, ''),
  url: URL.createObjectURL(file),
  ownUrl: true,
  duration: 0,
  kind: 'file',
  format: extension(file.name),
})

// Reads only the metadata of a file to learn its length; null if the browser cannot decode it.
export const probeDuration = (url) =>
  new Promise((resolve) => {
    const probe = new Audio()
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      resolve(Number.isFinite(probe.duration) ? probe.duration : 0)
      probe.removeAttribute('src')
    }
    probe.onerror = () => resolve(null)
    probe.src = url
  })
