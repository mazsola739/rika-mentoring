import { createContext, useContext, useEffect, useState } from 'react'
import { login, me, register } from './authApi.js'

const TOKEN_KEY = 'auth-token'
const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState({ user: null, token: null })
  const [ready, setReady] = useState(false) // false until the saved token has been checked

  // On start: if a token was saved, ask the "server" who it belongs to.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setReady(true)
      return
    }
    let ignore = false
    me(token)
      .then((user) => !ignore && setSession({ user, token }))
      .catch(() => localStorage.removeItem(TOKEN_KEY)) // expired or forged: forget it
      .finally(() => !ignore && setReady(true))
    return () => {
      ignore = true
    }
  }, [])

  const signIn = async (credentials) => {
    const { token, user } = await login(credentials)
    localStorage.setItem(TOKEN_KEY, token)
    setSession({ user, token })
  }

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY)
    setSession({ user: null, token: null })
  }

  return <AuthContext.Provider value={{ ...session, ready, signIn, signUp: register, signOut }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
