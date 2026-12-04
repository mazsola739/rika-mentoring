import { useState } from 'react'
import { useLang, useText } from '@shared/i18n.js'
import { TEXT } from '../text.js'
import { timeAgo } from '../timeAgo.js'
import CommentForm from './CommentForm.jsx'

// A recursive component: a comment shows its replies by rendering Comment again, as deep as the tree goes.
const Comment = ({ comment, onReply }) => {
  const t = useText(TEXT)
  const lang = useLang()
  const [replying, setReplying] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const reply = async (text) => {
    await onReply(comment.id, text)
    setReplying(false)
  }

  return (
    <div className="fd__comment">
      <div className="fd__meta">
        <button type="button" className="fd__link" aria-expanded={!collapsed} aria-label={collapsed ? t.expand : t.collapse} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '[+]' : '[–]'}
        </button>{' '}
        {comment.author} · {timeAgo(comment.createdAt, lang)}
      </div>
      {!collapsed && (
        <>
          <p className="fd__text">{comment.text}</p>
          <div className="fd__actions">
            <button type="button" className="fd__link" onClick={() => setReplying(!replying)}>
              {t.reply}
            </button>
          </div>
          {replying && <CommentForm label={t.reply} onSubmit={reply} onCancel={() => setReplying(false)} />}
          {comment.replies.map((child) => (
            <Comment key={child.id} comment={child} onReply={onReply} />
          ))}
        </>
      )}
    </div>
  )
}

export default Comment
