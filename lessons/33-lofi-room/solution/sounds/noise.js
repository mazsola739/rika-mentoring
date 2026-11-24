// Raw material for the ambient sounds, generated sample by sample.
// Every buffer loops: `loopable` cross-fades its end into its start, so the seam does not click.

const CROSSFADE = 0.25 // seconds

const loopable = (ctx, seconds, fill) => {
  const rate = ctx.sampleRate
  const length = Math.round(seconds * rate)
  const fade = Math.floor(CROSSFADE * rate)
  const buffer = ctx.createBuffer(2, length, rate)
  for (let c = 0; c < 2; c++) {
    const raw = new Float32Array(length + fade)
    fill(raw, rate, c)
    const out = buffer.getChannelData(c)
    out.set(raw.subarray(0, length))
    // The tail (after `length`) fades into the head, so the last sample flows into the first.
    for (let i = 0; i < fade; i++) {
      const k = i / fade
      out[i] = raw[i] * k + raw[length + i] * (1 - k)
    }
  }
  return buffer
}

// White noise: every sample is random. Filtered, it sounds like rain.
export const whiteNoise = (ctx, seconds) =>
  loopable(ctx, seconds, (data) => {
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  })

// Brown noise: a leaky running sum of white noise. Deep and soft, like a distant rumble.
const fillBrown = (data, gain = 3.5) => {
  let last = 0
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = last * gain
  }
}

export const brownNoise = (ctx, seconds) => loopable(ctx, seconds, (data) => fillBrown(data))

// Café murmur: several "voices" of brown noise, switched on and off in syllable-like pulses
// and longer phrases. Band-pass filtered later, it becomes a soft crowd.
export const cafeMurmur = (ctx, seconds) => {
  const VOICES = 6
  return loopable(ctx, seconds, (data, rate) => {
    const voice = new Float32Array(data.length)
    for (let v = 0; v < VOICES; v++) {
      fillBrown(voice, 4)
      const syllable = 3 + Math.random() * 3 // Hz
      const phrase = 0.15 + Math.random() * 0.25 // Hz
      const phase = Math.random() * Math.PI * 2
      const level = 0.5 + Math.random() * 0.5
      // The loudness changes slowly, so it is worked out only every 64 samples (much faster).
      for (let i = 0; i < data.length; i += 64) {
        const t = i / rate
        const talk = Math.max(0, Math.sin(2 * Math.PI * phrase * t + phase)) // pauses between phrases
        const syl = Math.sin(2 * Math.PI * syllable * t + phase * 3) ** 2
        const loudness = talk * (0.35 + 0.65 * syl) * level * 0.4
        for (let k = i; k < Math.min(i + 64, data.length); k++) data[k] += voice[k] * loudness
      }
    }
  })
}

// A few cup and spoon clinks: short, high, fading pings at random moments.
export const cafeClinks = (ctx, seconds) =>
  loopable(ctx, seconds, (data, rate, channel) => {
    const count = 5
    for (let n = 0; n < count; n++) {
      const start = Math.floor(((n + Math.random() * 0.8) / count) * (data.length - rate))
      const freq = 1800 + Math.random() * 1400
      const amp = (0.05 + Math.random() * 0.08) * (channel === n % 2 ? 1 : 0.55)
      const len = Math.floor(rate * 0.35)
      for (let i = 0; i < len; i++) {
        const t = i / rate
        const env = Math.exp(-t * 18)
        data[start + i] += amp * env * (Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 2.76 * t))
      }
    }
  })

// Fireplace: a low rumble plus random crackles (tiny bursts of noise that die out quickly).
export const fireCrackle = (ctx, seconds) =>
  loopable(ctx, seconds, (data, rate) => {
    fillBrown(data, 1.2)
    let i = 0
    while (i < data.length) {
      // The next crackle comes in 20–180 ms; some of them are loud pops.
      i += Math.floor(rate * (0.02 + Math.random() * 0.16))
      const pop = Math.random() < 0.12
      const amp = pop ? 0.6 + Math.random() * 0.4 : 0.08 + Math.random() * 0.25
      const decay = rate * (pop ? 0.006 : 0.0025)
      const len = Math.floor(decay * 6)
      for (let k = 0; k < len && i + k < data.length; k++) {
        data[i + k] += amp * Math.exp(-k / decay) * (Math.random() * 2 - 1)
      }
    }
  })
