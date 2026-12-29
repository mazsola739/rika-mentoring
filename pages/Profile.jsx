import { useLang, useText } from '@shared/i18n.js'
import { useAuth } from '../auth.jsx'
import { peek } from '../secure.js'
import { TEXT } from '../text.js'

const Profile = () => {
  const t = useText(TEXT)
  const lang = useLang()
  const { user, token } = useAuth()
  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'

  return (
    <div className="au__card">
      <h2>{t.nav.profile}</h2>
      <dl className="au__facts">
        <dt>{t.name}</dt>
        <dd>{user.name}</dd>
        <dt>{t.email}</dt>
        <dd>{user.email}</dd>
        <dt>{t.role}</dt>
        <dd>{t.roles[user.role]}</dd>
        <dt>{t.since}</dt>
        <dd>{new Date(user.createdAt).toLocaleDateString(locale)}</dd>
        <dt>{t.sessionEnds}</dt>
        <dd>{new Date(peek(token).exp).toLocaleTimeString(locale)}</dd>
      </dl>
      <p className="au__muted">{t.tokenNote}</p>
    </div>
  )
}

export default Profile
