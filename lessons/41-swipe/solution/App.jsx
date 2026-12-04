import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import CardList from './components/CardList.jsx'
import Deck from './components/Deck.jsx'
import { KINDS, loadDeck } from './cards.js'
import { TEXT } from './text.js'
import { useLocalStorage } from './useLocalStorage.js'
import { useRoom } from './useRoom.js'

const App = () => {
  const t = useText(TEXT)
  const [kind, setKind] = useLocalStorage('swipe-kind', 'movies')
  const [deck, setDeck] = useState({ status: 'loading', cards: [] })
  const [attempt, setAttempt] = useState(0)
  const [seenAll, setSeenAll] = useLocalStorage('swipe-seen', {}) // per kind: [{ id, liked }], oldest first
  const seen = seenAll[kind] ?? []
  const setSeen = (list) => setSeenAll({ ...seenAll, [kind]: list })
  const [tag, setTag] = useState('all')
  const [room, setRoom] = useLocalStorage('swipe-room-name', '')
  const shared = useRoom(room.trim().toLowerCase())

  useEffect(() => {
    let cancelled = false
    setDeck({ status: 'loading', cards: [] })
    setTag('all')
    loadDeck(kind)
      .then((cards) => !cancelled && setDeck({ status: 'ready', cards }))
      .catch(() => !cancelled && setDeck({ status: 'error', cards: [] }))
    return () => {
      cancelled = true
    }
  }, [kind, attempt])

  const seenIds = seen.map((entry) => entry.id)
  const tags = [...new Set(deck.cards.map((card) => card.tag))]
  const remaining = deck.cards.filter((card) => !seenIds.includes(card.id) && (tag === 'all' || card.tag === tag))
  const liked = deck.cards.filter((card) => seen.some((entry) => entry.id === card.id && entry.liked))
  const matches = deck.cards.filter((card) => shared.matches.includes(card.id))

  const swipe = (card, isLike) => {
    setSeen([...seen, { id: card.id, liked: isLike }])
    if (isLike) shared.like(card.id)
  }
  const undo = () => setSeen(seen.slice(0, -1))

  return (
    <main className="swipe">
      <h1 className="swipe__title">{t.title}</h1>

      <div className="swipe__form" role="group" aria-label={t.kind}>
        {KINDS.map((name) => (
          <button key={name} type="button" className={kind === name ? 'swipe__chip is-on' : 'swipe__chip'} aria-pressed={kind === name} onClick={() => setKind(name)}>
            {t.kinds[name]}
          </button>
        ))}
        <select className="swipe__input swipe__select" value={tag} onChange={(event) => setTag(event.target.value)} aria-label={t.filter}>
          <option value="all">
            {t.filter}: {t.all}
          </option>
          {tags.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {deck.status === 'loading' && <p className="swipe__empty">{t.loading}</p>}
      {deck.status === 'error' && (
        <p className="swipe__empty">
          {t.error}{' '}
          <button type="button" className="swipe__button" onClick={() => setAttempt(attempt + 1)}>
            {t.retry}
          </button>
        </p>
      )}
      {deck.status === 'ready' && <Deck cards={remaining} t={t} onSwipe={swipe} onUndo={undo} canUndo={seen.length > 0} />}
      {deck.status === 'ready' && remaining.length === 0 && seen.length > 0 && (
        <button type="button" className="swipe__button swipe__button--ghost" onClick={() => setSeen([])}>
          {t.again}
        </button>
      )}

      <section className="swipe__panel">
        <h2 className="swipe__heading">{t.room}</h2>
        <input className="swipe__input" value={room} onChange={(event) => setRoom(event.target.value)} placeholder={t.room} aria-label={t.room} />
        <p className="swipe__meta">{room.trim() ? t.people(shared.people) : t.roomHint}</p>
      </section>

      {room.trim() && <CardList title={t.matches} cards={matches} empty={t.noMatches} />}
      <CardList title={t.liked} cards={liked} empty={t.noLiked} />
      <p className="swipe__meta">{t.note}</p>
    </main>
  )
}

export default App
