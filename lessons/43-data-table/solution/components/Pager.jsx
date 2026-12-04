const SIZES = [10, 25, 50, 0] // 0 means "all rows"

const Pager = ({ t, page, pages, size, onPage, onSize }) => (
  <div className="dt__pager">
    <label>
      {t.rowsPerPage}{' '}
      <select className="dt__select" value={size} onChange={(event) => onSize(Number(event.target.value))}>
        {SIZES.map((option) => (
          <option key={option} value={option}>
            {option === 0 ? t.all : option}
          </option>
        ))}
      </select>
    </label>
    {size !== 0 && (
      <>
        <button type="button" className="dt__button dt__button--ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {t.prev}
        </button>
        <span>
          {t.page} {page} / {pages}
        </span>
        <button type="button" className="dt__button dt__button--ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          {t.next}
        </button>
      </>
    )}
  </div>
)

export default Pager
