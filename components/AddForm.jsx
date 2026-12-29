import { useState } from 'react'

const AddForm = ({ t, onAdd }) => {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!company.trim() || !role.trim()) return
    onAdd(company.trim(), role.trim())
    setCompany('')
    setRole('')
  }

  return (
    <form className="jobs__form" onSubmit={submit}>
      <input className="jobs__input" value={company} onChange={(event) => setCompany(event.target.value)} placeholder={t.company} aria-label={t.company} />
      <input className="jobs__input" value={role} onChange={(event) => setRole(event.target.value)} placeholder={t.role} aria-label={t.role} />
      <button type="submit" className="jobs__button">
        {t.add}
      </button>
    </form>
  )
}

export default AddForm
