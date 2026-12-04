import { useRef, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Item from './components/Item.jsx'
import Palette from './components/Palette.jsx'
import Pictures from './components/Pictures.jsx'
import Tabs from './components/Tabs.jsx'
import { exportBoard } from './exportBoard.js'
import { readPhoto } from './photo.js'
import { BOARD_H, BOARD_W, nextZ, SEED, startSpot } from './seed.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'

const App = () => {
  const t = useText(TEXT)
  const [data, setData] = useLocalStorage('mood-boards', SEED)
  const [selected, setSelected] = useState(null)
  const fileRef = useRef(null)
  const board = data.boards[data.current]
  const picked = board.items.find((item) => item.id === selected && item.type === 'image')

  // Every change goes through here: take the items of the current board, return the new items.
  const setItems = (change) => setData({ ...data, boards: { ...data.boards, [data.current]: { ...board, items: change(board.items) } } })

  const pin = (fields, size) =>
    setItems((items) => [...items, { id: `i${Date.now()}`, ...startSpot(items.length), ...size, z: nextZ(items), ...fields }])
  const change = (id, changes) => setItems((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item)))
  const remove = (id) => setItems((items) => items.filter((item) => item.id !== id))
  const front = (id) => setItems((items) => items.map((item) => (item.id === id && item.z < nextZ(items) - 1 ? { ...item, z: nextZ(items) } : item)))

  const onFile = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) pin({ type: 'image', src: await readPhoto(file) }, { w: 200, h: 200 })
  }

  const download = async () => {
    const link = document.createElement('a')
    link.href = await exportBoard(board.items)
    link.download = `${board.name}.png`
    link.click()
  }

  const addBoard = (name) => {
    const id = `b${Date.now()}`
    setData({ current: id, boards: { ...data.boards, [id]: { name, items: [] } } })
    setSelected(null)
  }

  return (
    <main className="mood">
      <h1 className="mood__title">{t.title}</h1>
      <Tabs data={data} t={t} onSwitch={(id) => { setData({ ...data, current: id }); setSelected(null) }} onAdd={addBoard} />

      <div className="mood__row">
        <button type="button" className="mood__button" onClick={() => pin({ type: 'note', text: '' }, { w: 200, h: 130 })}>
          {t.addNote}
        </button>
        <button type="button" className="mood__button" onClick={() => pin({ type: 'color', color: '#01c5ac' }, { w: 110, h: 110 })}>
          {t.addColor}
        </button>
        <button type="button" className="mood__button" onClick={() => fileRef.current.click()}>
          {t.upload}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        <button type="button" className="mood__button mood__button--ghost" onClick={download}>
          {t.export}
        </button>
      </div>

      <div className="mood__scroll">
        <div className="mood__board" style={{ width: BOARD_W, height: BOARD_H }} onPointerDown={(event) => event.target === event.currentTarget && setSelected(null)}>
          {board.items.length === 0 && <p className="mood__empty">{t.empty}</p>}
          {board.items.map((item) => (
            <Item key={item.id} item={item} selected={item.id === selected} t={t} onChange={change} onFront={front} onSelect={setSelected} onRemove={remove} />
          ))}
        </div>
      </div>

      <Pictures t={t} onPin={(src) => pin({ type: 'image', src }, { w: 180, h: 180 })} />
      <Palette src={picked?.src} t={t} onAdd={(color) => pin({ type: 'color', color }, { w: 110, h: 110 })} />
      <p className="mood__meta">{t.note}</p>
    </main>
  )
}

export default App
