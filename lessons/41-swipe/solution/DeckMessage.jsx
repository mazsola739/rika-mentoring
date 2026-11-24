// A card-sized box for the moments without cards: loading, an error, or the end of the deck.
// `busy` adds a spinner and makes it a status message for screen readers.
const DeckMessage = ({ busy = false, children }) => (
  <div className="sw-deck">
    <div className="sw-message" role={busy ? 'status' : undefined}>
      {busy && <span className="sw-spinner" aria-hidden="true" />}
      {children}
    </div>
  </div>
)

export default DeckMessage
