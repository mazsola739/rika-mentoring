import { fakeFetch } from '@shared/fake-server/fakeApi.js'

export const KINDS = ['movies', 'meals']

const json = (response) => response.json()
const decade = (year) => `${Math.floor(year / 10) * 10}s`

// Movies and dishes look different on the server. Both become the same card: { id, title, line, text, image, tag }.
export const loadDeck = async (kind) => {
  if (kind === 'meals') {
    const data = await fakeFetch('/api/meals').then(json)
    return data.results.map((meal) => ({ id: `meals:${meal.id}`, title: meal.name, line: `${meal.category} · ${meal.area}`, text: meal.instructions, image: meal.image, tag: meal.area }))
  }
  // Movies come in pages: read all of them.
  const first = await fakeFetch('/api/movies?page=1').then(json)
  const more = await Promise.all(Array.from({ length: first.totalPages - 1 }, (_, i) => fakeFetch(`/api/movies?page=${i + 2}`).then(json)))
  return [first, ...more].flatMap((page) => page.results).map((movie) => ({ id: `movies:${movie.id}`, title: movie.title, line: `${movie.year} · ★ ${movie.rating}`, text: movie.overview, image: movie.poster, tag: decade(movie.year) }))
}
