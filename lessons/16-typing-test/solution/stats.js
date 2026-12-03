// How well the text was typed after `ms` milliseconds.
export function speed(typed, text, ms) {
  const correct = [...typed].filter((char, i) => char === text[i]).length
  const minutes = Math.max(ms, 1000) / 60000 // never divide by a tiny time
  return {
    cpm: Math.round(typed.length / minutes),
    wpm: Math.round(correct / 5 / minutes), // a "word" is 5 characters by convention
    accuracy: typed.length === 0 ? 100 : Math.round((correct / typed.length) * 100),
  }
}
