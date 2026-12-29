import { useText } from '@shared/i18n.js'
import { duration } from '../engine.js'
import { TEXT } from '../text.js'

export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

const Playlist = ({ tracks, currentId, onPick }) => {
  const t = useText(TEXT)

  return (
    <ul className="amp__list" aria-label={t.playlist}>
      {tracks.map((track, index) => (
        <li key={track.id}>
          <button type="button" className={track.id === currentId ? 'amp__track is-current' : 'amp__track'} onClick={() => onPick(index)}>
            <span>
              {index + 1}. {track.title}
            </span>
            <span>{clock(duration(track))}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export default Playlist
