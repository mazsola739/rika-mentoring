// The bar at the top: how many plants are thirsty, with "water them all" and sorting.
const Summary = ({ total, thirsty, onWaterAll, onSort, t }) => {
  const s = t.summary

  return (
    <section className={`pc-summary${thirsty ? ' solid' : ''}`}>
      <div>
        <p className="pc-summary__title">{thirsty ? s.thirsty(thirsty) : s.happy}</p>
        <p className="pc-summary__sub">{s.total(total)}</p>
      </div>
      <div className="pc-row">
        {thirsty > 1 && (
          <button type="button" className="btn pc-summary__btn" onClick={onWaterAll}>
            <span aria-hidden="true">💧</span> {s.waterAll}
          </button>
        )}
        {total > 1 && (
          <button type="button" className="btn btn--ghost" onClick={onSort}>
            {s.sort}
          </button>
        )}
      </div>
    </section>
  )
}

export default Summary
