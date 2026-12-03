import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

// An image day shows the picture; a video day shows a note, because the pretend server has no video file.
function Picture({ item, className = 'space__image' }) {
  const t = useText(TEXT)
  if (item.media_type === 'image') return <img className={className} src={item.url} alt={item.title} />
  return <div className="space__video">{t.videoDay}</div>
}

export default Picture
