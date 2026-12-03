function Field({ label, value, onChange }) {
  return (
    <label className="ml__field">
      {label}
      <input type="text" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export default Field
