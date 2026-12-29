import { useState } from 'react'
import { useText } from '@shared/i18n.js'
import './app.css'
import Field from './components/Field.jsx'
import { FIELD_KEYS, fillStory, splitStory } from './stories.js'
import { TEXT } from './text.js'

const EMPTY = Object.fromEntries(FIELD_KEYS.map((key) => [key, '']))

function App() {
  const t = useText(TEXT)
  const [words, setWords] = useState(EMPTY)
  const [storyIndex, setStoryIndex] = useState(0)
  const [copied, setCopied] = useState(false)

  const setWord = (key, value) => setWords({ ...words, [key]: value })
  const missing = FIELD_KEYS.filter((key) => words[key].trim() === '').length
  const story = t.stories[storyIndex]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fillStory(story.text, words))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="ml">
      <h1 className="ml__title">{t.title}</h1>

      <form className="ml__form" onSubmit={(event) => event.preventDefault()}>
        {FIELD_KEYS.map((key) => (
          <Field key={key} label={t.fields[key]} value={words[key]} onChange={(value) => setWord(key, value)} />
        ))}
      </form>

      <div className="ml__actions">
        <select
          className="ml__select"
          aria-label={t.story}
          value={storyIndex}
          onChange={(event) => setStoryIndex(Number(event.target.value))}
        >
          {t.stories.map((item, index) => (
            <option key={item.title} value={index}>
              {item.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="ml__button ml__button--ghost"
          onClick={() => setStoryIndex(Math.floor(Math.random() * t.stories.length))}
        >
          {t.surprise}
        </button>
      </div>

      {missing === 0 ? (
        <>
          <p className="ml__story">
            {splitStory(story.text).map((part, index) =>
              index % 2 === 1 ? <mark key={index}>{words[part]}</mark> : part,
            )}
          </p>
          <div className="ml__actions">
            <button type="button" className="ml__button" onClick={copy}>
              {copied ? t.copied : t.copy}
            </button>
            <button type="button" className="ml__button ml__button--ghost" onClick={() => setWords(EMPTY)}>
              {t.reset}
            </button>
          </div>
        </>
      ) : (
        <p className="ml__hint">{t.hint(missing)}</p>
      )}
    </main>
  )
}

export default App
