// Five little tunes, written as notes (MIDI numbers, null is a rest). The player plays them with the Web Audio API,
// so there are no music files. Every step is an eighth note; `bpm` is the tempo in quarter notes per minute.
const loop = (pattern, times) => Array.from({ length: times }, () => pattern).flat()

export const TRACKS = [
  { id: 'sunrise', title: 'Pixel Sunrise', artist: 'The Byte Band', bpm: 132, wave: 'square', notes: loop([60, 64, 67, 72, 67, 64, 62, 65, 69, 74, 69, 65], 10) },
  { id: 'drive', title: 'Night Drive', artist: 'Neon Cassette', bpm: 108, wave: 'sawtooth', notes: loop([45, null, 45, 52, null, 52, 48, null, 48, 55, null, 50], 10) },
  { id: 'coffee', title: 'Coffee Break', artist: 'Lo-Fi Lemur', bpm: 84, wave: 'triangle', notes: loop([64, null, 67, null, 71, null, 69, null, 67, null, 62, null], 8) },
  { id: 'rain', title: 'Neon Rain', artist: 'Glass Circuits', bpm: 96, wave: 'sine', notes: loop([69, 72, 76, 72, 69, 67, 71, 74, 71, 67], 10) },
  { id: 'levelup', title: 'Level Up', artist: 'The Byte Band', bpm: 156, wave: 'square', notes: loop([72, 76, 79, 84, null, 79, 76, 72, 74, 77, 81, 86, null, 81, 77, 74], 8) },
]
