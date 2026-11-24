import { colorByKey } from './data.js'
import CategoryIcon from './CategoryIcon.jsx'

// An uploaded photo, or — when there is none — a flat tile with the category icon in the item's color.
// A photo without its background (cutout) is shown whole, on a light tint of the item's color.
// Older saved samples may still carry a `pattern` key; it is simply ignored and they get a tile too.
const ItemImage = ({ item, alt = '', className = '' }) => {
  const classes = `wr-img ${className}`
  const color = colorByKey(item.color)
  const multi = color.key === 'multi'
  const tint = multi ? undefined : { '--wr-item': color.hex }

  if (item.photo) {
    return item.cutout ? (
      <img className={`${classes} wr-img--cutout`} style={tint} src={item.photo} alt={alt} loading="lazy" />
    ) : (
      <img className={classes} src={item.photo} alt={alt} loading="lazy" />
    )
  }

  return (
    <span
      className={`${classes} wr-img--tile${multi ? ' is-multi' : ''}`}
      // A CSS variable carries the color, so the stylesheet can tint the tile and fill the icon with it.
      style={tint}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <CategoryIcon category={item.category} multi={multi} />
    </span>
  )
}

export default ItemImage
