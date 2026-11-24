// Feed, play and sleep. A sleeping pet can only be woken up.
const CareButtons = ({ sleeping, onAct, t }) => {
  return (
    <div className="vp-care">
      <div className="vp-care__buttons" role="group" aria-label={t.care}>
        <button type="button" className="btn" onClick={() => onAct('feed')} disabled={sleeping}>
          {t.feed}
        </button>
        <button type="button" className="btn" onClick={() => onAct('play')} disabled={sleeping}>
          {t.play}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => onAct(sleeping ? 'wake' : 'sleep')}>
          {sleeping ? t.wake : t.sleep}
        </button>
      </div>
      {sleeping && <p className="vp-hint">{t.asleepHint}</p>}
    </div>
  )
}

export default CareButtons
