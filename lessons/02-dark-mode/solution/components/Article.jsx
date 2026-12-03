import './Article.css'

// A sample page to switch between light and dark. Its colors come from CSS variables
// (--bg, --surface, --text, --muted, --accent, --line) that you define in the lesson.
function Article() {
  return (
    <article className="article">
      <p className="article__tag">Design notes</p>
      <h1>Why do we like dark mode?</h1>
      <p>
        Late in the evening a bright white page feels like someone switched on the ceiling light. A dark theme keeps
        the text readable and lets your eyes rest.
      </p>
      <blockquote>Good design adapts to the person, not the other way around.</blockquote>
      <div className="article__card">
        <h2>Tip</h2>
        <p>Do not use pure black: a very dark blue is easier on the eyes and looks richer.</p>
      </div>
    </article>
  )
}

export default Article
