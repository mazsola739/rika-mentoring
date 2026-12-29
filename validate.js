// Each function returns an object of error codes, one per bad field. An empty object means "all good".
const EMAIL = /^\S+@\S+\.\S+$/

export const validateRegister = ({ name, email, password, confirm }) => {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'name'
  if (!EMAIL.test(email)) errors.email = 'email'
  if (password.length < 8) errors.password = 'short'
  else if (!/\d/.test(password) || !/[a-z]/i.test(password)) errors.password = 'weak'
  if (confirm !== password) errors.confirm = 'match'
  return errors
}

export const validateLogin = ({ email, password }) => {
  const errors = {}
  if (!EMAIL.test(email)) errors.email = 'email'
  if (!password) errors.password = 'required'
  return errors
}
