import { useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'

const Mixer = ({ volumes, onChange }) => {
  const t = useText(TEXT)

  return (
    <section className="room__card room__mixer">
      <h2 className="room__heading">{t.mixer}</h2>
      {Object.keys(t.sounds).map((name) => (
        <label key={name} className="room__slider">
          <span>{t.sounds[name]}</span>
          <input type="range" min="0" max="100" value={volumes[name]} onChange={(event) => onChange(name, Number(event.target.value))} />
          <span>{volumes[name]}</span>
        </label>
      ))}
    </section>
  )
}

export default Mixer
