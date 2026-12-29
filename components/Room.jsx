import { useLang, useText } from '@shared/i18n.js'
import { isDm, dmPeople } from '../fakeApi.js'
import { TEXT } from '../text.js'
import { useChat } from '../useChat.js'
import Composer from './Composer.jsx'
import Messages from './Messages.jsx'
import Sidebar from './Sidebar.jsx'

// The chat itself, for one signed-in person.
const Room = ({ me, onLeave }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const { state, people, typers, send, notifyTyping, select } = useChat(me, lang)
  const { current } = state
  const dm = isDm(current)
  const title = dm ? t.dmWith(dmPeople(current).find((name) => name !== me)) : `# ${current}`

  return (
    <div className="ct__app">
      <Sidebar me={me} current={current} unread={state.unread} people={people} onSelect={select} onLeave={onLeave} />
      <section className="ct__main" aria-label={title}>
        <header className="ct__head">
          <h2>{title}</h2>
          <p>{dm ? t.dmHint : t.topics[current]}</p>
        </header>
        <Messages key={`messages-${current}`} messages={state.messages.filter((message) => message.channel === current)} />
        <p className="ct__typing" role="status">
          {typers.length > 0 ? t.typing(typers) : ''}
        </p>
        <Composer key={`composer-${current}`} onSend={send} onTyping={notifyTyping} />
      </section>
    </div>
  )
}

export default Room
