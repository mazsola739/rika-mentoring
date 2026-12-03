import { useText } from '@shared/i18n.js'
import './app.css'
import ItemForm from './components/ItemForm.jsx'
import ShopItem from './components/ShopItem.jsx'
import { AISLES } from './aisles.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

function App() {
  const t = useText(TEXT)
  const [items, setItems] = useLocalStorage('shopping-items', [])

  // The same item again adds to its quantity instead of making a second line.
  const addItem = ({ name, quantity, aisle }) => {
    const same = items.find((item) => item.name.toLowerCase() === name.toLowerCase() && item.aisle === aisle)
    if (same) {
      setItems(items.map((item) => (item === same ? { ...item, quantity: item.quantity + quantity, done: false } : item)))
    } else {
      setItems([...items, { id: crypto.randomUUID(), name, quantity, aisle, done: false }])
    }
  }

  const changeItem = (id, change) => setItems(items.map((item) => (item.id === id ? { ...item, ...change } : item)))
  const deleteItem = (id) => setItems(items.filter((item) => item.id !== id))
  const clearBought = () => setItems(items.filter((item) => !item.done))

  // One group per aisle that has items; in a group the bought items sink to the bottom, then A to Z.
  const groups = AISLES.map((aisle) => ({
    ...aisle,
    items: items
      .filter((item) => item.aisle === aisle.key)
      .sort((a, b) => Number(a.done) - Number(b.done) || a.name.localeCompare(b.name)),
  })).filter((group) => group.items.length > 0)

  const bought = items.filter((item) => item.done).length

  return (
    <main className="shop">
      <h1 className="shop__title">{t.title}</h1>
      <ItemForm onAdd={addItem} />

      {items.length === 0 ? (
        <p className="shop__empty">{t.empty}</p>
      ) : (
        groups.map((group) => (
          <section key={group.key} className="shop__group">
            <h2 className="shop__aisle">{t.aisles[group.key]}</h2>
            <ul className="shop__list">
              {group.items.map((item) => (
                <ShopItem
                  key={item.id}
                  item={item}
                  onToggle={() => changeItem(item.id, { done: !item.done })}
                  onQuantity={(step) => changeItem(item.id, { quantity: Math.max(1, item.quantity + step) })}
                  onDelete={() => deleteItem(item.id)}
                />
              ))}
            </ul>
          </section>
        ))
      )}

      {items.length > 0 && (
        <>
          <div className="shop__progress" role="img" aria-label={t.progress(bought, items.length)}>
            <i style={{ width: `${(bought / items.length) * 100}%` }} />
          </div>
          <div className="shop__footer">
            <span>{t.progress(bought, items.length)}</span>
            {bought > 0 && (
              <button type="button" className="shop__button shop__button--ghost" onClick={clearBought}>
                {t.clear}
              </button>
            )}
          </div>
        </>
      )}
    </main>
  )
}

export default App
