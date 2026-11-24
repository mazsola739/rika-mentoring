import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from './text.js'
import { colorByKey, itemName } from './data.js'
import { dateOfKey } from './wearLog.js'
import ItemImage from './ItemImage.jsx'

// worn: { count, last } from the wear log, or undefined when the piece was never worn.
const ItemCard = ({ item, worn, onRemove }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const [confirming, setConfirming] = useState(false)
  const name = itemName(item, lang)
  const color = colorByKey(item.color)

  return (
    <li className="wr-card">
      <div className="wr-card__media">
        <ItemImage item={item} />
        <span className="wr-card__cat">{t.categories[item.category]}</span>
      </div>
      <div className="wr-card__body">
        <h4 className="wr-card__name">{name}</h4>
        <p className="wr-card__meta">
          <span className="wr-dot" style={{ background: color.hex }} aria-hidden="true" />
          {color[lang]} · {t.seasons[item.season]} · {t.occasions[item.occasion]}
        </p>
        <p className="wr-card__worn">
          {worn ? t.worn(worn.count, new Intl.DateTimeFormat(t.locale, { month: 'short', day: 'numeric' }).format(dateOfKey(worn.last))) : t.neverWorn}
        </p>
        {confirming ? (
          <div className="wr-card__confirm" role="group" aria-label={t.confirmRemove}>
            <span>{t.confirmRemove}</span>
            <button type="button" className="wr-link is-danger" onClick={() => onRemove(item.id)}>
              {t.yes}
            </button>
            <button type="button" className="wr-link" onClick={() => setConfirming(false)} autoFocus>
              {t.no}
            </button>
          </div>
        ) : (
          <button type="button" className="wr-link" onClick={() => setConfirming(true)} aria-label={`${t.remove}: ${name}`}>
            {t.remove}
          </button>
        )}
      </div>
    </li>
  )
}

export default ItemCard
