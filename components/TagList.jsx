import { Link } from 'react-router-dom'

// Each tag links to the list filtered by that tag.
function TagList({ tags }) {
  if (!tags?.length) return null
  return (
    <ul className="blog__tags">
      {tags.map((tag) => (
        <li key={tag}>
          <Link className="blog__tag" to={`/?tag=${encodeURIComponent(tag)}`}>
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default TagList
