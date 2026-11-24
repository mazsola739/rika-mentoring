import { useText } from '@shared/i18n.js'
import { CloudIcon } from './icons.jsx'
import LoginForm from './LoginForm.jsx'
import { TEXT } from './text.js'

// Logged out: one line that opens into the login form (<details>).
// Logged in: the name, how the cloud saving goes, and "Log out".
const AccountBar = ({ user, status, onLogIn, onLogOut, onRetry }) => {
  const t = useText(TEXT).account

  if (!user) {
    return (
      <details className="jt-account">
        <summary>
          <CloudIcon />
          {t.summary}
        </summary>
        <LoginForm onLogIn={onLogIn} />
      </details>
    )
  }

  const failed = status === 'load-error' || status === 'save-error'
  return (
    <div className="jt-account jt-account--in">
      <CloudIcon />
      <span className="jt-account__name">
        {t.loggedInAs} <strong>{user.name}</strong>
      </span>
      {/* The class follows the status, so a failure stands out. */}
      <span className={`jt-account__status is-${status}`} role="status">
        {t.sync[status]}
      </span>
      <span className="jt-row-actions jt-account__actions">
        {failed && (
          <button type="button" className="btn btn--ghost jt-small-btn" onClick={onRetry}>
            {t.retry}
          </button>
        )}
        <button type="button" className="jt-link" onClick={onLogOut}>
          {t.logOut}
        </button>
      </span>
    </div>
  )
}

export default AccountBar
