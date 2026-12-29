import { COLORS } from '../options.js'

// The picture of a piece: its photo, or a coloured square with the first letter of its category.
export const Picture = ({ item }) =>
  item.photo ? (
    <img className="wardrobe__picture" src={item.photo} alt={item.name} />
  ) : (
    <svg className="wardrobe__picture" viewBox="0 0 100 100" role="img" aria-label={item.name}>
      <rect width="100" height="100" fill={COLORS[item.color]} />
      <text x="50" y="52" fill="#fff" fillOpacity="0.85" fontSize="44" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
        {item.category.charAt(0).toUpperCase()}
      </text>
    </svg>
  )
