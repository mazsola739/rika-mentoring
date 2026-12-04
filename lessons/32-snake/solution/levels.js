const bar = (y, from, to) => Array.from({ length: to - from + 1 }, (_, i) => ({ x: from + i, y }))

// The walls of each level. The score decides the level.
export const LEVELS = [[], bar(4, 3, 12), [...bar(4, 3, 12), ...bar(11, 3, 12)]]
export const levelOf = (score) => Math.min(LEVELS.length - 1, Math.floor(score / 6))
