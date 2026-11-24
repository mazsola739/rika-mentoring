// Simple flat silhouettes, one for every category, drawn on a 64 × 64 grid.
// The colours come from App.css (.category-icon), so the icon fits any tile.
const SHAPES = {
  top: ['M22 8 10 14 4 28l10 4 2-6v32h32V26l2 6 10-4-6-14-12-6c-2.5 4-6 6-10 6s-7.5-2-10-6Z'],
  bottom: ['M17 6h30l4 52H37L32 24l-5 34H13Z'],
  shoes: ['M4 44v-8c0-6 4-12 10-14l8 6c4 3 10 3 14 3l14 4c6 2 10 5 10 9Z', 'M4 46h56v6H4Z'],
  accessory: ['M22 26v-6a10 10 0 0 1 20 0v6h-4v-6a6 6 0 0 0-12 0v6Z', 'M12 26h40l-4 30H16Z'],
}

const CategoryIcon = ({ category }) => {
  const paths = SHAPES[category] ?? SHAPES.top
  return (
    <svg className="category-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}

export default CategoryIcon
