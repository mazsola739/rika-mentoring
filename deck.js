import { shuffle } from './shuffle.js'

const SYMBOLS = ['🦚', '🐙', '🌵', '🍄', '🦊', '🐝', '🌙', '🔮']

// A shuffled deck: every symbol twice. Each card has its own id and starts unmatched.
export function makeDeck(pairs) {
  const symbols = SYMBOLS.slice(0, pairs)
  return shuffle([...symbols, ...symbols]).map((symbol, index) => ({ id: index + 1, symbol, matched: false }))
}
