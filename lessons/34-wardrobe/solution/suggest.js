const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Which seasons suit this weather?
const seasonsFor = (temp) => (temp >= 18 ? ['warm', 'all'] : temp <= 10 ? ['cold', 'all'] : ['all', 'warm', 'cold'])

// An outfit for the weather: one random matching piece for every part, a coat when it is cold, wet or windy.
// Returns null when a part is missing from the wardrobe.
export const suggest = (items, weather) => {
  const { temp, sky } = weather.current
  const seasons = seasonsFor(temp)
  const needsCoat = temp < 14 || sky === 'rain' || sky === 'snow' || sky === 'windy'
  const parts = needsCoat ? ['top', 'bottom', 'shoes', 'outer'] : ['top', 'bottom', 'shoes']
  const chosen = parts.map((category) => pick(items.filter((item) => item.category === category && seasons.includes(item.season))))
  return chosen.includes(undefined) ? null : chosen
}
