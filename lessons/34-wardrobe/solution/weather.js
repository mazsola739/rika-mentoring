// The weather API's addresses. On this site a pretend server (mocks/handlers.js) answers them;
// a real app would point VITE_WEATHER_API at a weather service and add its API key.
export const WEATHER_API = import.meta.env.VITE_WEATHER_API ?? '/api/weather'
export const CITIES_URL = `${WEATHER_API}/cities`
export const weatherUrl = (city) => `${WEATHER_API}?city=${encodeURIComponent(city)}`

export const CONDITIONS = ['clear', 'partly-cloudy', 'cloudy', 'rain', 'snow']

// Which seasons' clothes suit a temperature (all-year pieces always do).
export const seasonsForTemperature = (temperature) => {
  if (temperature >= 24) return ['summer']
  if (temperature >= 16) return ['spring', 'summer']
  if (temperature >= 8) return ['spring', 'autumn']
  if (temperature >= 0) return ['autumn', 'winter']
  return ['winter']
}

// Short pieces of advice for the weather, as keys of the text file.
export const weatherTips = (weather) => {
  const tips = []
  if (weather.condition === 'rain') tips.push('umbrella')
  if (weather.condition === 'snow') tips.push('boots')
  if (weather.feelsLike <= 5) tips.push('layers')
  if (weather.windKph >= 30) tips.push('wind')
  if (weather.temperature >= 25) tips.push('heat')
  else if (weather.condition === 'clear' && weather.temperature >= 15) tips.push('sun')
  return tips
}
