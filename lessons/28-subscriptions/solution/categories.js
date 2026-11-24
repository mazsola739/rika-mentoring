// Categories with their colours from the site's Peacock palette (labels are in text.js).
// Gold, turquoise and blue are a step darker or lighter than the palette's own, so all seven
// are equally strong and stay apart for colour-blind eyes too.
// `ink` is the letter colour that stays readable on the logo badge.
export const CATEGORIES = [
  { key: 'streaming', color: '#F70677', ink: '#FFFFFF' },
  { key: 'music', color: '#0197D8', ink: '#FFFFFF' },
  { key: 'software', color: '#FD7701', ink: '#070B1A' },
  { key: 'cloud', color: '#9A03B7', ink: '#FFFFFF' },
  { key: 'news', color: '#01A892', ink: '#070B1A' },
  { key: 'fitness', color: '#E0A000', ink: '#070B1A' },
  { key: 'other', color: '#2D5FB0', ink: '#FFFFFF' },
]

export const categoryOf = (key) => CATEGORIES.find((c) => c.key === key) ?? CATEGORIES.at(-1)
