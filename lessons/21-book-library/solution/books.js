export const STATUSES = ['want', 'reading', 'read']

// A book of the library: what we keep about it. The other fields of an API answer are not needed.
export const newBook = ({ title, author, cover = null, pages = 0, status = 'want' }) => ({
  id: crypto.randomUUID(),
  title,
  author,
  cover,
  pages,
  status,
  rating: 0,
  note: '',
  finishedAt: null,
})

// The library book made from one answer of the books API.
export const fromApi = (apiBook) => newBook({ title: apiBook.title, author: apiBook.author, cover: apiBook.cover, pages: apiBook.pages })
