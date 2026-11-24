import { useMemo, useState } from 'react'
import { MotionConfig } from 'motion/react'
import AppFrame from '@shared/ui/AppFrame.jsx'
import { useLang, useText } from '@shared/i18n.js'
import useShows from './useShows.js'
import useChoices from './useChoices.js'
import useRoom from './useRoom.js'
import useSessionStorage from './useSessionStorage.js'
import useArrowKeys from './useArrowKeys.js'
import GenreFilter from './GenreFilter.jsx'
import MatchBanner from './MatchBanner.jsx'
import CardStack from './CardStack.jsx'
import DeckMessage from './DeckMessage.jsx'
import ChoiceButtons from './ChoiceButtons.jsx'
import RoomPanel from './RoomPanel.jsx'
import LikedList from './LikedList.jsx'
import { TEXT, genreLabel } from './text.js'
import './app.css'

const isRoom = (value) => value === null || (typeof value?.name === 'string' && typeof value?.code === 'string')

const SwipePicker = () => {
  const lang = useLang()
  const t = useText(TEXT)
  const { shows, status, retry } = useShows()
  const { choices, decidedIds, yesIds, choose, undo, unlike, clear } = useChoices()
  const [genre, setGenre] = useState('all')
  const [leaving, setLeaving] = useState(null) // { showId, choice } while the top card flies off
  const [backOnTop, setBackOnTop] = useState(null) // the show "Undo" put back
  const [room, setRoom] = useSessionStorage('rika:swipe:room', null, isRoom) // { name, code } or null
  const [fullCode, setFullCode] = useState('') // the code of a room that turned out to be full
  const [match, setMatch] = useState(null) // { showId, partnerName } of the newest match
  const [message, setMessage] = useState('') // what just happened, for screen readers

  const showById = useMemo(() => new Map(shows.map((show) => [show.id, show])), [shows])
  const ready = status === 'ready'

  // The deck is derived state: the shows without a choice, in the chosen genre.
  // A show that "Undo" put back comes first.
  const deck = useMemo(() => {
    const list = shows.filter((show) => !decidedIds.has(show.id) && (genre === 'all' || show.genres.includes(genre)))
    const index = list.findIndex((show) => show.id === backOnTop)
    if (index > 0) list.unshift(...list.splice(index, 1))
    return list
  }, [shows, decidedIds, genre, backOnTop])

  const genres = useMemo(
    () =>
      [...new Set(shows.flatMap((show) => show.genres))].sort((a, b) =>
        genreLabel(a, lang).localeCompare(genreLabel(b, lang), lang),
      ),
    [shows, lang],
  )

  const showMatch = (showId, partnerName) => {
    setMatch({ showId, partnerName })
    setMessage(t.matchText(partnerName, showById.get(showId)?.name ?? ''))
  }

  const { supported, partner } = useRoom({
    room,
    yesIds,
    onMatch: showMatch,
    onFull: () => {
      if (room) setFullCode(room.code)
      setRoom(null)
    },
  })

  // A choice in two steps. 1. A button, a key or a swipe starts the top card flying off…
  const decide = (choice) => {
    if (!ready || !deck[0] || leaving) return
    setLeaving({ showId: deck[0].id, choice })
  }

  // …2. when it is gone, the choice is saved, and the next card is on top.
  const finishLeaving = () => {
    if (!leaving) return
    const { showId, choice } = leaving
    choose(showId, choice)
    setLeaving(null)
    // My yes to a show my partner already said yes to: a match.
    if (choice === 'yes' && partner?.yes.includes(showId)) {
      showMatch(showId, partner.name)
    } else {
      const name = showById.get(showId).name
      setMessage(choice === 'yes' ? t.yesMsg(name) : t.noMsg(name))
    }
  }

  useArrowKeys((direction) => decide(direction === 'right' ? 'yes' : 'no'))

  const undoLast = () => {
    const last = choices.at(-1)
    if (!last || leaving) return
    undo()
    setBackOnTop(last.showId)
    const show = showById.get(last.showId)
    if (genre !== 'all' && !show.genres.includes(genre)) setGenre('all')
    setMessage(t.undoneMsg(show.name))
  }

  // A new genre while a card is flying: save that choice first, the card leaves the stack anyway.
  const changeGenre = (next) => {
    finishLeaving()
    setGenre(next)
  }

  const startOver = () => {
    if (leaving || !window.confirm(t.startOverConfirm)) return
    clear()
    setBackOnTop(null)
    setGenre('all')
    setMatch(null)
  }

  const joinRoom = (settings) => {
    setFullCode('')
    setRoom(settings)
  }

  const leaveRoom = () => {
    setRoom(null)
    setMatch(null)
  }

  // Newest first. Matches: the liked shows my partner said yes to as well.
  const likedShows = yesIds
    .map((id) => showById.get(id))
    .filter(Boolean)
    .reverse()
  const matches = partner ? likedShows.filter((show) => partner.yes.includes(show.id)) : []
  const matchedShow = match && showById.get(match.showId)
  const othersLeft = shows.some((show) => !decidedIds.has(show.id))

  let stage
  if (status === 'loading') {
    stage = (
      <DeckMessage busy>
        <p>{t.loading}</p>
      </DeckMessage>
    )
  } else if (status === 'error') {
    stage = (
      <DeckMessage>
        <p className="sw-message__title" role="alert">
          {t.errorTitle}
        </p>
        <p>{t.errorText}</p>
        <button type="button" className="btn" onClick={retry}>
          {t.retry}
        </button>
      </DeckMessage>
    )
  } else if (deck.length === 0 && genre !== 'all' && othersLeft) {
    stage = (
      <DeckMessage>
        <p className="sw-message__title">{t.genreDone}</p>
        <button type="button" className="btn" onClick={() => setGenre('all')}>
          {t.showAll}
        </button>
      </DeckMessage>
    )
  } else if (deck.length === 0) {
    stage = (
      <DeckMessage>
        <p className="sw-message__title">{t.doneTitle}</p>
        <p>{t.doneText(likedShows.length)}</p>
        <button type="button" className="btn" onClick={startOver}>
          {t.startOver}
        </button>
      </DeckMessage>
    )
  } else {
    stage = <CardStack deck={deck} leaving={leaving} onSwipe={decide} onLeft={finishLeaving} label={t.deckLabel} />
  }

  return (
    <div className="sw">
      <div className="sw-toolbar">
        <GenreFilter genres={genres} value={genre} onChange={changeGenre} disabled={!ready} />
        {ready && <p className="sw-progress">{t.progress(decidedIds.size, shows.length)}</p>}
      </div>

      {matchedShow && (
        <MatchBanner
          key={match.showId}
          show={matchedShow}
          partnerName={match.partnerName}
          onClose={() => setMatch(null)}
        />
      )}

      <div className="sw-layout">
        <div className="sw-main">
          <div className="sw-stage">{stage}</div>
          <ChoiceButtons
            canChoose={ready && deck.length > 0}
            canUndo={ready && choices.length > 0}
            onChoose={decide}
            onUndo={undoLast}
          />
          <p className="sw-hint">{t.hint}</p>
        </div>

        <div className="sw-side">
          <RoomPanel
            supported={supported}
            room={room}
            partner={partner}
            matches={matches}
            notice={fullCode ? t.roomFull(fullCode) : ''}
            onJoin={joinRoom}
            onLeave={leaveRoom}
          />
          <LikedList
            shows={likedShows}
            onRemove={(show) => unlike(show.id)}
            onStartOver={startOver}
            canStartOver={choices.length > 0}
          />
        </div>
      </div>

      <p className="sw-credit">{t.credit}</p>
      <p className="visually-hidden" aria-live="polite">
        {message}
      </p>
    </div>
  )
}

// MotionConfig reducedMotion="user": the motion components follow the "reduce motion" setting of the system.
const App = () => (
  <AppFrame slug="swipe">
    <MotionConfig reducedMotion="user">
      <SwipePicker />
    </MotionConfig>
  </AppFrame>
)

export default App
