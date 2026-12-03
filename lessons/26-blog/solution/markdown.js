const isFence = (line) => line.startsWith('```')
const isHeading = (line) => /^#{1,3}\s+/.test(line)
const isBullet = (line) => /^[-*]\s+/.test(line)
const isNumbered = (line) => /^\d+\.\s+/.test(line)
const startsBlock = (line) => isFence(line) || isHeading(line) || isBullet(line) || isNumbered(line)

// Turns Markdown text into a list of blocks:
// { type: 'h1'|'h2'|'h3'|'p'|'code', text } or { type: 'ul'|'ol', items: [text, ...] }
export function parseBlocks(source) {
  const lines = source.replace(/\r/g, '').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.trim() === '') {
      i++
    } else if (isFence(line)) {
      const code = []
      i++
      while (i < lines.length && !isFence(lines[i])) code.push(lines[i++])
      i++ // the closing fence
      blocks.push({ type: 'code', text: code.join('\n') })
    } else if (isHeading(line)) {
      const [, hashes, text] = /^(#{1,3})\s+(.*)$/.exec(line)
      blocks.push({ type: `h${hashes.length}`, text })
      i++
    } else if (isBullet(line) || isNumbered(line)) {
      const type = isBullet(line) ? 'ul' : 'ol'
      const same = type === 'ul' ? isBullet : isNumbered
      const items = []
      while (i < lines.length && same(lines[i])) items.push(lines[i++].replace(/^([-*]|\d+\.)\s+/, ''))
      blocks.push({ type, items })
    } else {
      const paragraph = []
      while (i < lines.length && lines[i].trim() !== '' && !startsBlock(lines[i])) paragraph.push(lines[i++])
      blocks.push({ type: 'p', text: paragraph.join(' ') })
    }
  }
  return blocks
}
