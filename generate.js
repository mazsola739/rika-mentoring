const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*-_=+?',
}

// The character sets that are switched on.
function activeSets(options) {
  return Object.keys(SETS)
    .filter((key) => options[key])
    .map((key) => SETS[key])
}

// How many different characters the password can use.
export function poolSize(options) {
  return activeSets(options).join('').length
}

// A random whole number from 0 to max - 1, from the browser's secure random source.
function randomIndex(max) {
  const values = new Uint32Array(1)
  crypto.getRandomValues(values)
  return values[0] % max
}

export function generatePassword(length, options) {
  const sets = activeSets(options)
  if (sets.length === 0) return ''
  const all = sets.join('')

  // One character from every chosen set, the rest from all of them.
  const chars = sets.map((set) => set[randomIndex(set.length)])
  while (chars.length < length) chars.push(all[randomIndex(all.length)])

  // Shuffle, so the guaranteed characters are not always first.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}
