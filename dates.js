// Today as YYYY-MM-DD in local time, and whether a due date has passed.
export const today = () => new Date().toLocaleDateString('en-CA')

export const isOverdue = (due) => Boolean(due) && due < today()
