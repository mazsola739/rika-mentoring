// The stories have holes like {name}; the keys are the same in every story and every language.
export const FIELD_KEYS = ['name', 'animal', 'verb', 'place', 'food']

// Fill the holes with the player's words.
export function fillStory(text, words) {
  return text.replace(/\{(\w+)\}/g, (_, key) => words[key])
}

// Cut a story into pieces: with the capture group, every second piece is the name of a hole.
export function splitStory(text) {
  return text.split(/\{(\w+)\}/)
}
