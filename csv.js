const COLUMNS = ['id', 'name', 'email', 'role', 'status', 'joined']

// A cell is always quoted, and a quote inside it is written twice: that is the CSV rule.
const cell = (value) => `"${String(value).replaceAll('"', '""')}"`

export const toCsv = (users) => [COLUMNS.join(','), ...users.map((user) => COLUMNS.map((column) => cell(user[column])).join(','))].join('\n')

// Makes a file from text in memory and clicks a hidden link to save it.
export const download = (filename, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
