import { motion } from 'motion/react'
import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// "It's a match!" above the deck. It pops in with a spring; give it a new `key` for every match,
// so React mounts it again and the animation plays again.
const MatchBanner = ({ show, partnerName, onClose }) => {
  const t = useText(TEXT)

  return (
    <motion.div
      className="sw-match"
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
    >
      <img src={show.thumb} alt="" />
      <div className="sw-match__text">
        <strong>{t.matchTitle}</strong>
        <p>{t.matchText(partnerName, show.name)}</p>
      </div>
      <button type="button" className="btn" onClick={onClose}>
        {t.keepSwiping}
      </button>
    </motion.div>
  )
}

export default MatchBanner
