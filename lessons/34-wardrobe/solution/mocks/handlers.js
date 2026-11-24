// The lesson's own weather API (runs in the browser via MSW, see @shared/mock-api/msw.js).
// It answers like a typical current-weather service:
//   GET /api/weather/cities            → { cities: ['Ambervale', …] }
//   GET /api/weather?city=Ambervale    → { city, updatedAt, temperature, feelsLike, condition, windKph, humidity }
// Errors in the usual { error, message } shape: 400 (no city), 404 (unknown city) and
// 429 (more than 5 weather requests in 10 seconds, like the rate limit of a free plan).
import { http, HttpResponse } from 'msw'
import { errorResponse, networkDelay } from '@shared/mock-api/msw.js'
import { CITIES, currentWeather, findCity } from './weatherData.js'

const LIMIT = 5
const WINDOW_MS = 10_000
let recentRequests = [] // times of the latest weather requests

const tooManyRequests = () => {
  const now = Date.now()
  recentRequests = recentRequests.filter((time) => now - time < WINDOW_MS)
  if (recentRequests.length >= LIMIT) return true
  recentRequests.push(now)
  return false
}

export const handlers = [
  http.get('/api/weather/cities', async () => {
    await networkDelay(150, 400)
    return HttpResponse.json({ cities: CITIES.map((c) => c.name) })
  }),

  http.get('/api/weather', async ({ request }) => {
    if (tooManyRequests()) {
      return HttpResponse.json(
        { error: 'rate_limited', message: 'Too many requests. Wait a few seconds and try again.' },
        { status: 429, headers: { 'Retry-After': String(WINDOW_MS / 1000) } },
      )
    }
    await networkDelay(400, 900)
    const name = new URL(request.url).searchParams.get('city')?.trim()
    if (!name) return errorResponse(400, 'missing_city', 'Add the city to the address: /api/weather?city=Ambervale')
    const city = findCity(name)
    if (!city) return errorResponse(404, 'city_not_found', `There is no weather station called "${name}".`)
    return HttpResponse.json(currentWeather(city))
  }),
]
