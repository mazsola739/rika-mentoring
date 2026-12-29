// A very small syntax highlighter: one regular expression finds comments, strings, keywords and numbers.
// Everything else stays plain text. Each group of the expression becomes one CSS class.
const TOKENS = /(\/\/.*|\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|\b(const|let|function|return|import|from|export|default|if|else|for|while|new|await|async)\b|\b(\d+)\b/g
const CLASSES = ['comment', 'string', 'keyword', 'number']

export const highlight = (code) => {
  const out = []
  let last = 0
  for (const match of code.matchAll(TOKENS)) {
    if (match.index > last) out.push(code.slice(last, match.index))
    const kind = CLASSES[match.slice(1).findIndex((group) => group !== undefined)]
    out.push(
      <span key={match.index} className={`ai__tok--${kind}`}>
        {match[0]}
      </span>,
    )
    last = match.index + match[0].length
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}
