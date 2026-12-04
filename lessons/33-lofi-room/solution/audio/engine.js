// All the sound of the room is made here, with the Web Audio API: no sound files.
let context = null

// One AudioContext for the whole page. Browsers only let it start after a click, so it is made on first use.
export const audio = () => {
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()
  return context
}

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12) // MIDI note number → frequency in Hz

// ── Music: a slow chord loop with a soft, random melody ───────────────────────

const CHORDS = [
  [57, 60, 64, 67], // A minor 7
  [53, 57, 60, 64], // F major 7
  [48, 52, 55, 59], // C major 7
  [55, 59, 62, 66], // G 6
]
const MELODY = [69, 72, 74, 76, 79] // a pentatonic scale: every note sounds fine with every chord

let music = null

const tone = (c, out, midi, start, length, peak, type) => {
  const oscillator = c.createOscillator()
  const gain = c.createGain()
  oscillator.type = type
  oscillator.frequency.value = freq(midi)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(peak, start + length * 0.15) // fade in
  gain.gain.linearRampToValueAtTime(0, start + length) // and out
  oscillator.connect(gain).connect(out)
  oscillator.start(start)
  oscillator.stop(start + length)
}

export const startMusic = () => {
  if (music) return
  const c = audio()
  const master = c.createGain()
  master.gain.setValueAtTime(0, c.currentTime)
  master.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.5)
  const warm = c.createBiquadFilter() // a low-pass filter takes the sharpness off: that is the "lofi" sound
  warm.type = 'lowpass'
  warm.frequency.value = 900
  warm.connect(master).connect(c.destination)

  let bar = 0
  const playBar = () => {
    const now = c.currentTime
    CHORDS[bar % CHORDS.length].forEach((midi) => tone(c, warm, midi, now, 4, 0.14, 'triangle'))
    ;[1, 2.5].forEach((delay) => {
      if (Math.random() < 0.6) tone(c, warm, MELODY[Math.floor(Math.random() * MELODY.length)], now + delay, 1.4, 0.1, 'sine')
    })
    bar += 1
  }
  playBar()
  music = { master, timer: setInterval(playBar, 4000) }
}

export const stopMusic = () => {
  if (!music) return
  const c = audio()
  clearInterval(music.timer)
  music.master.gain.cancelScheduledValues(c.currentTime)
  music.master.gain.setValueAtTime(music.master.gain.value, c.currentTime)
  music.master.gain.linearRampToValueAtTime(0, c.currentTime + 0.8)
  music = null
}

export const chime = () => {
  const c = audio()
  const now = c.currentTime
  ;[76, 83].forEach((midi, i) => tone(c, c.destination, midi, now + i * 0.35, 1.6, 0.2, 'sine'))
}

// ── Ambient sounds: noise, shaped by filters ──────────────────────────────────

// Two seconds of noise that repeats seamlessly. "brown" noise is softer and deeper than "white".
const noiseSource = (c, kind) => {
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[i] = kind === 'brown' ? last * 3.5 : white
  }
  const source = c.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.start()
  return source
}

const filter = (c, type, frequency, q = 1) => {
  const node = c.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}

// Each builder connects its sound to `out` and returns a function that stops it.
const BUILDERS = {
  rain: (c, out) => {
    const source = noiseSource(c, 'white')
    source.connect(filter(c, 'highpass', 900)).connect(filter(c, 'lowpass', 7000)).connect(out)
    return () => source.stop()
  },
  cafe: (c, out) => {
    const source = noiseSource(c, 'brown')
    const murmur = c.createGain()
    const wave = c.createOscillator() // a slow wave makes the murmur swell and fade, like voices
    const depth = c.createGain()
    wave.frequency.value = 0.23
    depth.gain.value = 0.35
    murmur.gain.value = 0.65
    wave.connect(depth).connect(murmur.gain)
    wave.start()
    source.connect(filter(c, 'bandpass', 650, 0.7)).connect(murmur).connect(out)
    return () => {
      source.stop()
      wave.stop()
    }
  },
  fire: (c, out) => {
    const source = noiseSource(c, 'brown')
    source.connect(filter(c, 'lowpass', 450)).connect(out)
    const crackle = setInterval(() => {
      const pop = c.createBufferSource()
      const buffer = c.createBuffer(1, 800, c.sampleRate)
      buffer.getChannelData(0).forEach((_, i, data) => (data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)))
      pop.buffer = buffer
      const gain = c.createGain()
      gain.gain.value = Math.random() * 0.5
      pop.connect(filter(c, 'highpass', 1800)).connect(gain).connect(out)
      pop.start()
    }, 180)
    return () => {
      source.stop()
      clearInterval(crackle)
    }
  },
}

const running = {}

// Sets the volume (0 to 1) of an ambient sound. At 0 it stops; above 0 it starts if it is not playing yet.
export const setAmbient = (name, volume) => {
  const c = audio()
  let sound = running[name]
  if (volume === 0) {
    if (!sound) return
    delete running[name]
    sound.gain.gain.setTargetAtTime(0, c.currentTime, 0.1)
    setTimeout(sound.stop, 600)
    return
  }
  if (!sound) {
    const gain = c.createGain()
    gain.gain.value = 0
    gain.connect(c.destination)
    sound = running[name] = { gain, stop: BUILDERS[name](c, gain) }
  }
  sound.gain.gain.setTargetAtTime(volume * 0.6, c.currentTime, 0.1)
}

export const stopAllAmbient = () => Object.keys(running).forEach((name) => setAmbient(name, 0))
