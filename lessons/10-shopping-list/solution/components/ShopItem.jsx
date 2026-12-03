import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

function ShopItem({ item, onToggle, onQuantity, onDelete }) {
  const t = useText(TEXT)

  return (
    <li className={item.done ? 'shop__item is-done' : 'shop__item'}>
      <label className="shop__label">
        <input type="checkbox" checked={item.done} onChange={onToggle} />
        <span className="shop__name">{item.name}</span>
      </label>
      <div className="shop__stepper">
        <button type="button" className="shop__icon" aria-label={`${t.less}: ${item.name}`} onClick={() => onQuantity(-1)}>
          −
        </button>
        <span className="shop__amount">{item.quantity}</span>
        <button type="button" className="shop__icon" aria-label={`${t.more}: ${item.name}`} onClick={() => onQuantity(1)}>
          +
        </button>
      </div>
      <button type="button" className="shop__icon shop__icon--delete" aria-label={`${t.remove}: ${item.name}`} onClick={onDelete}>
        ×
      </button>
    </li>
  )
}

export default ShopItem
