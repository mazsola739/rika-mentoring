// How many applications got an answer (anything past "applied"), overall and per résumé version.
export const stats = (apps) => {
  const answered = (list) => list.filter((app) => app.status !== 'applied').length
  const rate = (list) => (list.length ? Math.round((answered(list) / list.length) * 100) : 0)
  const versions = [...new Set(apps.map((app) => app.cv))].sort()
  return {
    total: apps.length,
    rate: rate(apps),
    offers: apps.filter((app) => app.status === 'offer').length,
    byCv: versions.map((cv) => {
      const list = apps.filter((app) => app.cv === cv)
      return { cv, total: list.length, rate: rate(list) }
    }),
  }
}
