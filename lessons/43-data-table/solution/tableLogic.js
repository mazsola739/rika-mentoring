// Pure functions: the same input always gives the same output, so they are easy to read and to test.
export const filterUsers = (users, { query, role, status }) => {
  const q = query.trim().toLowerCase()
  return users.filter(
    (user) =>
      (!q || user.name.toLowerCase().includes(q) || user.email.includes(q)) &&
      (!role || user.role === role) &&
      (!status || user.status === status),
  )
}

// `numeric: true` sorts "User 2" before "User 10". The original array is copied, never changed.
export const sortUsers = (users, { key, dir }) => {
  const sign = dir === 'desc' ? -1 : 1
  return [...users].sort((a, b) => String(a[key]).localeCompare(String(b[key]), 'en', { numeric: true }) * sign)
}

export const pageCount = (total, size) => Math.max(1, Math.ceil(total / size))
