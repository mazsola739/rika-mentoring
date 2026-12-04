// The sound of the player: a tune is a list of notes, played by oscillators on the Web Audio clock.
let context = null
let master = null
let analyser = null
let volume = 0.6
let current = null // what is playing now: { oscillators, startedAt, offset, timer }

const setup = () => {
  if (!context) {
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = volume
    analyser = context.createAnalyser() // measures the sound, for the visualizer
    analyser.fftSize = 64
    master.connect(analyser)
    analyser.connect(context.destination)
  }
  if (context.state === 'suspended') context.resume()
  return context
}

const stepLength = (track) => 30 / track.bpm // an eighth note, in seconds
export const duration = (track) => track.notes.length * stepLength(track)

// Starts a track at `offset` seconds. `onEnd` is called when it has played to the end.
export const play = (track, offset, onEnd) => {
  stop()
  const c = setup()
  const length = stepLength(track)
  const now = c.currentTime
  const oscillators = []
  track.notes.forEach((note, i) => {
    const start = now + i * length - offset
    if (note === null || start < now) return
    const oscillator = c.createOscillator()
    const gain = c.createGain()
    oscillator.type = track.wave
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12)
    gain.gain.setValueAtTime(0.22, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + length * 0.95)
    oscillator.connect(gain).connect(master)
    oscillator.start(start)
    oscillator.stop(start + length)
    oscillators.push(oscillator)
  })
  current = { oscillators, startedAt: now, offset, timer: setTimeout(onEnd, (duration(track) - offset) * 1000) }
}

// Stops the sound and says how many seconds of the track had played.
export const stop = () => {
  if (!current) return 0
  clearTimeout(current.timer)
  current.oscillators.forEach((oscillator) => oscillator.stop())
  const seconds = current.offset + (context.currentTime - current.startedAt)
  current = null
  return seconds
}

export const position = () => (current ? current.offset + (context.currentTime - current.startedAt) : null)
export const setVolume = (value) => {
  volume = value
  if (master) master.gain.value = value
}

// The loudness of 32 frequency bands, 0 to 255 each.
export const spectrum = () => {
  const data = new Uint8Array(32)
  if (analyser) analyser.getByteFrequencyData(data)
  return data
}
