import { THEMES } from './themes.js'

// Where the little lights sit (x and y from 0 to 1) and when they start to twinkle (s).
const SPARKLES = [
  [0.06, 0.3, 0],
  [0.14, 0.75, 1.6],
  [0.22, 0.15, 0.8],
  [0.31, 0.55, 2.4],
  [0.38, 0.9, 1.1],
  [0.47, 0.35, 3],
  [0.55, 0.7, 0.4],
  [0.63, 0.1, 2],
  [0.7, 0.5, 1.3],
  [0.78, 0.85, 2.7],
  [0.86, 0.25, 0.6],
  [0.94, 0.6, 1.9],
]

// The room's window: the theme's picture with CSS layers on top
// (twinkling stars or fireflies, mist, rain, café light).
const Scene = ({ theme, children }) => {
  return (
    <div className="lr-window">
      {/* The picture is a CSS background, set here because it depends on the theme. */}
      <div className="lr-scene" style={{ backgroundImage: `url(${THEMES[theme].image})` }} aria-hidden="true" />
      <div className="lr-sparkles" aria-hidden="true">
        {SPARKLES.map(([x, y, delay]) => (
          <span key={`${x}-${y}`} style={{ '--x': x, '--y': y, '--delay': `${delay}s` }} />
        ))}
      </div>
      <div className="lr-mist" aria-hidden="true" />
      <div className="lr-cafe-light" aria-hidden="true" />
      <div className="lr-rain" aria-hidden="true">
        <span />
        <span />
      </div>
      {children}
    </div>
  )
}

export default Scene
