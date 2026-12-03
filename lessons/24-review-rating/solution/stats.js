// What the reviews of one item add up to: how many, the average, and how many of each star (5 down to 1).
export function summarize(reviews) {
  const count = reviews.length
  const average = count === 0 ? 0 : reviews.reduce((sum, review) => sum + review.stars, 0) / count
  const distribution = [5, 4, 3, 2, 1].map((stars) => reviews.filter((review) => review.stars === stars).length)
  return { count, average, distribution }
}
