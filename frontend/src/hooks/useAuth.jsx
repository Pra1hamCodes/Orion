import { createContext, useContext, useEffect, useState } from 'react'
import { getMe, login as apiLogin, signup as apiSignup } from '../api/auth'

export const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('orion_token')
    if (token) {
      getMe()
        .then(setUser)
        .catch(() => localStorage.removeItem('orion_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }

    const handle = () => setUser(null)
    window.addEventListener('orion:logout', handle)
    return () => window.removeEventListener('orion:logout', handle)
  }, [])

  const login = async (email, password) => {
    const data = await apiLogin({ email, password })
    localStorage.setItem('orion_token', data.token)
    const me = await getMe()
    setUser(me)
    return me
  }

  const signup = async (username, email, password) => {
    const data = await apiSignup({ username, email, password })
    localStorage.setItem('orion_token', data.token)
    const me = await getMe()
    setUser(me)
    return me
  }

  const logout = () => {
    localStorage.removeItem('orion_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
