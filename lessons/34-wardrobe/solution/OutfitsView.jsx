import { useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { CATEGORIES, seasonOf, uid } from './data.js'
import { REQUIRED, candidatesFor, optionsOf, suggestOutfit } from './outfit.js'
import { seasonsForTemperature, weatherUrl } from './weather.js'
import { dayKey, recentlyWorn } from './wearLog.js'
import useFetch from './useFetch.js'
import useStoredState from './useStoredState.js'
import WeatherPanel from './WeatherPanel.jsx'
import OutfitBuilder from './OutfitBuilder.jsx'
import SavedOutfits from './SavedOutfits.jsx'

const OutfitsView = ({ items, outfits, log, onSave, onRemove, onWear }) => {
  const t = useText(TEXT)
  const builderRef = useRef(null)

  // Today's weather from the weather API, for the city the user chose last time.
  const [city, setCity] = useStoredState('rika:wardrobe:city', 'Ambervale')
  const weather = useFetch(weatherUrl(city))
  const today = weather.status === 'success' ? weather.data : null
  // The seasons that fit today: from the temperature when we know it, otherwise from the calendar.
  const fitSeasons = today ? seasonsForTemperature(today.temperature) : [seasonOf()]

  const [onlyFit, setOnlyFit] = useState(true)
  const [occasion, setOccasion] = useState('all')
  const [selection, setSelection] = useState({}) // category → item id (null = nothing)
  const [locks, setLocks] = useState({})
  const [message, setMessage] = useState(null)

  const candidates = candidatesFor(items, { seasons: onlyFit ? fitSeasons : null, occasion })
  const byId = (itemId) => items.find((i) => i.id === itemId) ?? null

  // What a slot shows: the user's pick if it still exists, otherwise the first match.
  const chosen = (cat) => {
    const picked = cat in selection ? byId(selection[cat]) : null
    if (picked || cat === 'accessory') return picked
    return candidates[cat][0] ?? null
  }
  const outfit = Object.fromEntries(CATEGORIES.map((cat) => [cat, chosen(cat)]))
  const outfitIds = Object.fromEntries(CATEGORIES.map((cat) => [cat, outfit[cat]?.id ?? null]))
  const complete = REQUIRED.every((cat) => outfit[cat])

  const cycle = (cat, dir) => {
    const options = optionsOf(candidates, cat)
    if (!options.length) return
    const index = options.findIndex((o) => (o?.id ?? null) === outfitIds[cat])
    const next = options[(index + dir + options.length) % options.length]
    setSelection((s) => ({ ...s, [cat]: next?.id ?? null }))
  }

  const suggest = () => {
    setSelection(suggestOutfit(candidates, { current: outfit, locks, recentIds: recentlyWorn(log) }))
    setMessage({ type: 'picked' })
  }

  const save = (name) => {
    const outfitName = name || t.builder.defaultName(outfits.length + 1)
    onSave({ id: uid(), name: outfitName, createdAt: Date.now(), items: outfitIds })
    setMessage({ type: 'saved', name: outfitName })
  }

  // Wearing an outfit writes today's line of the wear log (one line per day), with the weather if we have it.
  const wear = (ids, outfitName = null) => {
    const again = log.some((entry) => entry.date === dayKey())
    const snapshot = today && { city: today.city, temperature: today.temperature, condition: today.condition }
    onWear({ id: uid(), date: dayKey(), items: ids, outfitName, weather: snapshot })
    setMessage({ type: again ? 'wornAgain' : 'worn' })
  }

  const open = (saved) => {
    setSelection(saved.items)
    setLocks({})
    setMessage(null)
    builderRef.current?.focus()
  }

  const wearSaved = (saved) => {
    open(saved)
    wear(saved.items, saved.name)
  }

  const seasonList = new Intl.ListFormat(t.locale, { type: 'conjunction' }).format([...fitSeasons, 'all'].map((s) => t.seasonWords[s]))

  return (
    <div className="wr-outfits">
      <WeatherPanel
        city={city}
        onCity={setCity}
        weather={weather}
        seasonList={seasonList}
        onSuggest={suggest}
        canSuggest={items.length > 0}
      />

      <OutfitBuilder
        ref={builderRef}
        items={items}
        candidates={candidates}
        outfit={outfit}
        filters={{ onlyFit, setOnlyFit, occasion, setOccasion, seasonList }}
        locks={locks}
        complete={complete}
        message={message}
        onCycle={cycle}
        onLock={(cat) => setLocks((l) => ({ ...l, [cat]: !l[cat] }))}
        onSave={save}
        onWear={() => wear(outfitIds)}
      />

      <SavedOutfits items={items} outfits={outfits} onOpen={open} onWear={wearSaved} onRemove={onRemove} />
    </div>
  )
}

export default OutfitsView
