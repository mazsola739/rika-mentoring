import useLocalStorage from './useLocalStorage.js'
import { logIn as logInToCloud } from './cloudApi.js'

const isUser = (value) => value === null || (value && typeof value.userId === 'string' && typeof value.name === 'string')

// Who is logged in: { userId, name } or null. Kept in localStorage, so a reload keeps you logged in.
// (A real server would hand out a token that expires; here the user id plays the token.)
const useAccount = () => {
  const [user, setUser] = useLocalStorage('rika:job-tracker:session', null, isUser)

  // Throws the server's error (401: wrong password), so the login form can show it.
  const logIn = async (name, password) => {
    const account = await logInToCloud(name, password)
    setUser({ userId: account.userId, name: account.name })
    return account
  }

  const logOut = () => setUser(null)

  return { user, logIn, logOut }
}

export default useAccount
