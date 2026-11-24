import { audioBufferToWav } from './wav.js'

// A tiny synthesizer for the music made in code: the demo songs (demoTracks.js) and the
// previews of the pretend music service (mocks/previewSongs.js). Everything is rendered with an
// OfflineAudioContext: it renders faster than real time and needs no click first, because
// nothing is played yet. The result is saved as a WAV file.

export const SAMPLE_RATE = 32000

// MIDI note number → frequency (69 is the A at 440 Hz, every step is one semitone).
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// A held tone with a short fade in and out (bass, pads, leads).
export const note = (ctx, out, { type = 'sine', midi, start, dur, gain = 0.1, attack = 0.01, release = 0.15, cutoff, detune = 0 }) => {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = hz(midi)
  osc.detune.value = detune
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0, start)
  amp.gain.linearRampToValueAtTime(gain, start + attack)
  amp.gain.setValueAtTime(gain, start + Math.max(attack, dur - release))
  amp.gain.linearRampToValueAtTime(0, start + dur)
  let node = osc
  if (cutoff) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = cutoff
    node = osc.connect(filter)
  }
  node.connect(amp).connect(out)
  osc.start(start)
  osc.stop(start + dur + 0.05)
}

// A plucked tone: quick attack, then it dies away (e-piano, bells).
export const pluck = (ctx, out, { type = 'sine', midi, start, decay = 0.8, gain = 0.1 }) => {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = hz(midi)
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0, start)
  amp.gain.linearRampToValueAtTime(gain, start + 0.008)
  amp.gain.exponentialRampToValueAtTime(0.0005, start + decay)
  osc.connect(amp).connect(out)
  osc.start(start)
  osc.stop(start + decay + 0.05)
}

// A bass drum: a sine wave that falls quickly in pitch.
export const kick = (ctx, out, start, level = 0.6) => {
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(140, start)
  osc.frequency.exponentialRampToValueAtTime(40, start + 0.12)
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(level, start)
  amp.gain.exponentialRampToValueAtTime(0.001, start + 0.35)
  osc.connect(amp).connect(out)
  osc.start(start)
  osc.stop(start + 0.4)
}

// A short burst of filtered noise: snares and hi-hats.
export const noise = (ctx, out, buffer, start, { type = 'highpass', freq = 7000, level = 0.05, decay = 0.05 }) => {
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(level, start)
  amp.gain.exponentialRampToValueAtTime(0.001, start + decay)
  src.connect(filter).connect(amp).connect(out)
  src.start(start, Math.random() * 0.5)
  src.stop(start + decay + 0.02)
}

export const snare = (ctx, out, buf, t, level = 0.3) => noise(ctx, out, buf, t, { type: 'bandpass', freq: 1800, level, decay: 0.18 })
export const hat = (ctx, out, buf, t, level = 0.05) => noise(ctx, out, buf, t, { level, decay: 0.05 })

// Renders `seconds` of mono audio. `compose({ ctx, out, noiseBuffer })` schedules the notes.
// Returns { blob, duration }: a WAV file and its length in seconds.
export const renderWav = async (seconds, compose) => {
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * SAMPLE_RATE), SAMPLE_RATE)

  // One second of white noise, reused by every drum hit.
  const noiseBuffer = ctx.createBuffer(1, SAMPLE_RATE, SAMPLE_RATE)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  const out = ctx.createGain()
  out.gain.value = 0.8
  out.connect(ctx.destination)

  compose({ ctx, out, noiseBuffer })
  const rendered = await ctx.startRendering()
  return { blob: audioBufferToWav(rendered), duration: rendered.duration }
}
