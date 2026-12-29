// A label, an input and its error message in one piece.
const Field = ({ label, error, ...input }) => (
  <label className="au__field">
    {label}
    <input className="au__input" aria-invalid={Boolean(error)} {...input} />
    {error && <span className="au__error">{error}</span>}
  </label>
)

export default Field
