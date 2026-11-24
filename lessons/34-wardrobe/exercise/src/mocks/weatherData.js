// Made-up cities with a very simple climate, and the "current weather" computed from it.
// A real weather service measures this at weather stations; here the same city, day and hour
// always give the same weather, so it looks real but needs no internet.

// january / july: the average temperature (°C) in the coldest and the warmest month.
// wet: how often it rains or snows (0–1). windy: how windy the place is (0–1).
export const CITIES = [
  { name: 'Ambervale', january: 1, july: 23, wet: 0.35, windy: 0.2 },
  { name: 'Frostford', january: -9, july: 15, wet: 0.45, windy: 0.35 },
  { name: 'Sunport', january: 14, july: 31, wet: 0.1, windy: 0.3 },
  { name: 'Mistwick', january: 4, july: 18, wet: 0.7, windy: 0.3 },
  { name: 'Windmere', january: 2, july: 20, wet: 0.4, windy: 0.8 },
  { name: 'Pebbleton', january: -2, july: 27, wet: 0.25, windy: 0.15 },
]

// Upper or lower case does not matter: 'sunport' finds Sunport.
export const findCity = (name) => CITIES.find((city) => city.name.toLowerCase() === name.trim().toLowerCase())

// A repeatable pseudo-random number between 0 and 1 for a piece of text (same text, same number).
const randomFor = (text) => {
  let hash = 2166136261
  for (const character of text) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
  return (hash >>> 0) / 0xffffffff
}

const dayOfYear = (date) => Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86_400_000)

export const currentWeather = (city, now = new Date()) => {
  const day = `${city.name}:${now.toDateString()}`

  // The season: coldest in mid-January, warmest in mid-July (a cosine wave over the year).
  const middle = (city.january + city.july) / 2
  const swing = (city.july - city.january) / 2
  const season = middle - swing * Math.cos((2 * Math.PI * (dayOfYear(now) - 15)) / 365)
  // The day: coldest at 4 am, warmest at 4 pm, plus a few degrees of "luck" for every day.
  const hourly = -4 * Math.cos((2 * Math.PI * (now.getHours() - 4)) / 24)
  const luck = (randomFor(day) - 0.5) * 6
  const temperature = Math.round(season + hourly + luck)

  // One kind of sky for the whole day.
  const sky = randomFor(`${day}:sky`)
  let condition = 'clear'
  if (sky < city.wet) condition = temperature <= 1 ? 'snow' : 'rain'
  else if (sky < city.wet + 0.25) condition = 'cloudy'
  else if (sky < city.wet + 0.5) condition = 'partly-cloudy'

  const windKph = Math.round(4 + city.windy * 30 + randomFor(`${day}:wind`) * 14)
  const wet = condition === 'rain' || condition === 'snow'
  const humidity = Math.min(98, Math.round(45 + city.wet * 30 + (wet ? 15 : 0) + randomFor(`${day}:air`) * 8))
  // Wind makes cold air feel colder.
  const feelsLike = temperature < 15 ? Math.round(temperature - windKph / 8) : temperature

  // The measurement of the current hour.
  const hour = new Date(now)
  hour.setMinutes(0, 0, 0)
  return { city: city.name, updatedAt: hour.toISOString(), temperature, feelsLike, condition, windKph, humidity }
}
