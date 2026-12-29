import aurora from './clips/aurora.mp4'
import auroraSubtitles from './clips/aurora.vtt?url'
import sunset from './clips/sunset.mp4'
import sunsetSubtitles from './clips/sunset.vtt?url'
import ocean from './clips/ocean.mp4'
import oceanSubtitles from './clips/ocean.vtt?url'
import poster from './poster.svg'

// Three short clips drawn by a program (no camera, nothing to license), with subtitles in WebVTT format.
export const CLIPS = [
  { id: 'aurora', title: 'Aurora', src: aurora, subtitles: auroraSubtitles },
  { id: 'sunset', title: 'Sunset', src: sunset, subtitles: sunsetSubtitles },
  { id: 'ocean', title: 'Ocean', src: ocean, subtitles: oceanSubtitles },
]

export const POSTER = poster
