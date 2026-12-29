import { parseBlocks } from '../markdown.js'

// **bold**, *italic*, `code` and [text](address). Splitting on a pattern with a group keeps the matches
// at the odd positions of the result.
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/

// Only normal addresses become links: never `javascript:` and the like.
const isSafe = (address) => /^(https?:\/\/|\/|#)/.test(address)

function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (i % 2 === 0) return part
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const [, label, address] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    return isSafe(address) ? (
      <a key={i} href={address} target="_blank" rel="noreferrer">
        {label}
      </a>
    ) : (
      label
    )
  })
}

// A post's heading is the page's h2, so the Markdown headings start at h3.
const HEADINGS = { h1: 'h3', h2: 'h4', h3: 'h5' }

function Markdown({ source }) {
  return (
    <div className="blog__content">
      {parseBlocks(source).map((block, i) => {
        if (block.type === 'code') return <pre key={i}><code>{block.text}</code></pre>
        if (block.type === 'ul' || block.type === 'ol') {
          const List = block.type
          return (
            <List key={i}>
              {block.items.map((item, j) => (
                <li key={j}><Inline text={item} /></li>
              ))}
            </List>
          )
        }
        const Tag = HEADINGS[block.type] ?? 'p'
        return <Tag key={i}><Inline text={block.text} /></Tag>
      })}
    </div>
  )
}

export default Markdown
