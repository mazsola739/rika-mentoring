import { Link, useParams } from 'react-router-dom'
import { useLang, useText } from '@shared/i18n.js'
import { money } from '../money.js'
import { loadOrders } from '../orders.js'
import { TEXT } from '../text.js'

const Orders = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const { id } = useParams() // set right after a purchase: /orders/A1B2C3
  const orders = loadOrders()

  return (
    <>
      {id && <p className="ws__thanks">{t.thanks}</p>}
      {orders.length === 0 ? (
        <p className="ws__empty">
          {t.noOrders} <Link to="/">{t.back}</Link>
        </p>
      ) : (
        <ul className="ws__lines">
          {orders.map((order) => (
            <li key={order.id} className={order.id === id ? 'ws__order is-new' : 'ws__order'}>
              <strong>
                {t.orderNo} {order.id}
              </strong>
              <span className="ws__muted">
                {new Date(order.date).toLocaleString(lang === 'hu' ? 'hu-HU' : 'en-GB')} · {order.lines.reduce((sum, line) => sum + line.qty, 0)} {t.items}
              </span>
              <span>{order.lines.map((line) => `${line.qty} × ${line.name}`).join(', ')}</span>
              <span className="ws__price">{money(order.total, lang)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default Orders
