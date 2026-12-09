import { useEffect, useMemo, useRef, useState } from 'react'
import lessons from '@shared/lessons.json'
import { TIERS } from '@shared/tiers.js'
import { useLang, useText } from '@shared/i18n.js'
import { PEACOCK_COLORS, paletteFor, paletteVars } from '@shared/ui/palette.js'
import LevelMeter from '@shared/ui/LevelMeter.jsx'
import LangSwitch from '@shared/ui/LangSwitch.jsx'
import LessonCard from './card/LessonCard.jsx'
import { SHELL_TEXT } from './text.js'
import heroLarge from './assets/peacock-hero.webp'
import heroSmall from './assets/peacock-hero-small.webp'
import UnderConstruction from '@shared/ui/UnderConstruction.jsx'

const pad = (n) => String(n).padStart(2, '0')

// Accent-insensitive search: "hazi" also finds "házi".
const normalize = (s) => s.toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// The gallery lists lessons easiest first.
const byNumber = (list) => [...list].sort((a, b) => a.n - b.n)

const TABS = ['all', ...TIERS.map((tr) => tr.key)]

// Level tabs. Arrow keys, Home and End move between them (and select).
function LevelTabs({ tier, setTier, counts, lang, t }) {
  const refs = useRef({})
  const onKeyDown = (e) => {
    const i = TABS.indexOf(tier)
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const key = TABS[(next + TABS.length) % TABS.length]
    setTier(key)
    refs.current[key]?.focus()
  }
  return (
    <div className="tabs" role="tablist" aria-label={t.filterLabel} onKeyDown={onKeyDown}>
      {TABS.map((key) => {
        const tr = TIERS.find((x) => x.key === key)
        return (
          <button
            key={key}
            ref={(el) => (refs.current[key] = el)}
            type="button"
            role="tab"
            id={`tab-${key}`}
            className="tab"
            aria-selected={tier === key}
            aria-controls="lessons-panel"
            tabIndex={tier === key ? 0 : -1}
            onClick={() => setTier(key)}
          >
            {tr && <LevelMeter value={tr.buttons} max={4} />}
            {tr ? tr.label[lang] : t.all}
            <span className="tab__count">{counts[key]}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function App() {
  const lang = useLang()
  const t = useText(SHELL_TEXT)
  const [tier, setTier] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    document.title = t.docTitle
  }, [t.docTitle])

  const byTier = useMemo(
    () => ({ all: lessons, ...Object.fromEntries(TIERS.map((tr) => [tr.key, lessons.filter((l) => l.tier.key === tr.key)])) }),
    [],
  )
  const counts = useMemo(() => Object.fromEntries(TABS.map((key) => [key, byTier[key].length])), [byTier])

  // The gallery: the open tab's lessons, easiest first, narrowed by the search.
  const q = normalize(query.trim())
  const listed = useMemo(() => {
    const list = byNumber(byTier[tier])
    if (!q) return list
    return list.filter((l) => {
      const x = l[lang]
      return normalize(`${x.title} ${x.short} ${x.learn} ${x.card.build} ${x.card.learn}`).includes(q)
    })
  }, [byTier, tier, q, lang])

  // A level's color: the color of its middle lesson, as the levels follow the rainbow too.
  const tierColor = (key) => {
    const list = byTier[key]
    return paletteFor(list[Math.floor((list.length - 1) / 2)].n).solid
  }

  const card = (lesson, extra) => <LessonCard lesson={lesson} lang={lang} t={t} color={paletteFor(lesson.n).solid} {...extra} />

  const showLevel = (key) => {
    setTier(key)
    setQuery('')
    document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="home">
      <UnderConstruction lang={lang} />
      {/* Hero with the peacock header image */}
      <section className="hero" aria-labelledby="hero-title">
        <picture className="hero__image" aria-hidden="true">
          <source media="(max-width: 700px)" srcSet={heroSmall} />
          <img src={heroLarge} alt="" fetchPriority="high" />
        </picture>

        <nav className="topnav container" aria-label="Rika Mentoring">
          <a className="brand" href="./" aria-label="Rika Mentoring">
            <span className="brand__name">Rika Mentoring</span>
          </a>
          <div className="topnav__links">
            <a href="./start.html">{t.nav.start}</a>
            <a href="#path">{t.nav.path}</a>
            <a href="#lessons">{t.nav.lessons}</a>
            <a href="#stack">{t.nav.stack}</a>
          </div>
          <LangSwitch className="langswitch--dark" />
        </nav>

        <div className="hero__body container">
          <p className="hero__kicker">{t.kicker}</p>
          <h1 id="hero-title" className="hero__title">
            {t.titleLead} <span className="hero__title-accent">{t.titleRest}</span>
          </h1>
          <p className="hero__lead">{t.lead}</p>
          <div className="hero__actions">
            <a className="hero__cta" href="#lessons">
              {t.cta} <span aria-hidden="true">→</span>
            </a>
            <a className="hero__cta hero__cta--ghost" href="#path">
              {t.ctaSecondary}
            </a>
          </div>
        </div>

        <div className="hero__strip" aria-hidden="true">
          {PEACOCK_COLORS.slice(1).map((c) => (
            <span key={c} style={{ background: c }} />
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="stats container" aria-label="Rika Mentoring">
        <dl>
          {t.stats.map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Learning path */}
      <section id="path" className="path container" aria-labelledby="path-title">
        <p className="kicker">{t.pathKicker}</p>
        <h2 id="path-title" className="section-title">
          {t.pathTitle}
        </h2>
        <p className="section-lead">{t.pathLead}</p>
        <ol className="path__steps">
          {TIERS.map((tr, i) => (
            <li key={tr.key} className="path__step" style={{ '--c': tierColor(tr.key) }}>
              <div className="path__top">
                <span className="path__index">{pad(i + 1)}</span>
                <LevelMeter value={tr.buttons} max={4} />
              </div>
              <h3>{tr.label[lang]}</h3>
              <p>{t.pathItems[tr.key]}</p>
              <ul className="path__examples">
                {byTier[tr.key].slice(0, 3).map((l) => (
                  <li key={l.slug}>{l[lang].title}</li>
                ))}
              </ul>
              <button type="button" className="path__link" onClick={() => showLevel(tr.key)}>
                {t.pathView(byTier[tr.key].length)} <span aria-hidden="true">→</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Lessons */}
      <main id="lessons" className="lessons container" aria-labelledby="lessons-title">
        <p className="kicker">{t.sectionKicker}</p>
        <h2 id="lessons-title" className="section-title">
          {t.sectionTitle}
        </h2>
        <p className="section-lead">{t.sectionLead}</p>

        {/* The gallery: level tabs and every card in rainbow order */}
        <section id="gallery" className="gallery" aria-labelledby="gallery-title">
          <div className="gallery__head">
            <h3 id="gallery-title" className="gallery__title">
              {t.galleryTitle}
            </h3>
            <label className="search">
              <span className="visually-hidden">{t.searchLabel}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input type="search" value={query} placeholder={t.searchPlaceholder} onChange={(e) => setQuery(e.target.value)} />
            </label>
          </div>
          <LevelTabs tier={tier} setTier={setTier} counts={counts} lang={lang} t={t} />

          <div id="lessons-panel" role="tabpanel" aria-labelledby={`tab-${tier}`} className="lessons__panel">
            <p className="lessons__count" aria-live="polite">
              {t.count(listed.length)} <span className="lessons__tip">· {t.galleryTip}</span>
            </p>
            {listed.length ? (
              <ul className="grid">
                {listed.map((lesson) => (
                  <li key={lesson.slug}>{card(lesson)}</li>
                ))}
              </ul>
            ) : (
              <div className="empty">
                <p>{t.empty}</p>
                <button
                  type="button"
                  className="filter"
                  onClick={() => {
                    setTier('all')
                    setQuery('')
                  }}
                >
                  {t.reset}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* How it's built */}
      <section id="stack" className="stack" aria-labelledby="stack-title">
        <div className="container">
          <p className="kicker">{t.stackKicker}</p>
          <h2 id="stack-title" className="section-title">
            {t.stackTitle}
          </h2>
          <ul className="stack__grid">
            {t.stackItems.map(([title, body], i) => (
              <li key={title} style={paletteVars(paletteFor([1, 14, 27, 43][i % 4]))}>
                <span className="stack__dot" aria-hidden="true" />
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="site-foot">
        <div className="site-foot__bottom container">
          <a className="brand" href="./">
            <span className="brand__name">Rika Mentoring</span>
          </a>
          <span>{t.footerCopy}</span>
          <span className="site-foot__links">
            <a href="https://mazsola739.github.io/mazsola739/support/" target="_blank" rel="noopener noreferrer">
              {t.footerSupport}
            </a>
            <a href="https://mazsola739.github.io/mazsola739" target="_blank" rel="noopener noreferrer">
              mazsola739
            </a>
            <a href="https://github.com/mazsola739" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
              <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
              </svg>
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}
