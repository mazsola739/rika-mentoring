import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useLang } from '@shared/i18n.js'
import { FRAME_TEXT } from '@shared/ui/strings.js'
import { paletteFor, paletteVars } from '@shared/ui/palette.js'
import GuideView from '@shared/ui/guide/GuideView.jsx'
import LangSwitch from '@shared/ui/LangSwitch.jsx'
import PaperWaves from '@shared/ui/PaperWaves.jsx'
import UnderConstruction from '@shared/ui/UnderConstruction.jsx'
import '@shared/ui/theme.css'

// "Before you start": the setup every lesson needs. Its text is the guide content/guides/start/.
const TEXT = {
  en: { home: 'All lessons', title: 'Before you start', lead: 'Everything you install and set up once, for every lesson.' },
  hu: { home: 'Összes lecke', title: 'Mielőtt elkezded', lead: 'Minden, amit egyszer kell telepítened és beállítanod, az összes leckéhez.' },
}

function Start() {
  const lang = useLang()
  const t = { ...FRAME_TEXT[lang], levelNames: FRAME_TEXT[lang].guideLevels }
  const text = TEXT[lang]
  document.title = `${text.title} – Rika Mentoring`
  return (
    <div className="lesson-page" style={paletteVars(paletteFor(1))}>
      <UnderConstruction lang={lang} />
      <div className="lp-topbar">
        <div className="lp-topbar__inner container">
          <a className="lp-brand" href="./">
            <span className="lp-brand__mark" aria-hidden="true">
              R
            </span>
            <span className="lp-brand__name">Rika Mentoring</span>
          </a>
          <nav className="lp-crumbs" aria-label="Breadcrumb">
            <a href="./#lessons">{text.home}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{text.title}</span>
          </nav>
          <LangSwitch className="langswitch--dark" />
        </div>
      </div>
      <header className="lp-head">
        <PaperWaves className="lp-head__waves" />
        <div className="lp-head__inner container">
          <h1 className="lp-title">{text.title}</h1>
          <p className="lp-lead">{text.lead}</p>
        </div>
      </header>
      <GuideView slug="start" lang={lang} t={t} />
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Start />
  </StrictMode>,
)
