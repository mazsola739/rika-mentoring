// A shareable map: the places (name, spot, status) packed into the link's #hash. Notes and photos stay private.
export const encodeShare = (places) => {
  const short = places.map((place) => [place.name, place.island, Math.round(place.x), Math.round(place.y), place.status === 'been' ? 1 : 0])
  return btoa(encodeURIComponent(JSON.stringify(short))) // encodeURIComponent first: btoa cannot take letters like é or ő
}

export const decodeShare = (hash) => {
  const match = /^#map=(.+)$/.exec(hash)
  if (!match) return null
  try {
    return JSON.parse(decodeURIComponent(atob(match[1]))).map(([name, island, x, y, been], i) => ({ id: `s${i}`, name, island, x, y, status: been ? 'been' : 'want', note: '', photo: '' }))
  } catch {
    return null
  }
}

export const shareUrl = (places) => `${location.origin}${location.pathname}${location.search}#map=${encodeShare(places)}`
