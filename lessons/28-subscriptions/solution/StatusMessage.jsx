// A short message at the bottom of the app ("Moviemoon deleted. Undo"). It stays in view while
// scrolling (position: sticky). The live region is always there, so each new text is announced.
const StatusMessage = ({ text, onUndo, undoLabel }) => (
  <div className="sb-toast-area" role="status">
    {text && (
      <div className="sb-toast">
        <span>{text}</span>
        {onUndo && (
          <button type="button" className="sb-link" onClick={onUndo}>
            {undoLabel}
          </button>
        )}
      </div>
    )}
  </div>
)

export default StatusMessage
