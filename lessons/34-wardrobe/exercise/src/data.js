// The data of the wardrobe: the possible values of every field of a piece, and eight sample pieces.
// The values are English keys; the app shows them with its own labels (src/labels.js, which you write).

export const CATEGORIES = ['top', 'bottom', 'shoes', 'accessory']

// 'all': a piece you wear all year round.
export const SEASONS = ['all', 'spring', 'summer', 'autumn', 'winter']

export const OCCASIONS = ['casual', 'work', 'sport', 'party']

// The main colour of a piece → how it looks on the screen (a CSS colour; 'multi' is a colourful gradient).
// These are colours of clothes, not of the page.
export const COLORS = {
  black: '#1f1f1f',
  white: '#f7f6f1',
  grey: '#9b9b9b',
  beige: '#e2cda9',
  brown: '#7a4b2a',
  red: '#d23a3a',
  pink: '#f29ab8',
  orange: '#f08a3c',
  yellow: '#f2cf3d',
  green: '#4f9a54',
  blue: '#3a6fc4',
  purple: '#8a5cc2',
  multi: 'conic-gradient(#d23a3a, #f2cf3d, #4f9a54, #3a6fc4, #8a5cc2, #d23a3a)',
}

// Sample pieces without a photo (photo: null). Every field of a piece is here, even the ones
// the guide only uses later (color, season, occasion).
export const SAMPLE_ITEMS = [
  { id: 'sample-1', name: 'White cotton shirt', category: 'top', color: 'white', season: 'all', occasion: 'work', photo: null },
  { id: 'sample-2', name: 'Blue linen T-shirt', category: 'top', color: 'blue', season: 'summer', occasion: 'casual', photo: null },
  { id: 'sample-3', name: 'Yellow pleated skirt', category: 'bottom', color: 'yellow', season: 'summer', occasion: 'casual', photo: null },
  { id: 'sample-4', name: 'Black tailored trousers', category: 'bottom', color: 'black', season: 'autumn', occasion: 'work', photo: null },
  { id: 'sample-5', name: 'Green trainers', category: 'shoes', color: 'green', season: 'spring', occasion: 'casual', photo: null },
  { id: 'sample-6', name: 'Beige loafers', category: 'shoes', color: 'beige', season: 'all', occasion: 'work', photo: null },
  { id: 'sample-7', name: 'Purple silk scarf', category: 'accessory', color: 'purple', season: 'all', occasion: 'party', photo: null },
  { id: 'sample-8', name: 'Colourful tote bag', category: 'accessory', color: 'multi', season: 'summer', occasion: 'casual', photo: null },
]
