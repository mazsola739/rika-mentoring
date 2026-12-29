// One octave of a piano, from C4 to C5: the name of the note, its frequency in hertz (how fast the string would
// vibrate), whether it is a black key, and the key of the computer keyboard that plays it.
export const NOTES = [
  { name: 'C', freq: 261.63, black: false, key: 'a' },
  { name: 'C#', freq: 277.18, black: true, key: 'w' },
  { name: 'D', freq: 293.66, black: false, key: 's' },
  { name: 'D#', freq: 311.13, black: true, key: 'e' },
  { name: 'E', freq: 329.63, black: false, key: 'd' },
  { name: 'F', freq: 349.23, black: false, key: 'f' },
  { name: 'F#', freq: 369.99, black: true, key: 't' },
  { name: 'G', freq: 392.0, black: false, key: 'g' },
  { name: 'G#', freq: 415.3, black: true, key: 'y' },
  { name: 'A', freq: 440.0, black: false, key: 'h' },
  { name: 'A#', freq: 466.16, black: true, key: 'u' },
  { name: 'B', freq: 493.88, black: false, key: 'j' },
  { name: 'C', freq: 523.25, black: false, key: 'k' },
]
