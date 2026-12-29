import { parseBlocks } from '../markdown.js'
import CodeBlock from './CodeBlock.jsx'

// `code` and **bold** inside a line. The text is split at those marks; odd pieces are the marked ones.
const Inline = ({ text }) =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, index) => {
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    return part
  })

// Draws the blocks as React elements: never as raw HTML, so an answer can never inject markup.
const Markdown = ({ text }) =>
  parseBlocks(text).map((block, index) => {
    if (block.type === 'code') return <CodeBlock key={index} lang={block.lang} text={block.text} />
    if (block.type === 'list') {
      return (
        <ul key={index}>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      )
    }
    return (
      <p key={index}>
        <Inline text={block.text} />
      </p>
    )
  })

export default Markdown
