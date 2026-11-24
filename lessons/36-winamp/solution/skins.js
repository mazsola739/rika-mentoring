// The skins of the player. A skin is only a set of CSS variables (see skins.css): the app puts
// data-skin="…" on its root element, and every color of the player comes from those variables.
export const SKINS = [
  { id: 'classic', name: { en: 'Classic', hu: 'Klasszikus' } },
  { id: 'peacock', name: { en: 'Peacock', hu: 'Páva' } },
  { id: 'sunset', name: { en: 'Sunset', hu: 'Naplemente' } },
  { id: 'paper', name: { en: 'Paper', hu: 'Papír' } },
]

export const DEFAULT_SKIN = SKINS[0].id

export const isSkin = (id) => SKINS.some((skin) => skin.id === id)
