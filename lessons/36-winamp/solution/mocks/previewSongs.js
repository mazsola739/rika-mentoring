import { hat, kick, noise, note, pluck, renderWav, snare } from '../synth.js'

// The pretend service's music: short previews composed in code from a few settings
// (style, tempo, key, chords and a seed for the melody), so every track sounds different.

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
}

// The note `step` scale steps above the key; steps past 7 go up an octave.
const scaleNote = (song, step) => song.key + SCALES[song.mode][((step % 7) + 7) % 7] + 12 * Math.floor(step / 7)

// A triad on a scale degree (0 = the key's own chord).
const chordOf = (song, degree) => [0, 2, 4].map((k) => scaleNote(song, degree + k))

// Seeded random numbers (Park–Miller), so a track sounds the same every time it is composed.
const seeded = (seed) => {
  let value = seed % 2147483647 || 1
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

// The accompaniment of one bar in each style.
const STYLES = {
  // Synthwave: octave-jumping saw bass, a soft pad, four-on-the-floor drums.
  drive: ({ ctx, out, buf, t0, beat, chord }) => {
    for (let i = 0; i < 8; i++) {
      note(ctx, out, { type: 'sawtooth', midi: chord[0] - 12 + (i % 2 ? 12 : 0), start: t0 + (i * beat) / 2, dur: beat / 2 - 0.02, gain: 0.07, cutoff: 900, release: 0.05 })
    }
    chord.forEach((midi) => note(ctx, out, { type: 'sawtooth', midi, start: t0, dur: beat * 4, gain: 0.02, attack: 0.3, release: 0.4, cutoff: 1500 }))
    for (let b = 0; b < 4; b++) {
      kick(ctx, out, t0 + b * beat, 0.55)
      if (b % 2) snare(ctx, out, buf, t0 + b * beat, 0.26)
      hat(ctx, out, buf, t0 + b * beat + beat / 2, 0.045)
    }
  },
  // Lo-fi: plucked chords, a round bass, lazy drums.
  lofi: ({ ctx, out, buf, t0, beat, chord }) => {
    chord.forEach((midi, i) => {
      pluck(ctx, out, { midi, start: t0 + i * 0.025, decay: 2.4, gain: 0.05 })
      pluck(ctx, out, { midi, start: t0 + beat * 2.5 + i * 0.025, decay: 1.3, gain: 0.03 })
    })
    note(ctx, out, { type: 'triangle', midi: chord[0] - 12, start: t0, dur: beat * 2 - 0.05, gain: 0.14, release: 0.2 })
    note(ctx, out, { type: 'triangle', midi: chord[0] - 12, start: t0 + beat * 2, dur: beat * 2 - 0.05, gain: 0.12, release: 0.2 })
    kick(ctx, out, t0, 0.4)
    kick(ctx, out, t0 + beat * 2.5, 0.3)
    for (let b = 0; b < 4; b++) {
      if (b % 2) noise(ctx, out, buf, t0 + b * beat, { type: 'bandpass', freq: 2400, level: 0.11, decay: 0.09 })
      hat(ctx, out, buf, t0 + b * beat, 0.02)
      hat(ctx, out, buf, t0 + b * beat + beat * 0.6, 0.012) // a little swing
    }
  },
  // Chiptune: a bouncing triangle bass, a fast arpeggio, tight drums.
  chip: ({ ctx, out, buf, t0, beat, chord }) => {
    for (let b = 0; b < 4; b++) {
      note(ctx, out, { type: 'triangle', midi: (b % 2 ? chord[2] : chord[0]) - 12, start: t0 + b * beat, dur: beat - 0.04, gain: 0.15, release: 0.05 })
      if (b % 2 === 0) kick(ctx, out, t0 + b * beat, 0.42)
      else snare(ctx, out, buf, t0 + b * beat, 0.2)
      hat(ctx, out, buf, t0 + b * beat + beat / 2, 0.03)
    }
    for (let i = 0; i < 16; i++) {
      note(ctx, out, { type: 'square', midi: chord[i % 3] + 12, start: t0 + (i * beat) / 4, dur: beat / 4 - 0.02, gain: 0.012, release: 0.02 })
    }
  },
}

// The lead instrument of each style: its sound, how many notes per bar and how often it rests.
const LEADS = {
  drive: { type: 'sawtooth', perBar: 4, rest: 0.15, gain: 0.03, cutoff: 2600 },
  lofi: { type: 'triangle', perBar: 4, rest: 0.35, gain: 0.05, pluck: true },
  chip: { type: 'square', perBar: 8, rest: 0.12, gain: 0.04 },
}

export const previewSeconds = (song) => song.bars * 4 * (60 / song.bpm) + 1.2

// Composes one preview and resolves to a WAV Blob.
export const renderPreview = async (song) => {
  const beat = 60 / song.bpm
  const random = seeded(song.seed)
  const lead = LEADS[song.style]
  const { blob } = await renderWav(previewSeconds(song), ({ ctx, out, noiseBuffer }) => {
    let step = 7 // the melody's position, in scale steps above the key
    for (let bar = 0; bar < song.bars; bar++) {
      const t0 = 0.05 + bar * beat * 4
      const degree = song.chords[bar % song.chords.length]
      STYLES[song.style]({ ctx, out, buf: noiseBuffer, t0, beat, chord: chordOf(song, degree) })

      // The melody: a random walk on the scale that starts every bar on a note of the chord.
      const length = (beat * 4) / lead.perBar
      for (let i = 0; i < lead.perBar; i++) {
        if (i === 0) {
          step = degree + [0, 2, 4][Math.floor(random() * 3)]
          if (step < 4) step += 7
        } else {
          step = Math.min(13, Math.max(4, step + [-2, -1, -1, 1, 1, 2][Math.floor(random() * 6)]))
        }
        if (random() < lead.rest || bar === song.bars - 1) continue // the last bar lets the band end alone
        const midi = scaleNote(song, step) + 12
        const start = t0 + i * length
        if (lead.pluck) pluck(ctx, out, { type: lead.type, midi, start, decay: 1.1, gain: lead.gain })
        else note(ctx, out, { type: lead.type, midi, start, dur: length - 0.03, gain: lead.gain, cutoff: lead.cutoff, release: 0.04 })
      }
    }
  })
  return blob
}
