import { brownNoise, cafeClinks, cafeMurmur, fireCrackle, whiteNoise } from './noise.js'
import { normalize, renderLoop } from './render.js'

const loop = (ctx, buffer) => {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.start(0)
  return source
}

const filter = (ctx, type, frequency, q = 0.7) => {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}

const gain = (ctx, value) => {
  const node = ctx.createGain()
  node.gain.value = value
  return node
}

// Each ambient sound: how long one loop is, and the graph that makes it
// (looping noise buffers → filters → out). Every buffer is exactly one loop long.
const AMBIENCE = {
  rain: {
    seconds: 6,
    build(ctx, out, seconds) {
      // A bright hiss for the drops…
      loop(ctx, whiteNoise(ctx, seconds))
        .connect(filter(ctx, 'highpass', 450))
        .connect(filter(ctx, 'lowpass', 3200))
        .connect(out)
      // …and a darker layer underneath, so the rain feels heavier.
      loop(ctx, brownNoise(ctx, seconds))
        .connect(filter(ctx, 'lowpass', 500))
        .connect(gain(ctx, 0.5))
        .connect(out)
    },
  },
  cafe: {
    seconds: 12,
    build(ctx, out, seconds) {
      loop(ctx, cafeMurmur(ctx, seconds))
        .connect(filter(ctx, 'bandpass', 520, 0.9))
        .connect(gain(ctx, 2.2))
        .connect(out)
      loop(ctx, cafeClinks(ctx, seconds)).connect(out)
    },
  },
  fire: {
    seconds: 10,
    build(ctx, out, seconds) {
      loop(ctx, fireCrackle(ctx, seconds))
        .connect(filter(ctx, 'lowpass', 5500))
        .connect(out)
    },
  },
}

// Returns the samples of one seamless loop of 'rain', 'cafe' or 'fire'.
export const renderAmbience = async (name) => {
  const { seconds, build } = AMBIENCE[name]
  const channels = await renderLoop(seconds, (ctx, out) => build(ctx, out, seconds))
  return normalize(channels, { rms: 0.09, peak: 0.6 })
}
