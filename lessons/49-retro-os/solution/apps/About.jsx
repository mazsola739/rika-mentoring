import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const About = () => {
  const t = useText(TEXT)
  return (
    <div className="os__about">
      <h2>{t.aboutTitle}</h2>
      <p>{t.aboutText}</p>
    </div>
  )
}

export default About
