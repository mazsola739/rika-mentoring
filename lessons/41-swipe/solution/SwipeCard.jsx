import { useEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT, genreLabel } from './text.js'

const SWIPE_DISTANCE = 110 // px: letting go farther than this decides
const FLICK_SPEED = 600 // px/s: a quick flick decides even over a shorter distance
const FLY_DISTANCE = 600 // px: far enough to leave the stage

// One card of the stack. Only the top card can be dragged.
// `leaving` ('yes' | 'no') makes the card fly off the stage; onLeft runs when it is gone.
const SwipeCard = ({ show, isTop, depth, layer, leaving, onSwipe, onLeft }) => {
  const lang = useLang()
  const t = useText(TEXT)
  const reduceMotion = useReducedMotion()
  const active = isTop && !leaving

  // x follows the pointer while the card is dragged. A motion value changes without re-rendering React,
  // and the values made from it with useTransform follow along: the tilt and the two stamps.
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 0, 200], [-18, 0, 18])
  const yesOpacity = useTransform(x, [20, SWIPE_DISTANCE], [0, 1])
  const noOpacity = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0])

  const onLeftRef = useRef(onLeft)
  useEffect(() => {
    onLeftRef.current = onLeft
  })

  // A swipe, a button or a key set `leaving`: animate x off the stage, from wherever the card is now.
  useEffect(() => {
    if (!leaving) return
    const controls = animate(x, leaving === 'yes' ? FLY_DISTANCE : -FLY_DISTANCE, {
      duration: reduceMotion ? 0 : 0.3,
      ease: 'easeIn',
      onComplete: () => onLeftRef.current(),
    })
    return () => controls.stop()
  }, [leaving, reduceMotion, x])

  // Let go: far or fast enough decides, otherwise the card springs back to the middle.
  const handleDragEnd = (event, info) => {
    const far = Math.abs(info.offset.x) > SWIPE_DISTANCE
    const flick = Math.abs(info.velocity.x) > FLICK_SPEED && Math.abs(info.offset.x) > 30
    if (far || flick) {
      onSwipe(info.offset.x > 0 ? 'yes' : 'no')
    } else {
      animate(x, 0, reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 30 })
    }
  }

  return (
    <motion.article
      className={`sw-card${active ? ' is-top' : ''}`}
      style={{ x, rotate, zIndex: layer }}
      // The cards below sit a little lower and smaller; they grow into place when the top card leaves.
      initial={false}
      animate={{ y: depth * 14, scale: 1 - depth * 0.05 }}
      transition={{ duration: 0.25 }}
      drag={active ? 'x' : false}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      aria-hidden={active ? undefined : true}
      inert={!active}
    >
      <img className="sw-card__poster" src={show.image} alt="" draggable={false} />

      <motion.span className="sw-stamp sw-stamp--yes" style={{ opacity: yesOpacity }} aria-hidden="true">
        {t.yesStamp}
      </motion.span>
      <motion.span className="sw-stamp sw-stamp--no" style={{ opacity: noOpacity }} aria-hidden="true">
        {t.noStamp}
      </motion.span>

      <div className="sw-card__info">
        <h3 className="sw-card__name">{show.name}</h3>
        <p className="sw-card__meta">
          {show.year && <span>{show.year}</span>}
          {show.rating && (
            <span aria-label={t.rating(show.rating)}>
              <span aria-hidden="true">★ {show.rating}</span>
            </span>
          )}
        </p>
        <ul className="sw-tags">
          {show.genres.slice(0, 3).map((genre) => (
            <li key={genre}>{genreLabel(genre, lang)}</li>
          ))}
        </ul>
        {/* The API has English summaries only. */}
        <p className="sw-card__summary" lang="en">
          {show.summary}
        </p>
      </div>
    </motion.article>
  )
}

export default SwipeCard
