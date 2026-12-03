let context // created at the first sound: browsers only allow sound after a click or a key press

// Plays one note: an oscillator (a tone generator) with a short fade-in and a slow fade-out.
export function playNote(freq, type = 'sine') {
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume()

  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.value = freq

  const now = context.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.4, now + 0.02) // quick attack
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2) // slow release

  oscillator.connect(gain).connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + 1.2)
}
