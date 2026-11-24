// The lesson's pretend photo service (it runs in the browser with Mock Service Worker, see
// @shared/mock-api/msw.js). It answers like the big free photo search APIs do:
//   GET /api/photos/search?query=sea&page=1&per_page=12&lang=en
//       → { total, total_pages, results: [{ id, width, height, color, alt_description, user: { name }, urls: { small, regular } }] }
//   GET /api/photos/sea-amber/small.svg    → the picture, 400 px wide (regular.svg: 1080 px wide)
// Errors use the { error, message } shape: 400 for a bad request, 404 for an unknown picture,
// and 429 when a client searches too often (a real free plan has a rate limit too).
// A real service would also want an access key with every request; this one does not.
import { http, HttpResponse } from 'msw'
import { errorResponse, networkDelay, svgResponse } from '@shared/mock-api/msw.js'
import { PHOTOS, searchPhotos } from './photos.js'
import { drawPicture } from './scenes.js'

const SIZES = { small: 400, regular: 1080 }
const MAX_PER_PAGE = 30

// The rate limit: at most 15 searches in any 10 seconds; after that 429 Too Many Requests.
const WINDOW_MS = 10_000
const MAX_SEARCHES = 15
let recentSearches = []

const rateLimited = () => {
  const now = Date.now()
  recentSearches = recentSearches.filter((time) => now - time < WINDOW_MS)
  if (recentSearches.length >= MAX_SEARCHES) return Math.ceil((recentSearches[0] + WINDOW_MS - now) / 1000)
  recentSearches.push(now)
  return 0
}

// A query parameter as a whole number: the fallback when it is missing, NaN when it is not a number.
const wholeNumber = (value, fallback) => (value === null ? fallback : /^\d+$/.test(value) ? Number(value) : NaN)

// One picture as the API sends it: snake_case names, absolute picture addresses.
const toResult = (photo, lang, origin) => ({
  id: photo.id,
  width: photo.width,
  height: photo.height,
  color: photo.color,
  alt_description: photo.description[lang],
  user: { name: photo.author },
  urls: Object.fromEntries(Object.keys(SIZES).map((size) => [size, `${origin}/api/photos/${photo.id}/${size}.svg`])),
})

export const handlers = [
  http.get('/api/photos/search', async ({ request }) => {
    await networkDelay(300, 800)
    const url = new URL(request.url)
    const query = (url.searchParams.get('query') ?? '').trim()
    const page = wholeNumber(url.searchParams.get('page'), 1)
    const perPage = wholeNumber(url.searchParams.get('per_page'), 12)
    if (!query) return errorResponse(400, 'bad_request', 'The query parameter is required, e.g. /api/photos/search?query=sea')
    if (!(page >= 1)) return errorResponse(400, 'bad_request', 'page must be a whole number from 1')
    if (!(perPage >= 1 && perPage <= MAX_PER_PAGE)) return errorResponse(400, 'bad_request', `per_page must be between 1 and ${MAX_PER_PAGE}`)

    const retryAfter = rateLimited()
    if (retryAfter) {
      return HttpResponse.json(
        { error: 'too_many_requests', message: `Too many searches. Try again in ${retryAfter} s.` },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } },
      )
    }

    const lang = url.searchParams.get('lang') === 'hu' ? 'hu' : 'en'
    const matches = searchPhotos(query)
    const start = (page - 1) * perPage
    return HttpResponse.json({
      total: matches.length,
      total_pages: Math.ceil(matches.length / perPage),
      results: matches.slice(start, start + perPage).map((photo) => toResult(photo, lang, url.origin)),
    })
  }),

  http.get('/api/photos/:id/:file', async ({ params }) => {
    await networkDelay(60, 200)
    const photo = PHOTOS.find((p) => p.id === params.id)
    const size = /^(small|regular)\.svg$/.exec(params.file)?.[1]
    if (!photo || !size) return errorResponse(404, 'not_found', `There is no picture at ${params.id}/${params.file}`)
    return svgResponse(drawPicture(photo, SIZES[size]))
  }),
]
