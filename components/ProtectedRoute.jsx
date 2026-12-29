import { Navigate, useLocation } from 'react-router-dom'
import { useText } from '@shared/i18n.js'
import { useAuth } from '../auth.jsx'
import { TEXT } from '../text.js'

// Wraps a page: only a signed-in user (with the right role, if one is asked for) gets to see it.
const ProtectedRoute = ({ role, children }) => {
  const t = useText(TEXT)
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) return <p className="au__muted">{t.checking}</p>
  // Remember where the visitor wanted to go, so the login page can send them back.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <p className="au__error">{t.errors.forbidden}</p>
  return children
}

export default ProtectedRoute
