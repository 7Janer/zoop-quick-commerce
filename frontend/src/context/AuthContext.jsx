import { createContext, useContext, useEffect, useState } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('zoop_user')
    if (stored) setUser(JSON.parse(stored))
    setLoading(false)
  }, [])

  async function login(identifier, password) {
    const { data } = await client.post('/auth/login', { identifier, password })
    persist(data)
    return data
  }

  async function startRegistration(name, email, password, phone, channel) {
    const { data } = await client.post('/auth/register/start', { name, email, password, phone, channel })
    return data
  }

  async function verifyRegistration(verificationId, code) {
    const { data } = await client.post('/auth/register/verify', { verificationId, code })
    persist(data)
    return data
  }

  function persist(data) {
    localStorage.setItem('zoop_token', data.token)
    const u = { userId: data.userId, name: data.name, email: data.email, role: data.role }
    localStorage.setItem('zoop_user', JSON.stringify(u))
    setUser(u)
  }

  function logout() {
    localStorage.removeItem('zoop_token')
    localStorage.removeItem('zoop_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, startRegistration, verifyRegistration, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
