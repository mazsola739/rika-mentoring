import { useText } from '@shared/i18n.js'
import { TEXT } from './text.js'

// No, Undo and Yes under the deck. onChoose gets 'no' or 'yes'.
const ChoiceButtons = ({ canChoose, canUndo, onChoose, onUndo }) => {
  const t = useText(TEXT)

  return (
    <div className="sw-actions">
      <button
        type="button"
        className="sw-btn sw-btn--no"
        disabled={!canChoose}
        aria-keyshortcuts="ArrowLeft"
        onClick={() => onChoose('no')}
      >
        <span className="sw-btn__icon" aria-hidden="true">
          ✕
        </span>
        {t.no}
      </button>
      <button type="button" className="sw-btn sw-btn--undo" disabled={!canUndo} onClick={onUndo}>
        <span className="sw-btn__icon" aria-hidden="true">
          ↶
        </span>
        {t.undo}
      </button>
      <button
        type="button"
        className="sw-btn sw-btn--yes"
        disabled={!canChoose}
        aria-keyshortcuts="ArrowRight"
        onClick={() => onChoose('yes')}
      >
        <span className="sw-btn__icon" aria-hidden="true">
          ♥
        </span>
        {t.yes}
      </button>
    </div>
  )
}

export default ChoiceButtons
