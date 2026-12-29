import { useEffect, useState } from 'react'
import { useLang } from '@shared/i18n.js'

const Clock = () => {
  const lang = useLang()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <time className="os__clock" dateTime={now.toISOString()}>
      {now.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}
    </time>
  )
}

export default Clock
