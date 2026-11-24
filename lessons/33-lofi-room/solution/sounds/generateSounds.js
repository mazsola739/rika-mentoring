// The room's sound generator: it makes every sound of the room in the browser and hands them
// back as ordinary audio files (WAV, behind Blob URLs). The app plays them exactly like files
// from a server, so real recordings can replace them later without changing the player code.
import { renderAmbience } from './ambience.js'
import { renderChime } from './chime.js'
import { renderMusicLoop } from './lofiLoop.js'
import { SAMPLE_RATE } from './render.js'
import { toWavUrl } from './wav.js'

export { BPM } from './lofiLoop.js'

// Resolves to { music, rain, cafe, fire, chime }: one playable URL per sound.
export const generateSounds = async () => {
  if (typeof OfflineAudioContext === 'undefined') throw new Error('This browser cannot generate audio.')
  const samples = {
    music: await renderMusicLoop(),
    rain: await renderAmbience('rain'),
    cafe: await renderAmbience('cafe'),
    fire: await renderAmbience('fire'),
    chime: await renderChime(),
  }
  return Object.fromEntries(Object.entries(samples).map(([name, channels]) => [name, toWavUrl(channels, SAMPLE_RATE)]))
}

// Frees the memory of the generated files once nobody needs them.
export const revokeSounds = (urls) => Object.values(urls).forEach((url) => URL.revokeObjectURL(url))
