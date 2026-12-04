// Turns the entries into CSV text: one line per entry.
export const toCsv = (entries) => {
  const rows = entries.map((e) => [e.date.slice(0, 10), e.type, e.amount, e.category, `"${e.note.replaceAll('"', '""')}"`])
  return ['date,type,amount,category,note', ...rows.map((row) => row.join(','))].join('\n')
}

// Hands the text to the browser as a file to save.
export const download = (name, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}
