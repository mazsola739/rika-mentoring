import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { CATEGORIES, itemName } from './data.js'
import ItemImage from './ItemImage.jsx'

// Small pictures of the pieces of an outfit (category → item id). A deleted piece becomes an empty frame.
const OutfitThumbs = ({ ids, items }) => {
  const t = useText(TEXT)
  const lang = useLang()

  return (
    <div className="wr-thumbs">
      {CATEGORIES.filter((cat) => ids[cat]).map((cat) => {
        const item = items.find((i) => i.id === ids[cat])
        return item ? (
          <ItemImage key={cat} item={item} alt={itemName(item, lang)} className="wr-thumb" />
        ) : (
          <span key={cat} className="wr-img wr-thumb wr-thumb--missing" title={t.deletedItem}>
            <span className="visually-hidden">{t.deletedItem}</span>
          </span>
        )
      })}
    </div>
  )
}

export default OutfitThumbs
