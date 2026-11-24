// 22 050 samples per second: plenty for soft, "lo-fi" sounds, and half the work and file size of CD quality.
export const SAMPLE_RATE = 22050

// Renders a Web Audio graph offline: no speakers, faster than real time, no click needed.
// `build(ctx, out)` connects its sources to `out`. Returns one Float32Array per channel.
export const render = async (seconds, build, channels = 2) => {
  const ctx = new OfflineAudioContext(channels, Math.round(seconds * SAMPLE_RATE), SAMPLE_RATE)
  build(ctx, ctx.destination)
  const rendered = await ctx.startRendering()
  return Array.from({ length: channels }, (_, c) => rendered.getChannelData(c))
}

// A sound that loops without a seam: render it twice in a row and keep the second copy.
// By then every filter has settled and the tails of the first copy ring into the start,
// so the end of the file flows straight into its beginning.
export const renderLoop = async (seconds, build, channels = 2) => {
  const length = Math.round(seconds * SAMPLE_RATE)
  const twice = await render((length * 2) / SAMPLE_RATE, build, channels)
  return twice.map((data) => data.slice(length))
}

// Scales the samples so every sound arrives at a similar loudness (RMS)
// without any sample going past `peak`.
export const normalize = (channels, { rms = 0.1, peak = 0.9 } = {}) => {
  let sum = 0
  let max = 0
  let count = 0
  for (const data of channels) {
    for (let i = 0; i < data.length; i++) {
      sum += data[i] * data[i]
      max = Math.max(max, Math.abs(data[i]))
    }
    count += data.length
  }
  const current = Math.sqrt(sum / count)
  if (!current) return channels
  const gain = Math.min(rms / current, peak / max)
  for (const data of channels) {
    for (let i = 0; i < data.length; i++) data[i] *= gain
  }
  return channels
}
