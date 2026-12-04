import { useEffect, useState } from 'react'
import { useText } from '@shared/i18n.js'
import { highlight } from '../highlight.jsx'
import { TEXT } from '../text.js'

const CodeBlock = ({ lang, text }) => {
  const t = useText(TEXT)
  const [copied, setCopied] = useState(false)

  // Show "Copied!" for two seconds. The cleanup stops the timer if the block goes away first.
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // clipboard not allowed here: nothing to do
    }
  }

  return (
    <div className="ai__code">
      <div className="ai__code-head">
        <span>{lang || 'code'}</span>
        <button type="button" className="ai__copy" onClick={copy}>
          {copied ? t.copied : t.copy}
        </button>
      </div>
      <pre>
        <code>{highlight(text)}</code>
      </pre>
    </div>
  )
}

export default CodeBlock
