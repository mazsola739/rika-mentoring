// The shop's catalog. Prices are whole cents (1400 = 14.00), so there are no 0.1 + 0.2 surprises.
export const CATEGORIES = ['home', 'paper', 'garden']

export const PRODUCTS = [
  ['Pebble Mug', 'home', 1400, 12, 190],
  ['Lantern Jar', 'home', 1900, 6, 40],
  ['Linen Cushion', 'home', 3200, 4, 20],
  ['Slate Coaster Set', 'home', 1600, 20, 215],
  ['Moss Candle', 'home', 2100, 9, 150],
  ['Dune Bowl', 'home', 2400, 7, 30],
  ['Field Notebook', 'paper', 900, 30, 50],
  ['Ink Pen Trio', 'paper', 1200, 25, 230],
  ['Sketch Pad', 'paper', 1500, 15, 280],
  ['Sticker Sheet', 'paper', 500, 50, 330],
  ['Weekly Planner', 'paper', 1800, 10, 170],
  ['Paper Kite Kit', 'paper', 2200, 5, 10],
  ['Clay Pot', 'garden', 1300, 18, 25],
  ['Fern in a Pot', 'garden', 2600, 8, 120],
  ['Seed Box', 'garden', 1100, 22, 100],
  ['Watering Can', 'garden', 3400, 3, 205],
].map(([name, category, price, stock, hue], i) => ({ id: `p${i + 1}`, name, category, price, stock, hue }))
