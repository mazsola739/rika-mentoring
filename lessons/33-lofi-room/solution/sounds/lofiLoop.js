import { normalize, renderLoop } from './render.js'

// A four-bar lofi loop: soft keys, bass, a lazy drum groove and vinyl crackle.
// Every node costs render time, so the drums share their filters and the keys use one oscillator per note.

export const BPM = 72
const BEAT = 60 / BPM
const BAR = BEAT * 4
const CHORDS = [
  { notes: [53, 57, 60, 64], bass: 41 }, // Fmaj7
  { notes: [52, 55, 59, 62], bass: 40 }, // Em7
  { notes: [50, 53, 57, 60], bass: 38 }, // Dm7
  { notes: [48, 52, 55, 59], bass: 36 }, // Cmaj7
]
const LOOP_SECONDS = BAR * CHORDS.length

const midiToHz = (note) => 440 * 2 ** ((note - 69) / 12)
const SWING = BEAT * 0.09 // late off-beat eighths give the lazy feel
const pick = (list) => list[Math.floor(Math.random() * list.length)]

const filter = (ctx, type, frequency, q, out) => {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  node.connect(out)
  return node
}

const envelope = (param, start, peak, attack, decay, sustain, end) => {
  param.setValueAtTime(0, start)
  param.linearRampToValueAtTime(peak, start + attack)
  param.setTargetAtTime(peak * sustain, start + attack, decay)
  param.setTargetAtTime(0, end, 0.12)
}

// The keys' tone in one wave: a triangle (odd harmonics that fade fast) plus a soft sine an octave up.
const keysWave = (ctx) => {
  const real = new Float32Array(16)
  const imag = new Float32Array(16)
  for (let n = 1; n < 16; n += 2) imag[n] = ((8 / Math.PI ** 2) * (n % 4 === 1 ? 1 : -1)) / n ** 2
  imag[2] = 0.25
  return ctx.createPeriodicWave(real, imag)
}

// A burst of noise that fades out over `seconds`: the raw sound of a snare or a hi-hat.
const noiseBurst = (ctx, seconds, level) => {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.round(seconds * rate), rate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * level * Math.exp((-6.9 * i) / data.length) // down to 1/1000
  }
  return buffer
}

const play = (ctx, buffer, out, time) => {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(out)
  source.start(time)
}

// Soft electric-piano-like note. `wobble` bends the pitch by a few cents, like a slightly uneven tape.
const keys = (ctx, voice, note, start, length, velocity) => {
  const osc = ctx.createOscillator()
  osc.setPeriodicWave(voice.wave)
  osc.frequency.value = midiToHz(note)
  voice.wobble.connect(osc.detune)
  const gain = ctx.createGain()
  envelope(gain.gain, start, 0.11 * velocity, 0.015, 0.6, 0.35, start + length)
  osc.connect(gain).connect(voice.out)
  osc.start(start)
  osc.stop(start + length + 1)
}

const bass = (ctx, voice, note, start, length) => {
  const osc = ctx.createOscillator()
  osc.frequency.value = midiToHz(note)
  const gain = ctx.createGain()
  envelope(gain.gain, start, 0.32, 0.01, 0.35, 0.4, start + length)
  osc.connect(gain).connect(voice.out)
  osc.start(start)
  osc.stop(start + length + 1)
}

const kick = (ctx, voice, start) => {
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(120, start)
  osc.frequency.exponentialRampToValueAtTime(42, start + 0.14)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.55, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45)
  osc.connect(gain).connect(voice.out)
  osc.start(start)
  osc.stop(start + 0.5)
}

// One bar of music: bar 0–3 is the first pass of the loop, 4–7 the second (see renderLoop).
const scheduleBar = (ctx, voice, bar) => {
  const chord = CHORDS[bar % CHORDS.length]
  const t0 = bar * BAR
  // A slow strum on beat 1, a softer re-hit on the "and" of beat 2.
  chord.notes.forEach((note, i) => {
    keys(ctx, voice, note, t0 + i * 0.018, BEAT * 2.4, 1)
    keys(ctx, voice, note, t0 + BEAT * 2.5 + SWING + i * 0.012, BEAT * 1.4, 0.55)
  })
  bass(ctx, voice, chord.bass, t0, BEAT * 1.8)
  bass(ctx, voice, chord.bass + 12, t0 + BEAT * 2.5 + SWING, BEAT * 0.9)
  bass(ctx, voice, chord.bass + 7, t0 + BEAT * 3, BEAT * 0.9)

  for (let beat = 0; beat < 4; beat++) {
    const t = t0 + beat * BEAT
    if (beat === 0) kick(ctx, voice, t)
    if (beat === 2) kick(ctx, voice, t + BEAT * 0.5 + SWING)
    if (beat === 1 || beat === 3) play(ctx, pick(voice.snares), voice.snare, t)
    play(ctx, pick(voice.hats), voice.hat, t)
    play(ctx, pick(voice.softHats), voice.hat, t + BEAT / 2 + SWING)
  }
}

// Vinyl: a soft hiss with dust clicks, exactly one loop long, so it repeats with the music.
const vinyl = (ctx, out) => {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.round(LOOP_SECONDS * rate), rate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.02
  const click = Math.round(rate * 0.008)
  for (let i = Math.floor(Math.random() * rate * 0.4); i < data.length - click; i += Math.floor(rate * (0.15 + Math.random() * 0.6))) {
    const amp = 0.02 + Math.random() * 0.05
    for (let k = 0; k < click; k++) data[i + k] += (Math.random() * 2 - 1) * amp * Math.exp((-6.9 * k) / click)
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.connect(filter(ctx, 'bandpass', 3000, 0.5, out))
  source.start(0)
}

// Returns the samples of one seamless loop (about 13 seconds, mono).
export const renderMusicLoop = async () => {
  const channels = await renderLoop(LOOP_SECONDS, (ctx, destination) => {
    // Everything goes through a gentle low-pass: the "warm", slightly muffled lofi sound.
    const warmth = filter(ctx, 'lowpass', 3800, 0.7, destination)

    // A slow wave (4 times per loop, so it fits the loop exactly) that bends the pitch by ±6 cents.
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 4 / LOOP_SECONDS
    const wobble = ctx.createGain()
    wobble.gain.value = 6
    lfo.connect(wobble)
    lfo.start(0)

    // A few variants of each drum sound, so repeated hits do not sound machine-made.
    const voice = {
      out: warmth,
      wave: keysWave(ctx),
      wobble,
      snare: filter(ctx, 'bandpass', 1700, 0.8, warmth),
      hat: filter(ctx, 'highpass', 7000, 0.7, warmth),
      snares: [0, 1, 2].map(() => noiseBurst(ctx, 0.2, 0.28)),
      hats: [0, 1, 2].map(() => noiseBurst(ctx, 0.05, 0.05)),
      softHats: [0, 1, 2].map(() => noiseBurst(ctx, 0.04, 0.035)),
    }
    vinyl(ctx, warmth)

    // An offline render works on every node it knows about, all the time, so each bar's notes
    // are created just before the bar: the render pauses (suspend), we add them, it goes on.
    scheduleBar(ctx, voice, 0)
    for (let bar = 1; bar < CHORDS.length * 2; bar++) {
      ctx.suspend(bar * BAR - 0.25).then(() => {
        scheduleBar(ctx, voice, bar)
        ctx.resume()
      })
    }
  }, 1) // mono: every instrument sits in the middle anyway
  return normalize(channels, { rms: 0.14, peak: 0.8 })
}
