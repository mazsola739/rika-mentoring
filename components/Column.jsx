import { useDroppable } from '@dnd-kit/core'
import Card from './Card.jsx'

const Column = ({ status, apps, t, onUpdate, onRemove }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <section ref={setNodeRef} className={isOver ? 'jobs__column is-over' : 'jobs__column'} aria-label={t.status[status]}>
      <h2 className="jobs__column-title">
        {t.status[status]} <span className="jobs__count">{apps.length}</span>
      </h2>
      <ul className="jobs__jobs">
        {apps.map((app) => (
          <Card key={app.id} app={app} t={t} onUpdate={onUpdate} onRemove={onRemove} />
        ))}
      </ul>
      {apps.length === 0 && <p className="jobs__empty">{t.emptyColumn}</p>}
    </section>
  )
}

export default Column
