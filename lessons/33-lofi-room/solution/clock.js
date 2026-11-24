const pad = (n) => String(n).padStart(2, '0')

// Milliseconds as a clock, e.g. 1 499 000 → "24:59" (rounded up, so 0:00 shows only at the very end).
export const formatClock = (ms) => {
  const seconds = Math.ceil(ms / 1000)
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}
