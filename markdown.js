// A tiny Markdown reader: it turns text into a list of blocks. Three kinds are enough here:
// { type: 'code', lang, text }, { type: 'list', items }, { type: 'p', text }.
// It copes with text that is still arriving: a code block that has no closing fence yet is simply "open".
const isItem = (line) => /^[-*] /.test(line)

export const parseBlocks = (text) => {
  const lines = text.split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith('```')) {
      const code = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++])
      i++ // skip the closing fence
      blocks.push({ type: 'code', lang: line.slice(3).trim(), text: code.join('\n') })
    } else if (isItem(line)) {
      const items = []
      while (i < lines.length && isItem(lines[i])) items.push(lines[i++].slice(2))
      blocks.push({ type: 'list', items })
    } else if (line.trim() === '') {
      i++
    } else {
      const paragraph = []
      while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('```') && !isItem(lines[i])) paragraph.push(lines[i++])
      blocks.push({ type: 'p', text: paragraph.join(' ') })
    }
  }
  return blocks
}
