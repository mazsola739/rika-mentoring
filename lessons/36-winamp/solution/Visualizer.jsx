import { useEffect, useRef } from 'react'

const BARS = 20
const BLOCK = 4 // px per LED block

// A canvas cannot use CSS variables, so the skin's colors are read from the computed style.
const readColors = (element) => {
  const css = getComputedStyle(element)
  const color = (name) => css.getPropertyValue(name).trim()
  return {
    bars: [1, 2, 3, 4].map((i) => color(`--wa-vis-${i}`)),
    peak: color('--wa-vis-peak'),
    dim: color('--wa-vis-dim'),
  }
}

// Spectrum analyser or oscilloscope drawn on a canvas. The AnalyserNode does the maths
// (a Fourier transform); we only read its numbers every animation frame and paint them.
const Visualizer = ({ getAnalyser, playing, mode, skin, label, onToggle }) => {
  const canvasRef = useRef(null)
  const peaksRef = useRef(new Array(BARS).fill(0))

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const colors = readColors(canvas) // read again whenever the skin changes (it is a dependency)
    let size = { width: 0, height: 0 }
    let frame = 0
    let freq = null
    let wave = null
    // After a pause we keep drawing until the bars and peaks have fallen (at most 4 seconds).
    const stopAt = playing ? Infinity : performance.now() + 4000

    // Sharp on any screen: the canvas gets as many pixels as the display has.
    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      size = { width, height }
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const drawBars = (analyser, w, h) => {
      if (analyser && (!freq || freq.length !== analyser.frequencyBinCount)) freq = new Uint8Array(analyser.frequencyBinCount)
      if (analyser) analyser.getByteFrequencyData(freq) // 0–255 for every frequency band
      const gap = 2
      const barW = (w - gap * (BARS - 1)) / BARS
      const gradient = ctx.createLinearGradient(0, h, 0, 0)
      colors.bars.forEach((c, i) => gradient.addColorStop(i / (colors.bars.length - 1), c))
      const maxBin = freq ? Math.min(freq.length - 1, Math.round(freq.length * 0.75)) : 1
      const blocks = Math.floor(h / BLOCK)
      let moving = false // is anything still lit?

      for (let i = 0; i < BARS; i++) {
        // Logarithmic bands: the low notes get narrow bands, like our ears hear them.
        let value = 0
        if (freq) {
          const from = Math.floor(maxBin ** (i / BARS))
          const to = Math.max(from + 1, Math.floor(maxBin ** ((i + 1) / BARS)))
          for (let b = from; b < to; b++) value = Math.max(value, freq[b])
        }
        const level = value / 255
        const lit = Math.round(level * blocks)
        const x = i * (barW + gap)

        ctx.fillStyle = colors.dim
        for (let k = 0; k < blocks; k++) ctx.fillRect(x, h - (k + 1) * BLOCK + 1, barW, BLOCK - 1)
        ctx.fillStyle = gradient
        for (let k = 0; k < lit; k++) ctx.fillRect(x, h - (k + 1) * BLOCK + 1, barW, BLOCK - 1)

        // The peak marker falls slowly
        const peaks = peaksRef.current
        peaks[i] = Math.max(level, peaks[i] - 0.012)
        if (peaks[i] > 0.02) {
          ctx.fillStyle = colors.peak
          ctx.fillRect(x, h - Math.round(peaks[i] * blocks) * BLOCK - 1, barW, 2)
          moving = true
        }
      }
      return moving
    }

    const drawWave = (analyser, w, h) => {
      ctx.strokeStyle = colors.bars[0]
      ctx.lineWidth = 1.5
      ctx.beginPath()
      if (analyser) {
        if (!wave || wave.length !== analyser.fftSize) wave = new Uint8Array(analyser.fftSize)
        analyser.getByteTimeDomainData(wave) // the sound wave itself, 128 = silence
        for (let i = 0; i < wave.length; i++) {
          const x = (i / (wave.length - 1)) * w
          const y = (wave[i] / 255) * h
          if (i) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
        }
      } else {
        ctx.moveTo(0, h / 2)
        ctx.lineTo(w, h / 2)
      }
      ctx.stroke()
    }

    const draw = () => {
      const { width: w, height: h } = size
      ctx.clearRect(0, 0, w, h)
      const analyser = getAnalyser()
      let moving = true
      if (mode === 'bars') moving = drawBars(analyser, w, h)
      else drawWave(analyser, w, h)
      if ((playing || moving) && performance.now() < stopAt) frame = requestAnimationFrame(draw)
    }
    draw()

    // Cleanup: stop the animation loop on pause, on a new mode or skin, and when the player goes.
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [getAnalyser, playing, mode, skin])

  return (
    <button type="button" className="wa-vis" onClick={onToggle} title={label} aria-label={label}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </button>
  )
}

export default Visualizer
