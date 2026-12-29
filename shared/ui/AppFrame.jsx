import { createContext, useContext } from 'react'
import lessons from '../lessons.json'
import { useLang } from '../i18n.js'
import { paletteFor, paletteVars } from './palette.js'
import LangSwitch from './LangSwitch.jsx'

// A small stand-in for the website's lesson page: the title, the language switch and your app.
const LessonContext = createContext(null)

export function useLesson() {
  return useContext(LessonContext)
}

export default function AppFrame({ slug, children }) {
  const lang = useLang()
  const lesson = lessons.find((l) => l.slug === slug)
  const text = lesson[lang]
  const palette = paletteFor(lesson.n)

  return (
    <LessonContext.Provider value={{ ...lesson, text, lang, palette }}>
      <div className="lesson-page" style={paletteVars(palette)}>
        <div className="lp-topbar">
          <div className="lp-topbar__inner container">
            <span className="lp-brand">{text.title}</span>
            <LangSwitch className="langswitch--dark" />
          </div>
        </div>
        <main className="container" style={{ paddingBlock: 24 }}>
          <section className="lp-app panel">{children}</section>
        </main>
      </div>
    </LessonContext.Provider>
  )
}
