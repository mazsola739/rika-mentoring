import { render } from './render.js'

// A soft two-note bell for the end of a timer phase (about two seconds).
export const renderChime = () =>
  render(
    2.2,
    (ctx, out) => {
      ;[880, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator()
        osc.frequency.value = freq
        const gain = ctx.createGain()
        const start = 0.02 + i * 0.28
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.35, start + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.001, start + 1.6)
        osc.connect(gain).connect(out)
        osc.start(start)
        osc.stop(start + 1.7)
      })
    },
    1,
  )
