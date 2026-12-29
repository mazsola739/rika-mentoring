// A rough strength from 1 to 4: how many "bits" the password has (length × log2 of the pool size).
export function strengthOf(length, pool) {
  const bits = length * Math.log2(pool || 1)
  if (bits < 40) return 1
  if (bits < 60) return 2
  if (bits < 90) return 3
  return 4
}
