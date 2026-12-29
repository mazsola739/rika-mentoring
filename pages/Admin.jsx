import { useEffect, useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { useAuth } from '../auth.jsx'
import { listUsers } from '../authApi.js'
import { TEXT } from '../text.js'

const Admin = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const { token } = useAuth()
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    listUsers(token)
      .then((list) => !ignore && setUsers(list))
      .catch((failure) => !ignore && setError(failure.code))
    return () => {
      ignore = true
    }
  }, [token])

  if (error) return <p className="au__error">{t.errors[error]}</p>
  if (!users) return <p className="au__muted">{t.working}</p>

  return (
    <div className="au__card">
      <h2>{t.nav.admin}</h2>
      <ul className="au__users">
        {users.map((user) => (
          <li key={user.id} className="au__user">
            <span>
              <strong>{user.name}</strong> <span className="au__muted">{user.email}</span>
            </span>
            <span className={`au__role au__role--${user.role}`}>{t.roles[user.role]}</span>
            <span className="au__muted">{new Date(user.createdAt).toLocaleDateString(lang === 'hu' ? 'hu-HU' : 'en-GB')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Admin
